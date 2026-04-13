const { ethers } = require('ethers');

// ABI for the escrow contract
const ESCROW_ABI = [
    'function lockReward(string itemId) payable',
    'function releaseReward(string itemId, address finder) external',
    'function getReward(string itemId) view returns (uint256)',
    'function getItemOwner(string itemId) view returns (address)',
    'event RewardLocked(string itemId, address owner, uint256 amount)',
    'event RewardReleased(string itemId, address finder, uint256 amount)',
];

function getProvider() {
    return new ethers.JsonRpcProvider(process.env.POLYGON_AMOY_RPC);
}

function getWallet() {
    const provider = getProvider();
    return new ethers.Wallet(process.env.PRIVATE_KEY, provider);
}

function getContract() {
    const wallet = getWallet();
    return new ethers.Contract(process.env.ESCROW_CONTRACT_ADDRESS, ESCROW_ABI, wallet);
}

/**
 * Release reward from escrow to finder's wallet
 * Called when a match is confirmed and the lost item had a reward
 */
async function releaseReward(itemId, finderAddress) {
    try {
        const contract = getContract();
        const tx = await contract.releaseReward(itemId, finderAddress);
        const receipt = await tx.wait();
        console.log(`💰 Reward released. TX: ${receipt.hash}`);
        return { success: true, txHash: receipt.hash };
    } catch (error) {
        console.error('Reward release error:', error.message);
        return { success: false, error: error.message };
    }
}

/**
 * Check the locked reward amount for an item
 */
async function getRewardAmount(itemId) {
    try {
        const contract = getContract();
        const amount = await contract.getReward(itemId);
        return ethers.formatEther(amount);
    } catch (error) {
        console.error('Get reward error:', error.message);
        return '0';
    }
}

module.exports = { releaseReward, getRewardAmount, ESCROW_ABI };
