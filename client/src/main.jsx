import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { WalletProvider } from './context/WalletContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <WalletProvider>
                    <App />
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            style: {
                                background: '#1e1e3a',
                                color: '#e2e8f0',
                                border: '1px solid rgba(99,102,241,0.2)',
                                borderRadius: '12px',
                            },
                        }}
                    />
                </WalletProvider>
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);
