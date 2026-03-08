const express = require('express');
const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3000;

const JWT_SECRET = "practice_8_secret_key_2025";
const ACCESS_EXPIRES_IN = "1h";

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Online Store API with JWT Auth',
            version: '1.0.0',
            description: 'API с JWT аутентификацией и CRUD для товаров',
        },
        servers: [
            {
                url: `http://localhost:${port}`,
                description: 'Локальный сервер',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    apis: ['./app.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(express.json());
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use((req, res, next) => {
    res.on('finish', () => {
        console.log(`[${new Date().toISOString()}][${req.method}] ${res.statusCode} ${req.path}`);
        if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
            console.log('Body:', req.body);
        }
    });
    next();
});

let users = [];
let products = [
    { id: nanoid(6), title: 'Ноутбук ASUS', category: 'Электроника', description: 'Мощный ноутбук', price: 55000 },
    { id: nanoid(6), title: 'Мышь Logitech', category: 'Аксессуары', description: 'Беспроводная мышь', price: 1500 },
    { id: nanoid(6), title: 'Клавиатура Razer', category: 'Аксессуары', description: 'Механическая клавиатура', price: 8000 },
    { id: nanoid(6), title: 'Монитор Samsung', category: 'Электроника', description: '27 дюймов, 4K', price: 25000 },
    { id: nanoid(6), title: 'Наушники Sony', category: 'Аудио', description: 'Шумоподавление', price: 12000 },
    { id: nanoid(6), title: 'Веб-камера Logitech', category: 'Аксессуары', description: 'Full HD 1080p', price: 4500 },
    { id: nanoid(6), title: 'SSD диск 500GB', category: 'Комплектующие', description: 'Высокая скорость', price: 3500 },
    { id: nanoid(6), title: 'Оперативная память 16GB', category: 'Комплектующие', description: 'DDR4 3200MHz', price: 5000 },
    { id: nanoid(6), title: 'Блок питания 600W', category: 'Комплектующие', description: 'Сертификат 80+', price: 4000 },
    { id: nanoid(6), title: 'Коврик для мыши', category: 'Аксессуары', description: 'Большой, с подсветкой', price: 1000 },
];

async function hashPassword(password) {
    return bcrypt.hash(password, 10);
}

async function verifyPassword(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
}

function findUserByEmail(email, res) {
    const user = users.find(u => u.email === email);
    if (!user) {
        res.status(404).json({ error: "User not found" });
        return null;
    }
    return user;
}

function findProductOr404(id, res) {
    const product = products.find(p => p.id === id);
    if (!product) {
        res.status(404).json({ error: "Product not found" });
        return null;
    }
    return product;
}

function authMiddleware(req, res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    
    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }
    
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, first_name, last_name]
 *     responses:
 *       201:
 *         description: Пользователь создан
 */
app.post("/api/auth/register", async (req, res) => {
    const { email, password, first_name, last_name } = req.body;

    if (!email || !password || !first_name || !last_name) {
        return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
    }

    const newUser = {
        id: nanoid(6),
        email: email.trim(),
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        password: await hashPassword(password)
    };

    users.push(newUser);
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход (получение JWT токена)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *     responses:
 *       200:
 *         description: Успешный вход
 */
app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }

    const user = findUserByEmail(email, res);
    if (!user) return;

    const isAuthenticated = await verifyPassword(password, user.password);
    
    if (isAuthenticated) {
        const accessToken = jwt.sign(
            { sub: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name },
            JWT_SECRET,
            { expiresIn: ACCESS_EXPIRES_IN }
        );
        
        const { password: _, ...userWithoutPassword } = user;
        res.json({ login: true, accessToken, user: userWithoutPassword });
    } else {
        res.status(401).json({ login: false, error: "Invalid credentials" });
    }
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Текущий пользователь (защищено JWT)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Данные пользователя
 */
app.get("/api/auth/me", authMiddleware, (req, res) => {
    const userId = req.user.sub;
    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
});

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Создать товар
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, price]
 *     responses:
 *       201:
 *         description: Товар создан
 */
app.post("/api/products", (req, res) => {
    const { title, category, description, price } = req.body;

    if (!title || price === undefined) {
        return res.status(400).json({ error: "Title and price are required" });
    }

    const newProduct = {
        id: nanoid(6),
        title: title.trim(),
        category: category || 'Без категории',
        description: description || '',
        price: Number(price)
    };

    products.push(newProduct);
    res.status(201).json(newProduct);
});

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Список товаров
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Список товаров
 */
app.get("/api/products", (req, res) => {
    res.json(products);
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Товар по ID (защищено JWT)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Товар найден
 */
app.get("/api/products/:id", authMiddleware, (req, res) => {
    const product = findProductOr404(req.params.id, res);
    if (!product) return;
    res.json(product);
});

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Обновить товар (защищено JWT)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Товар обновлен
 */
app.put("/api/products/:id", authMiddleware, (req, res) => {
    const product = findProductOr404(req.params.id, res);
    if (!product) return;

    const { title, category, description, price } = req.body;
    product.title = title ? title.trim() : product.title;
    product.category = category || product.category;
    product.description = description || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    res.json(product);
});

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Удалить товар (защищено JWT)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Товар удален
 */
app.delete("/api/products/:id", authMiddleware, (req, res) => {
    const exists = products.some(p => p.id === req.params.id);
    if (!exists) {
        return res.status(404).json({ error: "Product not found" });
    }
    products = products.filter(p => p.id !== req.params.id);
    res.status(204).send();
});

app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, next) => {
    console.error("Error:", err);
    res.status(500).json({ error: "Internal server error" });
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    console.log(`Swagger UI: http://localhost:${port}/api-docs`);
});