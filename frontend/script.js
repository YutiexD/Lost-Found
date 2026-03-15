const CONTRACT_ADDRESS = '0xDd3BdAE7F320b53080582B7D99A15b8E77965BE7';  
const ABI = [
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_lostId",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "_foundId",
				"type": "uint256"
			}
		],
		"name": "approveMatch",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_lostId",
				"type": "uint256"
			}
		],
		"name": "claimReward",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "reporter",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "bool",
				"name": "isLost",
				"type": "bool"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "description",
				"type": "string"
			}
		],
		"name": "ItemReported",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "lostId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "foundId",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "address",
				"name": "finder",
				"type": "address"
			}
		],
		"name": "MatchApproved",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_description",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_location",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_ipfsPhotoHash",
				"type": "string"
			},
			{
				"internalType": "bool",
				"name": "_isLost",
				"type": "bool"
			}
		],
		"name": "reportItem",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": false,
				"internalType": "address",
				"name": "finder",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			}
		],
		"name": "RewardClaimed",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_newAuthority",
				"type": "address"
			}
		],
		"name": "setAuthority",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"stateMutability": "payable",
		"type": "receive"
	},
	{
		"inputs": [],
		"name": "authority",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getAllItems",
		"outputs": [
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "id",
						"type": "uint256"
					},
					{
						"internalType": "address",
						"name": "reporter",
						"type": "address"
					},
					{
						"internalType": "string",
						"name": "description",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "location",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "timestamp",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "ipfsPhotoHash",
						"type": "string"
					},
					{
						"internalType": "bool",
						"name": "isLost",
						"type": "bool"
					},
					{
						"internalType": "bool",
						"name": "matched",
						"type": "bool"
					},
					{
						"internalType": "uint256",
						"name": "matchedWith",
						"type": "uint256"
					},
					{
						"internalType": "bool",
						"name": "claimed",
						"type": "bool"
					}
				],
				"internalType": "struct LostFoundPortal.Item[]",
				"name": "",
				"type": "tuple[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "getItem",
		"outputs": [
			{
				"components": [
					{
						"internalType": "uint256",
						"name": "id",
						"type": "uint256"
					},
					{
						"internalType": "address",
						"name": "reporter",
						"type": "address"
					},
					{
						"internalType": "string",
						"name": "description",
						"type": "string"
					},
					{
						"internalType": "string",
						"name": "location",
						"type": "string"
					},
					{
						"internalType": "uint256",
						"name": "timestamp",
						"type": "uint256"
					},
					{
						"internalType": "string",
						"name": "ipfsPhotoHash",
						"type": "string"
					},
					{
						"internalType": "bool",
						"name": "isLost",
						"type": "bool"
					},
					{
						"internalType": "bool",
						"name": "matched",
						"type": "bool"
					},
					{
						"internalType": "uint256",
						"name": "matchedWith",
						"type": "uint256"
					},
					{
						"internalType": "bool",
						"name": "claimed",
						"type": "bool"
					}
				],
				"internalType": "struct LostFoundPortal.Item",
				"name": "",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getRewardFee",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "pure",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "items",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "reporter",
				"type": "address"
			},
			{
				"internalType": "string",
				"name": "description",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "location",
				"type": "string"
			},
			{
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "ipfsPhotoHash",
				"type": "string"
			},
			{
				"internalType": "bool",
				"name": "isLost",
				"type": "bool"
			},
			{
				"internalType": "bool",
				"name": "matched",
				"type": "bool"
			},
			{
				"internalType": "uint256",
				"name": "matchedWith",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "claimed",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "nextId",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "REWARD_FEE",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

let provider, signer, contract, userAddress;

async function connectWallet() {
    if (typeof window.ethereum === 'undefined') {
        alert('MetaMask not detected!');
        return;
    }
    try {
        provider = new ethers.BrowserProvider(window.ethereum);
        await provider.send('eth_requestAccounts', []);
        signer = await provider.getSigner();
        userAddress = await signer.getAddress();

        const network = await provider.getNetwork();
        if (Number(network.chainId) !== 11155111) {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: '0xaa36a7' }],
            }).catch(async (error) => {
                if (error.code === 4902) {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: '0xaa36a7',
                            chainName: 'Sepolia Testnet',
                            rpcUrls: ['https://rpc.sepolia.org'],
                            nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                            blockExplorerUrls: ['https://sepolia.etherscan.io']
                        }],
                    });
                } else throw error;
            });
        }

        let connectwal = document.getElementById("connectwal");
		connectwal.addEventListener("click", () => {
			connectwal.innerText = `Connected: ${userAddress}`;
		})
		
        contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

        document.getElementById('wallet-info').innerText = `Connected: ${userAddress.slice(0,6)}...${userAddress.slice(-4)}`;

        let isAdmin = false;
        try {
            const authority = await contract.authority();
            console.log('Authority:', authority);
            if (authority && userAddress.toLowerCase() === authority.toLowerCase()) {
                isAdmin = true;
            }
        } catch (authError) {
            console.error('Admin fetch error:', authError);
        }
        if (isAdmin) {
            document.getElementById('adminSection').style.display = 'block';
        }

        loadItems();
    } catch (error) {
        console.error('Connect error:', error);
        alert('Connect failed: ' + error.message);
    }
}

