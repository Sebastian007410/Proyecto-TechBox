# TechBox Perú S.A.C. - Plataforma Web de Comercio Electrónico

## 1. Descripción del Proyecto

TechBox Perú S.A.C. es un proyecto de desarrollo de una plataforma web de comercio electrónico orientada a la venta de productos tecnológicos y electrónicos.

El sistema busca optimizar los procesos de venta, gestión de productos, control de inventario, administración de usuarios y seguimiento de pedidos, proporcionando una experiencia eficiente y segura para los clientes.

## 2. Objetivos

- Desarrollar una plataforma web para la comercialización de productos tecnológicos.
- Gestionar productos, categorías y marcas.
- Administrar usuarios y roles del sistema.
- Controlar el inventario y el stock disponible.
- Gestionar carritos de compra y pedidos.
- Implementar un módulo de pagos simulados.
- Generar reportes administrativos y comerciales.

## 3. Tecnologías Utilizadas

### Frontend
- Angular 20
- TypeScript
- HTML5
- CSS3
- Bootstrap
- Chart.js

### Backend
- Node.js
- Express.js
- API REST
- JSON Web Token (JWT)

### Base de Datos
- MySQL

### Herramientas
- Visual Studio Code
- MySQL Workbench
- Git
- GitHub
- Postman

## 4. Módulos del Sistema

- Autenticación y autorización
- Gestión de usuarios
- Gestión de productos
- Gestión de categorías y marcas
- Gestión de inventario
- Carrito de compras
- Gestión de pedidos
- Gestión de pagos
- Reportes y dashboard administrativo

## 5. Roles del Sistema

- Administrador
- Cliente
- Personal de Almacén
- Vendedor

## 6. Estructura del Proyecto

```text
Capstone-Project/
├── Frontend/
│   └── Aplicación Angular
├── Backend/
│   └── API REST con Node.js y Express
├── Database/
│   └── Scripts SQL de MySQL
└── README.md
```

## 7. Instalación y Ejecución

### Backend

```bash
cd Backend
npm install
```

Configurar las variables de entorno necesarias y ejecutar:

```bash
npm run dev
```

### Frontend

```bash
cd Frontend
npm install
ng serve
```

La aplicación estará disponible localmente en:

http://localhost:4200

## 8. Base de Datos

El sistema utiliza MySQL para almacenar información relacionada con usuarios, productos, inventario, pedidos y transacciones.

La configuración de conexión se realiza mediante variables de entorno.

## 9. Seguridad

- Autenticación mediante JWT.
- Control de acceso basado en roles.
- Protección de credenciales mediante variables de entorno.
- Validación de datos en las solicitudes.

## 10. Estado del Proyecto

Proyecto desarrollado como parte del Capstone de Ingeniería de Sistemas Computacionales.

Actualmente se encuentra en etapa de desarrollo y preparación para su despliegue.

## 11. Autor

Proyecto académico de Ingeniería de Sistemas Computacionales.

**TechBox Perú S.A.C. - 2026**
