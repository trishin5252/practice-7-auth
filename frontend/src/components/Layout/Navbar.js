import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav style={styles.nav}>
            <div style={styles.logo}>Магазин</div>
            <div style={styles.links}>
                {user ? (
                    <>
                        <span style={styles.username}>👤 {user.username}</span>
                        <button onClick={handleLogout} style={styles.button}>
                            Выйти
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" style={styles.link}>Войти</Link>
                        <Link to="/register" style={styles.link}>Регистрация</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

const styles = {
    nav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px 30px',
        backgroundColor: '#333',
        color: 'white',
    },
    logo: {
        fontSize: '20px',
        fontWeight: 'bold',
    },
    links: {
        display: 'flex',
        gap: '20px',
        alignItems: 'center',
    },
    link: {
        color: 'white',
        textDecoration: 'none',
    },
    username: {
        marginRight: '15px',
    },
    button: {
        padding: '8px 16px',
        cursor: 'pointer',
        backgroundColor: '#ff4444',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
    },
};

export default Navbar;