// Report Lost
document.getElementById('lostForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!contract) return alert('Connect wallet!');
    const desc = document.getElementById('lostDesc').value;
    const loc = document.getElementById('lostLoc').value;
    const email = document.getElementById('lostEmail').value;
    const file = document.getElementById('lostPhoto').files[0];
    const ipfsHash = await uploadToIPFS(file);
    if (email) localStorage.setItem(userAddress.toLowerCase(), email);
    try {
        const tx = await contract.reportItem(desc, loc, ipfsHash || '', true);
        await tx.wait();
        const newId = Number(await contract.nextId()) - 1;
        generateQR(newId, desc);
        alert('Lost reported!');
        loadItems();
    } catch (error) {
        alert('Report failed: ' + error.message);
    }
});

// Report Found (similar)
document.getElementById('foundForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!contract) return alert('Connect wallet!');
    const desc = document.getElementById('foundDesc').value;
    const loc = document.getElementById('foundLoc').value;
    const email = document.getElementById('foundEmail').value;
    const file = document.getElementById('foundPhoto').files[0];
    const ipfsHash = await uploadToIPFS(file);
    if (email) localStorage.setItem(userAddress.toLowerCase(), email);
    try {
        const tx = await contract.reportItem(desc, loc, ipfsHash || '', false);
        await tx.wait();
        const newId = Number(await contract.nextId()) - 1;
        generateQR(newId, desc);
        alert('Found reported!');
        loadItems();
    } catch (error) {
        alert('Report failed: ' + error.message);
    }
});

async function approveMatch() {
    if (!contract) return alert('Connect wallet!');
    const lostId = parseInt(document.getElementById('lostId').value);
    const foundId = parseInt(document.getElementById('foundId').value);
    if (!lostId || !foundId) return alert('Enter IDs!');
    try {
        const tx = await contract.approveMatch(lostId, foundId);
        await tx.wait();
        console.log('Match approved on blockchain! Tx:', tx.hash);

        // Fetch details for notification
        const lostItem = await contract.getItem(lostId);
        const foundItem = await contract.getItem(foundId);
        const itemDesc = lostItem.description;
        const finderAddress = foundItem.reporter;
        const ownerEmail = localStorage.getItem(lostItem.reporter.toLowerCase()) || 'test@example.com';

        
        const response = await fetch('/notify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ownerEmail, finderAddress: finderAddress.toString(), itemDesc })
        });

        if (!response.ok) {
            const errorText = await response.text();  // Get raw error
            console.error('Notify fetch failed:', response.status, errorText);
            alert(`Match approved, but notify failed (${response.status}): ${errorText.slice(0, 100)}... Check backend.`);
            return;
        }

        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            console.error('JSON parse error:', jsonError);
            const rawBody = await response.text();
            alert('Match approved, but notify response invalid: ' + rawBody.slice(0, 100) + '... Backend issue?');
            return;
        }

        console.log('Notify response:', data);
        if (data.success) {
            alert('Match approved & owner notified!');
        } else {
            alert('Match approved, but email failed: ' + (data.error || 'Unknown'));
        }
    } catch (error) {
        console.error('Approve error:', error);
        alert('Approve failed: ' + error.reason || error.message);
    }
    loadItems();
}

