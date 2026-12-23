const authService = require('../services/auth.service');

// ==========================================
// REGISTRAR USUARIO
// ==========================================
const register = async (req, res) => {
    try {
        const { email, password, telefono } = req.body;

        // Validación básica de los datos
        if (!email || !password) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres'
            });
        }

        // Llamar al servicio de registro
        const usuario = await authService.registerUser({
            email,
            password,
            telefono
        });

        // Respuesta exitosa
        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario
        });

    } catch (error) {
        console.error('Error en registro:', error.message);

        // Correo duplicado
        if (error.message === 'El correo electrónico ya está registrado') {
            return res.status(409).json({
                mensaje: error.message
            });
        }

        // Rol Cliente no encontrado
        if (error.message === 'No se encontró el rol Cliente en la base de datos') {
            return res.status(500).json({
                mensaje: error.message
            });
        }

        // Error general
        return res.status(500).json({
            mensaje: 'Error interno al registrar el usuario'
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar campos obligatorios
        if (!email || !password) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios'
            });
        }

        // Ejecutar el inicio de sesión
        const resultado = await authService.loginUser({
            email,
            password
        });

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token: resultado.token,
            usuario: resultado.usuario
        });

    } catch (error) {
        console.error('Error en login:', error.message);

        if (error.message === 'Credenciales incorrectas') {
            return res.status(401).json({
                mensaje: 'Correo electrónico o contraseña incorrectos'
            });
        }

        if (error.message === 'Usuario no activo') {
            return res.status(403).json({
                mensaje: 'Tu cuenta no se encuentra activa'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
};

// ==========================================
// EXPORTAR CONTROLADOR
// ==========================================
module.exports = {
    register,
    login
};