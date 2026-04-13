const OpenAI = require('openai');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Match = require('../models/Match');
const { sendMatchFoundEmail } = require('./email');
const User = require('../models/User');

const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
});

const VISION_MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct';

/**
 * Analyze a single image — extract category, tags, description
 */
async function analyzeImage(imageUrl) {
    try {
        const response = await groq.chat.completions.create({
            model: VISION_MODEL,
            messages: [{
                role: 'user',
                content: [
                    {
                        type: 'text', text: `You are an expert at identifying lost & found items. Analyze this image and return a JSON object.

RULES:
1. The FIRST tag must ALWAYS be the generic common name of the item (e.g., "bottle", "phone", "keychain", "umbrella", "wallet", "headphones", "charger", "notebook", "watch", "glasses")
2. Include the brand name as a tag if visible
3. Include color, material, size, and any distinguishing features as tags
4. Read any text/logos on the item for ocrText

Return this exact JSON structure:
{
  "itemName": "<the common name of the item, e.g. bottle, phone, keychain>",
  "category": "<one of: Electronics, Clothing, Accessories, Documents, Keys, Bags, Books, Sports, Bottles, Stationery, Wallets, Jewelry, Gadgets, Other>",
  "tags": ["<item common name>", "<brand if visible>", "<color>", "<material>", "<other features>"],
  "ocrText": "<any readable text/brand names on the item, empty string if none>",
  "description": "<1-2 sentence description identifying what this item is>"
}

Return ONLY valid JSON, no markdown formatting.` },
                    { type: 'image_url', image_url: { url: imageUrl } },
                ],
            }],
            max_tokens: 400,
        });
        const content = response.choices[0].message.content.trim();
        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('AI image analysis error:', error.message);
        return { category: 'Other', tags: [], ocrText: '', description: '' };
    }
}

/**
 * VISUAL COMPARISON — Compare two item images using AI vision
 * Returns a confidence score 0-100
 */
async function compareImages(lostImageUrl, foundImageUrl, lostTitle, foundTitle) {
    try {
        const response = await groq.chat.completions.create({
            model: VISION_MODEL,
            messages: [{
                role: 'user',
                content: [
                    {
                        type: 'text', text: `You are an AI assistant for a Lost & Found platform. Compare these two images:

IMAGE 1 is a LOST item: "${lostTitle}"
IMAGE 2 is a FOUND item: "${foundTitle}"

Determine if these could be the SAME physical item. Consider:
- Overall shape, size, and form factor
- Color and pattern
- Brand logos or text
- Material and texture
- Distinguishing features (scratches, stickers, accessories)

Return ONLY a JSON object with:
- "score": integer 0-100 (0 = definitely different items, 100 = definitely the same item)
- "reasoning": one sentence explaining your decision

Be strict: only give high scores (70+) if items look genuinely identical. Give medium scores (40-69) if same type but uncertain. Give low scores (0-39) if clearly different.

Return ONLY valid JSON, no markdown.` },
                    { type: 'image_url', image_url: { url: lostImageUrl } },
                    { type: 'image_url', image_url: { url: foundImageUrl } },
                ],
            }],
            max_tokens: 150,
        });
        const content = response.choices[0].message.content.trim();
        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        const result = JSON.parse(cleaned);
        console.log(`🔍 Visual comparison: ${result.score}% — ${result.reasoning}`);
        return result;
    } catch (error) {
        console.error('Visual comparison error:', error.message);
        return { score: 0, reasoning: 'Comparison failed' };
    }
}

/**
 * Tag/text similarity (used as a quick pre-filter)
 */
function calculateSimilarity(item1Tags, item1Text, item2Tags, item2Text) {
    const set1 = new Set(item1Tags.map(t => t.toLowerCase()));
    const set2 = new Set(item2Tags.map(t => t.toLowerCase()));
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    const tagScore = union.size > 0 ? intersection.size / union.size : 0;

    const words1 = (item1Text || '').toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const words2 = (item2Text || '').toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const wordSet1 = new Set(words1);
    const wordSet2 = new Set(words2);
    const wordIntersection = new Set([...wordSet1].filter(x => wordSet2.has(x)));
    const wordUnion = new Set([...wordSet1, ...wordSet2]);
    const textScore = wordUnion.size > 0 ? wordIntersection.size / wordUnion.size : 0;

    return Math.round((tagScore * 0.6 + textScore * 0.4) * 100);
}

