const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
    try {
        // Obtener el token del encabezado Authorization
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'No se proporcionó un token de autenticación'
            });
        }

        // Extraer el token
        const token = authHeader.split(' ')[1];

        // Verificar la validez del token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Guardar los datos del usuario en la petición
        req.usuario = decoded;

        // Permitir continuar con la siguiente función
        next();

    } catch (error) {
        console.error('Error de autenticación:', error.message);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                mensaje: 'El token de autenticación ha expirado'
            });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                mensaje: 'El token de autenticación no es válido'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno de autenticación'
        });
    }
};

module.exports = verificarToken;