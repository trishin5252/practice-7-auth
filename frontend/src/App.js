import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ProductDashboard from './components/Products/ProductDashboard';
import ProductList from './components/Products/ProductList';
import ProductForm from './components/Products/ProductForm';
import ProductDetail from './components/Products/ProductDetail';
import UsersList from './components/Admin/UsersList';

// ===== Protected Route =====
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div style={{ padding: '50px', textAlign: 'center' }}>
                <h2>Загрузка...</h2>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    return children;
};

// ===== Admin Route =====
const AdminRoute = ({ children }) => {
    const { user, isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div style={{ padding: '50px', textAlign: 'center' }}>
                <h2>Загрузка...</h2>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (!isAdmin) {
        return (
            <div style={{ padding: '50px', textAlign: 'center' }}>
                <h2>⛔ Доступ запрещён!</h2>
                <p>Только администратор может просматривать эту страницу.</p>
                <button onClick={() => window.history.back()} style={{
                    padding: '10px 20px',
                    backgroundColor: '#3498db',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    marginTop: '20px'
                }}>
                    ← Назад
                </button>
            </div>
        );
    }

    return children;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Navbar />
                <Routes>
                    {/* Публичные маршруты */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Защищённые маршруты - ВСЕГДА ProductDashboard */}
                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <ProductDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <ProductDashboard />
                            </ProtectedRoute>
                        }
                    />

                    {/* Старые маршруты (можно оставить для совместимости) */}
                    <Route
                        path="/products"
                        element={
                            <ProtectedRoute>
                                <ProductDashboard />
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

                    {/* Админские маршруты */}
                    <Route
                        path="/admin/users"
                        element={
                            <AdminRoute>
                                <UsersList />
                            </AdminRoute>
                        }
                    />

                    {/* Перенаправление на главную */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;