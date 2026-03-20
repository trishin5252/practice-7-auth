import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const ProductList = () => {
    const { isAdmin, isSeller, isUser } = useAuth();
    const [products, setProducts] = useState([]);
    const [searchId, setSearchId] = useState('');
    const [searchResults, setSearchResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/api/products');
            setProducts(response.data);
        } catch (err) {
            setError('Ошибка загрузки товаров');
        } finally {
            setLoading(false);
        }
    };

    // ✅ ГЕНЕРАЦИЯ ТЕСТОВЫХ ТОВАРОВ (Продавец И Админ)
    const handleGenerateTestProducts = async () => {
        const count = prompt('Сколько товаров создать? (1-100)', '10');
        if (!count || count < 1 || count > 100) {
            alert('Введите число от 1 до 100');
            return;
        }

        try {
            await api.post('/api/products/generate', { count: parseInt(count) });
            alert(`✅ Создано ${count} тестовых товаров!`);
            fetchProducts();
        } catch (err) {
            alert('❌ Ошибка: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchId.trim()) {
            setSearchResults(null);
            return;
        }

        try {
            const response = await api.get(`/api/products/search/${searchId.trim()}`);
            setSearchResults(response.data);
        } catch (err) {
            setSearchResults({ error: 'Товар не найден' });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Удалить этот товар?')) {
            try {
                await api.delete(`/api/products/${id}`);
                setProducts(products.filter(p => p.id !== id));
                if (searchResults && searchResults.id === id) {
                    setSearchResults(null);
                }
            } catch (err) {
                alert('Ошибка удаления товара');
            }
        }
    };

    if (loading) return <div>Загрузка...</div>;
    if (error) return <div>{error}</div>;

    return (
        <div style={styles.container}>
            <h1>Список товаров</h1>
            
            {/* ✅ КНОПКА ГЕНЕРАЦИИ (Продавец И Админ) */}
            {(isSeller || isAdmin) && (
                <button onClick={handleGenerateTestProducts} style={styles.generateButton}>
                    🎲 Сгенерировать тестовые товары
                </button>
            )}
            
            {/* ===== ПОИСК ПО ID ===== */}
            <form onSubmit={handleSearch} style={styles.searchForm}>
                <input
                    type="text"
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder="Поиск по ID (например: PROD-ABC123)"
                    style={styles.searchInput}
                />
                <button type="submit" style={styles.searchButton}>🔍 Найти</button>
                <button 
                    type="button" 
                    onClick={() => { setSearchId(''); setSearchResults(null); }}
                    style={styles.clearButton}
                >
                    ✕ Очистить
                </button>
            </form>

            {/* ===== РЕЗУЛЬТАТЫ ПОИСКА ===== */}
            {searchResults && (
                <div style={styles.searchResults}>
                    <h3>Результат поиска:</h3>
                    {searchResults.error ? (
                        <div style={styles.notFound}>{searchResults.error}</div>
                    ) : (
                        <div style={styles.card}>
                            {searchResults.image ? (
                                <img
                                    src={`http://localhost:3000${searchResults.image}`}
                                    alt={searchResults.name}
                                    style={styles.cardImage}
                                />
                            ) : (
                                <div style={styles.noImage}>Нет изображения</div>
                            )}
                            <div style={styles.cardContent}>
                                <h3>{searchResults.name}</h3>
                                <p style={styles.productId}><strong>ID:</strong> {searchResults.id}</p>
                                <p style={styles.price}>${searchResults.price}</p>
                                <p style={styles.description}>{searchResults.description}</p>
                                <div style={styles.cardActions}>
                                    <Link to={`/products/${searchResults.id}`}>
                                        <button style={styles.button}>Просмотр</button>
                                    </Link>
                                    {/* ✅ Редактировать (Продавец И Админ) */}
                                    {(isSeller || isAdmin) && (
                                        <Link to={`/products/${searchResults.id}/edit`}>
                                            <button style={styles.button}>Редактировать</button>
                                        </Link>
                                    )}
                                    {/* ✅ Удалить (ТОЛЬКО АДМИН) */}
                                    {isAdmin && (
                                        <button
                                            onClick={() => handleDelete(searchResults.id)}
                                            style={{ ...styles.button, backgroundColor: '#ff4444' }}
                                        >
                                            Удалить
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ===== ВСЕ ТОВАРЫ ===== */}
            <h2>Все товары ({products.length})</h2>
            
            {/* ✅ Создать товар (Продавец И Админ) */}
            {(isSeller || isAdmin) && (
                <Link to="/products/new">
                    <button style={styles.createButton}>➕ Создать товар</button>
                </Link>
            )}

            <div style={styles.grid}>
                {products.map((product) => (
                    <div key={product.id} style={styles.card}>
                        {product.image ? (
                            <img
                                src={`http://localhost:3000${product.image}`}
                                alt={product.name}
                                style={styles.cardImage}
                            />
                        ) : (
                            <div style={styles.noImage}>Нет изображения</div>
                        )}
                        <div style={styles.cardContent}>
                            <h3>{product.name}</h3>
                            <p style={styles.productId}><strong>ID:</strong> {product.id}</p>
                            <p style={styles.price}>${product.price}</p>
                            <p style={styles.description}>{product.description}</p>
                            <div style={styles.cardActions}>
                                <Link to={`/products/${product.id}`}>
                                    <button style={styles.button}>Просмотр</button>
                                </Link>
                                {/* ✅ Редактировать (Продавец И Админ) */}
                                {(isSeller || isAdmin) && (
                                    <Link to={`/products/${product.id}/edit`}>
                                        <button style={styles.button}>Редактировать</button>
                                    </Link>
                                )}
                                {/* ✅ Удалить (ТОЛЬКО АДМИН) */}
                                {isAdmin && (
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        style={{ ...styles.button, backgroundColor: '#ff4444' }}
                                    >
                                        Удалить
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '20px' },
    generateButton: {
        marginBottom: '20px',
        padding: '12px 24px',
        backgroundColor: '#9b59b6',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: 'bold',
    },
    searchForm: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
    searchInput: { flex: 1, minWidth: '200px', padding: '10px', fontSize: '16px', border: '1px solid #ddd', borderRadius: '4px' },
    searchButton: { padding: '10px 20px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' },
    clearButton: { padding: '10px 20px', backgroundColor: '#f5f5f5', color: '#333', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' },
    searchResults: { marginBottom: '30px', padding: '20px', backgroundColor: '#e3f2fd', borderRadius: '8px', border: '1px solid #2196F3' },
    notFound: { color: '#f44336', fontSize: '18px', padding: '20px', textAlign: 'center' },
    createButton: { marginBottom: '20px', padding: '10px 20px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' },
    card: { border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'white' },
    cardImage: { width: '100%', height: '200px', objectFit: 'cover' },
    noImage: { width: '100%', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', color: '#999' },
    cardContent: { padding: '15px' },
    productId: { fontSize: '12px', color: '#666', marginBottom: '5px', fontFamily: 'monospace' },
    price: { fontSize: '18px', fontWeight: 'bold', color: '#4CAF50' },
    description: { color: '#666', margin: '10px 0' },
    cardActions: { display: 'flex', gap: '5px', flexWrap: 'wrap' },
    button: { padding: '8px 12px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' },
};

export default ProductList;