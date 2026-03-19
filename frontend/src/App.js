import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ProductList from './components/Products/ProductList';
import ProductForm from './components/Products/ProductForm';
import ProductDetail from './components/Products/ProductDetail';
import ProductDashboard from './components/Products/ProductDashboard';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return <div>Загрузка...</div>;
    if (!user) return <Navigate to="/login" />;

    return children;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Navbar />
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route 
                        path="/dashboard" 
                        element={
                            <ProtectedRoute>
                                <ProductDashboard />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/products" 
                        element={
                            <ProtectedRoute>
                                <ProductList />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/products/new" 
                        element={
                            <ProtectedRoute>
                                <ProductForm />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/products/:id" 
                        element={
                            <ProtectedRoute>
                                <ProductDetail />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/products/:id/edit" 
                        element={
                            <ProtectedRoute>
                                <ProductForm />
                            </ProtectedRoute>
                        } 
                    />
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;