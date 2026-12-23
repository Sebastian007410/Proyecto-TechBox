const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const usersRoutes = require('./routes/users.routes');
const categoriesRoutes = require('./routes/categories.routes');
const brandsRoutes = require('./routes/brands.routes');
const productsRoutes = require('./routes/products.routes');
const inventoryRoutes = require('./routes/inventory.routes');
const addressRoutes = require('./routes/address.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');
const paymentRoutes = require('./routes/payment.routes');
const reportRoutes = require('./routes/report.routes');

const app = express();

// Configuración de CORS para Angular
app.use(cors({
    origin: 'http://localhost:4200'
}));

// Permitir recibir JSON
app.use(express.json());

// Permitir recibir datos de formularios
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/brands', brandsRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido a la API de TechBox',
        estado: 'Funcionando'
    });
});

// Ruta para verificar conexión con MySQL
app.get('/api/health', async (req, res) => {
    try {
        const pool = require('./config/database');

        const [resultado] = await pool.query('SELECT 1 AS conexion');

        res.status(200).json({
            servidor: 'Funcionando',
            baseDatos: resultado[0].conexion === 1
                ? 'Conectada correctamente'
                : 'Error'
        });

    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            servidor: 'Funcionando',
            baseDatos: 'Error de conexión',
            detalle: error.message
        });
    }
});

module.exports = app;