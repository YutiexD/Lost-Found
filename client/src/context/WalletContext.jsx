import { createContext, useContext, useState, useCallback } from 'react';
import { ethers } from 'ethers';
import api from '../api/axios';

const WalletContext = createContext();

const AMOY_CHAIN_ID = '0x13882'; // 80002 in hex
const AMOY_CONFIG = {
    chainId: AMOY_CHAIN_ID,
    chainName: 'Polygon Amoy Testnet',
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    rpcUrls: ['https://rpc-amoy.polygon.technology'],
    blockExplorerUrls: ['https://amoy.polygonscan.com'],
};

export function WalletProvider({ children }) {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [chainId, setChainId] = useState(null);

    const connectWallet = useCallback(async () => {
        if (!window.ethereum) {
            throw new Error('MetaMask is not installed');
        }

        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await browserProvider.send('eth_requestAccounts', []);
        const network = await browserProvider.getNetwork();
        const walletSigner = await browserProvider.getSigner();

        // Switch to Amoy if needed
        if (network.chainId !== 80002n) {
            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: AMOY_CHAIN_ID }],
                });
            } catch (switchError) {
                if (switchError.code === 4902) {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [AMOY_CONFIG],
                    });
                }
            }
        }

        setAccount(accounts[0]);
        setProvider(browserProvider);
        setSigner(walletSigner);
        setChainId(Number(network.chainId));

        // Save wallet address to user profile in DB
        try {
            await api.put('/auth/wallet', { walletAddress: accounts[0] });
        } catch (err) {
            console.error('Failed to save wallet address:', err);
        }

        // Listen for account changes
        window.ethereum.on('accountsChanged', async (accs) => {
            setAccount(accs[0] || null);
            if (accs[0]) {
                try { await api.put('/auth/wallet', { walletAddress: accs[0] }); }
                catch (err) { console.error('Failed to update wallet:', err); }
            }
        });

        return accounts[0];
    }, []);

    const disconnectWallet = useCallback(() => {
        setAccount(null);
        setProvider(null);
        setSigner(null);
        setChainId(null);
    }, []);

    return (
        <WalletContext.Provider value={{ account, provider, signer, chainId, connectWallet, disconnectWallet }}>
            {children}
        </WalletContext.Provider>
    );
}

export const useWallet = () => useContext(WalletContext);
