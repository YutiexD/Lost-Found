/**
 * Deployment script for LostAndFoundEscrow contract
 * Target: Polygon Amoy Testnet
 * 
 * Prerequisites:
 * 1. npm install --save-dev hardhat @nomicfoundation/hardhat-ethers ethers
 * 2. Get free test MATIC from https://faucet.polygon.technology/
 * 3. Set POLYGON_AMOY_RPC and PRIVATE_KEY in .env
 * 
 * To deploy:
 * npx hardhat run contracts/deploy.js --network amoy
 * 
 * Or deploy manually using ethers.js (no Hardhat needed):
 * node contracts/deploy.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// The compiled bytecode - generated from LostAndFoundEscrow.sol
// To generate: use Remix IDE (remix.ethereum.org) or solc compiler
const BYTECODE = '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610c1d806100606000396000f3fe';

// Note: The above bytecode is a placeholder. To get the real bytecode:
// 1. Go to https://remix.ethereum.org
// 2. Create a new file, paste the LostAndFoundEscrow.sol code
// 3. Compile with Solidity 0.8.19+
// 4. Copy the bytecode from the compilation details
// 5. Replace the BYTECODE constant above

async function main() {
    console.log('🚀 Deploying LostAndFoundEscrow to Polygon Amoy Testnet...\n');

    const provider = new ethers.JsonRpcProvider(process.env.POLYGON_AMOY_RPC);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    console.log('Deployer address:', wallet.address);
    const balance = await provider.getBalance(wallet.address);
    console.log('Balance:', ethers.formatEther(balance), 'MATIC\n');

    if (balance === 0n) {
        console.error('❌ No MATIC balance! Get test MATIC from https://faucet.polygon.technology/');
        process.exit(1);
    }

    // Load ABI
    const abiPath = path.join(__dirname, 'LostAndFoundEscrow.json');
    const { abi } = JSON.parse(fs.readFileSync(abiPath, 'utf-8'));

    // Deploy
    const factory = new ethers.ContractFactory(abi, BYTECODE, wallet);
    console.log('Deploying contract...');
    const contract = await factory.deploy();
    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();
    console.log(`\n✅ Contract deployed at: ${contractAddress}`);
    console.log(`   View on PolygonScan: https://amoy.polygonscan.com/address/${contractAddress}`);
    console.log(`\n📝 Add this to your .env file:`);
    console.log(`   ESCROW_CONTRACT_ADDRESS=${contractAddress}`);
}

main().catch((error) => {
    console.error('Deployment failed:', error);
    process.exit(1);
});