/**
 * Full matching pipeline: visual comparison for all candidates
 */
async function findAndCompare(targetItem, targetAnalysis, candidateItems, targetIsLost) {
    const candidates = [];
    console.log(`\n🔎 Starting match pipeline | targetIsLost: ${targetIsLost}`);
    console.log(`   Target: ${targetItem._id} | Category: ${targetAnalysis.category} | Tags: ${(targetAnalysis.tags || []).join(', ')}`);
    console.log(`   Candidates to check: ${candidateItems.length}`);

    for (const candidate of candidateItems) {
        // Skip existing matches
        const query = targetIsLost
            ? { lostItemId: targetItem._id, foundItemId: candidate._id }
            : { lostItemId: candidate._id, foundItemId: targetItem._id };
        const existing = await Match.findOne(query);
        if (existing) { console.log(`   ⏭️ Skip ${candidate._id} — match already exists`); continue; }

        // No category filter — visual comparison will decide
        console.log(`   📦 Candidate ${candidate._id} | Cat: "${candidate.category}" — adding to visual check`);
        candidates.push({ candidate });
    }

    // Take top 5 candidates for visual comparison
    console.log(`   ✅ ${candidates.length} candidate(s) passed category filter`);
    const topCandidates = candidates.slice(0, 5);

    const results = [];
    for (const { candidate } of topCandidates) {
        const lostItem = targetIsLost ? targetItem : candidate;
        const foundItem = targetIsLost ? candidate : targetItem;

        // Run AI visual comparison
        const visual = await compareImages(
            lostItem.imageUrl,
            foundItem.imageUrl,
            lostItem.title || 'Lost item',
            foundItem.title || foundItem.description || 'Found item'
        );

        const finalScore = visual.score;

        if (finalScore >= 15) {
            results.push({ lostItem, foundItem, score: finalScore, reasoning: visual.reasoning });
        }
    }

    results.sort((a, b) => b.score - a.score);
    return results;
}

/**
 * Create match records and send email notifications
 */
async function createMatchRecords(matchResults) {
    const created = [];
    for (const { lostItem, foundItem, score, reasoning } of matchResults) {
        const match = await Match.create({
            lostItemId: lostItem._id,
            foundItemId: foundItem._id,
            matchType: 'ai',
            confidenceScore: score,
            status: 'pending',
        });
        created.push(match);
        console.log(`✅ Match created: ${score}% — ${reasoning || ''}`);

        if (score >= 50) {
            try {
                const lu = await User.findById(lostItem.userId?._id || lostItem.userId);
                const fu = await User.findById(foundItem.userId?._id || foundItem.userId);
                if (lu) await sendMatchFoundEmail(lu.email, lu.name, lostItem.title, score);
                if (fu) await sendMatchFoundEmail(fu.email, fu.name, `Match for "${lostItem.title}"`, score);
            } catch (e) { console.error('Email error:', e.message); }
        }
    }
    return created;
}

/** Run matching when a FOUND item is posted */
async function runMatchingForFound(foundItem, foundAnalysis) {
    try {
        const lostItems = await LostItem.find({ status: 'active' }).populate('userId', 'name email');
        const results = await findAndCompare(foundItem, foundAnalysis, lostItems, false);
        console.log(`🤖 Found→Lost: ${results.length} visual match(es) for found item ${foundItem._id}`);
        return await createMatchRecords(results);
    } catch (error) {
        console.error('Matching error:', error.message);
        return [];
    }
}

/** Run matching when a LOST item is posted */
async function runMatchingForLost(lostItem, lostAnalysis) {
    try {
        const foundItems = await FoundItem.find({ status: 'active' }).populate('userId', 'name email');
        const results = await findAndCompare(lostItem, lostAnalysis, foundItems, true);
        console.log(`🤖 Lost→Found: ${results.length} visual match(es) for lost item ${lostItem._id}`);
        return await createMatchRecords(results);
    } catch (error) {
        console.error('Matching error:', error.message);
        return [];
    }
}

module.exports = {
    analyzeImage,
    compareImages,
    findAndCompare,
    runMatchingForFound,
    runMatchingForLost,
    calculateSimilarity,
};
