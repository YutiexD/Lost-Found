import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ReportLost from './pages/ReportLost';
import ReportFound from './pages/ReportFound';
import Items from './pages/Items';
import ItemDetail from './pages/ItemDetail';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Transactions from './pages/Transactions';

export default function App() {
    return (
        <>
            <div className="mesh-gradient" />
            <Navbar />
            <main className="page-wrapper">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password/:token" element={<ResetPassword />} />
                    <Route path="/report/lost" element={<ProtectedRoute><ReportLost /></ProtectedRoute>} />
                    <Route path="/report/found" element={<ProtectedRoute><ReportFound /></ProtectedRoute>} />
                    <Route path="/items" element={<Items />} />
                    <Route path="/transactions" element={<Transactions />} />
                    <Route path="/item/:id" element={<ItemDetail />} />
                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                    <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
                </Routes>
            </main>
            <Footer />
        </>
    );
}
