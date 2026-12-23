require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('===================================');
    console.log('TECHBOX BACKEND API');
    console.log('===================================');
    console.log(`Servidor iniciado en puerto ${PORT}`);
    console.log(`URL: http://localhost:${PORT}`);
    console.log('===================================');
});