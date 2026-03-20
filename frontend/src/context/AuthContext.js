import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                try {
                    const response = await api.get('/api/auth/me');
                    if (response.data.role) {
                        setUser(response.data);
                    }
                } catch (error) {
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (username, password) => {
        const response = await api.post('/api/auth/login', { username, password });
        const { accessToken, refreshToken, id, username: userName, role } = response.data;
        
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        setUser({ id, username: userName, role });
        
        return response.data;
    };

    const register = async (username, password, role = 'user') => {
        const response = await api.post('/api/auth/register', { 
            username, 
            password, 
            role 
        });
        const { accessToken, refreshToken, id, username: userName, role: userRole } = response.data;
        
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        
        setUser({ id, username: userName, role: userRole });
        
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setUser(null);
    };

    const hasRole = (allowedRoles) => {
        if (!user) return false;
        return allowedRoles.includes(user.role);
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            login, 
            register, 
            logout, 
            loading,
            hasRole,
            isAdmin: user?.role === 'admin',
            isSeller: user?.role === 'seller',
            isUser: user?.role === 'user'
        }}>
            {children}
        </AuthContext.Provider>
    );
};
 
export const useAuth = () => useContext(AuthContext);