async function loadItems() {
    if (!contract) return;
    try {
        const items = await contract.getAllItems();
        const list = document.getElementById('itemsList');
        list.innerHTML = '';
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            
            // Hide specific initial test cases (IDs 1 and 2 from the frontend)
            if (Number(item[0]) <= 2) continue;

            if (item.length < 8) {  
                console.error('Invalid item tuple length:', item.length, 'for ID', i+1);
                continue;
            }
            const card = document.createElement('div');
            card.className = 'item-card';
            const type = item[6] ? 'Lost' : 'Found';  // isLost
            const photoHtml = item[5] ? `<img src="https://ipfs.io/ipfs/${item[5]}" width="100" alt="Photo" />` : '';
            const matchedHtml = item[7] ? '<p style="color:green;">Matched!</p>' : '';
            card.innerHTML = `
                <p><strong>${type}</strong> ID:${Number(item[0])} by ${item[1].slice(0,6)}... | ${item[2]} at ${item[3]}</p>
                <small>Time: ${new Date(Number(item[4]) * 1000).toLocaleString()}</small>
                ${photoHtml}
                ${matchedHtml}
            `;
            // Button only if matched, lost, owner, and not out of range for matchedWith (8)
            if (item[7] && item[6] && userAddress && userAddress.toLowerCase() === item[1].toLowerCase() && item.length > 8) {
                card.innerHTML += `<button class="claim-reward" onclick="claimReward(${Number(item[0])})">Pay Reward & Claim</button>`;
            }
            list.appendChild(card);
        }
        console.log('Loaded', items.length, 'items successfully');  // Debug
    } catch (error) {
        console.error('Load error:', error);
        document.getElementById('itemsList').innerHTML = '<p>Error loading reports: ' + error.message + '. Check contract ABI matches deployed version.</p>';
    }
}


async function claimReward(id) {
    if (!contract) return alert('Connect wallet!');
    
    try {
       const rewardAmount = ethers.parseEther('0.01');
        const rewardInEth = '0.01';
        
        console.log('Item ID:', id);
        console.log('Reward fee from contract:', rewardInEth, 'ETH');
        
        const confirmPayment = confirm(`Pay ${rewardInEth} ETH reward to finder?`);
        if (!confirmPayment) {
            console.log('Payment cancelled by user');
            return;
        }
        
        console.log('Sending transaction...');
        const tx = await contract.claimReward(id, { value: rewardAmount });
        
        console.log('Transaction hash:', tx.hash);
        alert('Transaction submitted! Waiting for confirmation...');
        await tx.wait();
        
        console.log('Transaction confirmed!');
        alert(`Success! Finder received ${rewardInEth} ETH`);
        loadItems();
        
    } catch (error) {
        console.error('Claim reward error:', error);
        
        if (error.code === 4001 || error.code === 'ACTION_REJECTED') {
            alert('Transaction cancelled by user');
        } else if (error.reason) {
            alert('Transaction failed: ' + error.reason);
        } else if (error.message) {
            alert('Transaction failed: ' + error.message);
        } else {
            alert('Transaction failed. Check console for details.');
        }
    }
}

async function uploadToIPFS(file) {
    if (!file) return '';
    const formData = new FormData();
    formData.append('file', file);
    try {
        const res = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
            method: 'POST',
            headers: {
                'pinata_api_key':  '509323373727f7b890d8',  // e.g., 'abc123def...'
                'pinata_secret_api_key':  '111ba716542fb317135e130bd2a64fa13363ef1fb40fa2a60c198bb96bcd7708'  // e.g., 'ghi456jkl...'
            },
            body: formData
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Pinata failed (${res.status}): ${err}`);
        }
        const { IpfsHash } = await res.json();
        console.log('IPFS upload success - Hash:', IpfsHash); 
        return IpfsHash;
    } catch (error) {
        console.error('IPFS upload failed:', error);  // Logs to Console
        alert('Photo upload failed (check Console) - Item reported without image.');
        return '';  // Still reports, just no photo
    }
}

async function generateQR(id, desc) {
    try {
        const response = await fetch('http://localhost:3000/generateQR', {  // Full backend URL
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId: id, itemDesc: desc })
        });
        if (!response.ok) {
            const err = await response.text();
            console.error('QR fetch failed:', response.status, err);
            return;  // Graceful fail—no QR
        }
        const { qr } = await response.json();
        const qrImg = document.getElementById('lostQR') || document.getElementById('foundQR');
        if (qrImg) {
            qrImg.src = qr;
            qrImg.style.display = 'block';
            console.log('QR generated for ID', id);  // Debug
        }
    } catch (error) {
        console.error('QR error:', error);
        // No alert—silent fail, QR optional
    }
}

if (window.ethereum) {
    window.ethereum.on('accountsChanged', () => location.reload());
    window.ethereum.on('chainChanged', () => location.reload());
}