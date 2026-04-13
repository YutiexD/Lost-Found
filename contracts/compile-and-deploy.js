require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const solc = require('solc');
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

async function main() {
    // 1. Compile the contract
    console.log('🔨 Compiling LostAndFoundEscrow.sol...\n');

    const source = fs.readFileSync(path.join(__dirname, 'LostAndFoundEscrow.sol'), 'utf-8');

    const input = {
        language: 'Solidity',
        sources: { 'LostAndFoundEscrow.sol': { content: source } },
        settings: { outputSelection: { '*': { '*': ['abi', 'evm.bytecode'] } } }
    };

    const output = JSON.parse(solc.compile(JSON.stringify(input)));

    if (output.errors) {
        const errors = output.errors.filter(e => e.severity === 'error');
        if (errors.length > 0) {
            console.error('❌ Compilation errors:');
            errors.forEach(e => console.error(e.formattedMessage));
            process.exit(1);
        }
    }

    const contract = output.contracts['LostAndFoundEscrow.sol']['LostAndFoundEscrow'];
    const abi = contract.abi;
    const bytecode = contract.evm.bytecode.object;

    console.log('✅ Compilation successful!\n');

    // 2. Deploy to Polygon Amoy
    console.log('🚀 Deploying to Polygon Amoy Testnet...\n');

    const provider = new ethers.JsonRpcProvider(process.env.POLYGON_AMOY_RPC);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    console.log('Deployer:', wallet.address);
    const balance = await provider.getBalance(wallet.address);
    console.log('Balance:', ethers.formatEther(balance), 'MATIC\n');

    if (balance === 0n) {
        console.error('❌ No MATIC! Get test tokens from https://faucet.polygon.technology/');
        process.exit(1);
    }

    const factory = new ethers.ContractFactory(abi, '0x' + bytecode, wallet);
    console.log('Sending deployment transaction...');
    const deployed = await factory.deploy();
    console.log('Waiting for confirmation...');
    await deployed.waitForDeployment();

    const address = await deployed.getAddress();

    console.log(`\n✅ Contract deployed successfully!`);
    console.log(`📍 Address: ${address}`);
    console.log(`🔗 View: https://amoy.polygonscan.com/address/${address}`);
    console.log(`\n📝 Add this to your .env file:`);
    console.log(`   ESCROW_CONTRACT_ADDRESS=${address}`);
}

main().catch(err => {
    console.error('❌ Deployment failed:', err.message);
    process.exit(1);
});
