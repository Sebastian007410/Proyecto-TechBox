const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 12;

// ==========================================
// REGISTRAR USUARIO
// ==========================================
const registerUser = async ({ email, password, telefono }) => {

    // Normalizar el correo
    email = email.trim().toLowerCase();

    // 1. Verificar si el correo ya está registrado
    const [usuarioExistente] = await pool.query(
        'SELECT id_usuario FROM Usuarios WHERE email = ?',
        [email]
    );

    if (usuarioExistente.length > 0) {
        throw new Error('El correo electrónico ya está registrado');
    }

    // 2. Buscar el rol Cliente
    const [roles] = await pool.query(
        'SELECT id_rol FROM Roles WHERE nombre_rol = ?',
        ['Cliente']
    );

    if (roles.length === 0) {
        throw new Error('No se encontró el rol Cliente en la base de datos');
    }

    const idRolCliente = roles[0].id_rol;

    // 3. Encriptar la contraseña
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 4. Registrar usuario en MySQL
    const [resultado] = await pool.query(
        `INSERT INTO Usuarios 
        (id_rol, email, password_hash, telefono, estado)
        VALUES (?, ?, ?, ?, 'ACTIVE')`,
        [
            idRolCliente,
            email,
            passwordHash,
            telefono || null
        ]
    );

    // 5. Devolver información del usuario (sin contraseña)
    return {
        id_usuario: resultado.insertId,
        id_rol: idRolCliente,
        email,
        telefono: telefono || null,
        estado: 'ACTIVE'
    };
};

// ==========================================
// INICIAR SESIÓN
// ==========================================
const loginUser = async ({ email, password }) => {
    email = email.trim().toLowerCase();

    // Buscar al usuario por su correo electrónico
    const [usuarios] = await pool.query(
        `SELECT id_usuario, id_rol, email, password_hash, estado
         FROM Usuarios
         WHERE email = ?`,
        [email]
    );

    if (usuarios.length === 0) {
        throw new Error('Credenciales incorrectas');
    }

    const usuario = usuarios[0];

    // Verificar que la cuenta esté activa
    if (usuario.estado !== 'ACTIVE') {
        throw new Error('Usuario no activo');
    }

    // Comparar la contraseña con el hash almacenado
    const passwordValida = await bcrypt.compare(
        password,
        usuario.password_hash
    );

    if (!passwordValida) {
        throw new Error('Credenciales incorrectas');
    }

    // Generar token JWT
    const token = jwt.sign(
        {
            id_usuario: usuario.id_usuario,
            id_rol: usuario.id_rol,
            email: usuario.email
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '8h'
        }
    );

    return {
        token,
        usuario: {
            id_usuario: usuario.id_usuario,
            id_rol: usuario.id_rol,
            email: usuario.email,
            estado: usuario.estado
        }
    };
};

// ==========================================
// EXPORTAR SERVICIO
// ==========================================
module.exports = {
    registerUser,
    loginUser
};