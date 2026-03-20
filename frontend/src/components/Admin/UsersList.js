import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const UsersList = () => {
    const { isAdmin } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isAdmin) {
            fetchUsers();
        }
    }, [isAdmin]);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/api/users');
            setUsers(response.data);
            setError(null);
        } catch (err) {
            console.error('Ошибка загрузки пользователей:', err);
            setError('Не удалось загрузить список пользователей');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId, username) => {
        if (!window.confirm(`Вы действительно хотите удалить пользователя "${username}"?`)) {
            return;
        }

        try {
            await api.delete(`/api/users/${userId}`);
            setUsers(users.filter(u => u.id !== userId));
            alert('Пользователь удален');
        } catch (err) {
            console.error('Ошибка удаления:', err);
            alert('Не удалось удалить пользователя');
        }
    };

    const getRoleBadge = (role) => {
        switch(role) {
            case 'admin':
                return <span style={styles.badgeAdmin}>👑 Админ</span>;
            case 'seller':
                return <span style={styles.badgeSeller}>🏪 Продавец</span>;
            case 'user':
                return <span style={styles.badgeUser}>👤 Пользователь</span>;
            default:
                return <span>{role}</span>;
        }
    };

    if (!isAdmin) {
        return (
            <div style={styles.container}>
                <div style={styles.error}>
                    ⛔ <strong>Доступ запрещён!</strong> Только администратор может управлять пользователями.
                </div>
            </div>
        );
    }

    if (loading) {
        return <div style={styles.container}>Загрузка...</div>;
    }

    if (error) {
        return (
            <div style={styles.container}>
                <div style={styles.error}>❌ {error}</div>
                <button onClick={fetchUsers} style={styles.button}>
                    🔄 Повторить
                </button>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <h2>👥 Управление пользователями</h2>
            
            <button onClick={fetchUsers} style={styles.refreshButton}>
                🔄 Обновить список
            </button>

            {users.length === 0 ? (
                <div style={styles.noUsers}>
                    😕 Пользователи не найдены
                </div>
            ) : (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>ID</th>
                                <th style={styles.th}>Username</th>
                                <th style={styles.th}>Роль</th>
                                <th style={styles.th}>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td style={styles.td}>{user.id}</td>
                                    <td style={styles.td}><strong>{user.username}</strong></td>
                                    <td style={styles.td}>{getRoleBadge(user.role)}</td>
                                    <td style={styles.td}>
                                        <button
                                            onClick={() => handleDeleteUser(user.id, user.username)}
                                            style={styles.deleteButton}
                                        >
                                            🗑️ Удалить
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        padding: '30px',
        maxWidth: '1000px',
        margin: '0 auto',
    },
    error: {
        backgroundColor: '#ffe6e6',
        border: '1px solid #ff4444',
        color: '#cc0000',
        padding: '15px',
        borderRadius: '5px',
        marginBottom: '20px',
    },
    noUsers: {
        backgroundColor: '#f5f5f5',
        padding: '30px',
        borderRadius: '8px',
        textAlign: 'center',
        fontSize: '18px',
        color: '#666',
    },
    tableContainer: {
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        overflow: 'hidden',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    th: {
        backgroundColor: '#2c3e50',
        color: 'white',
        padding: '15px',
        textAlign: 'left',
        fontWeight: 'bold',
    },
    td: {
        padding: '12px 15px',
        borderBottom: '1px solid #ecf0f1',
    },
    badgeAdmin: {
        backgroundColor: '#9b59b6',
        color: 'white',
        padding: '5px 12px',
        borderRadius: '15px',
        fontSize: '13px',
    },
    badgeSeller: {
        backgroundColor: '#3498db',
        color: 'white',
        padding: '5px 12px',
        borderRadius: '15px',
        fontSize: '13px',
    },
    badgeUser: {
        backgroundColor: '#95a5a6',
        color: 'white',
        padding: '5px 12px',
        borderRadius: '15px',
        fontSize: '13px',
    },
    deleteButton: {
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        padding: '8px 15px',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '13px',
    },
    refreshButton: {
        backgroundColor: '#27ae60',
        color: 'white',
        border: 'none',
        padding: '10px 20px',
        borderRadius: '5px',
        cursor: 'pointer',
        marginBottom: '20px',
        fontSize: '15px',
    },
    button: {
        backgroundColor: '#3498db',
        color: 'white',
        border: 'none',
        padding: '10px 20px',
        borderRadius: '5px',
        cursor: 'pointer',
        marginTop: '15px',
    },
};

export default UsersList;