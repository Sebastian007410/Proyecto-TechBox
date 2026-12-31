const productsService = require('../services/products.service');

// Obtener todos los productos
const getAllProducts = async (req, res) => {
    try {
        const productos = await productsService.getAllProducts();

        res.status(200).json({
            mensaje: 'Productos obtenidos correctamente',
            total: productos.length,
            productos
        });

    } catch (error) {
        console.error('Error al obtener productos:', error);

        res.status(500).json({
            mensaje: 'Error interno al obtener los productos'
        });
    }
};

// Obtener un producto por su ID
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        const producto = await productsService.getProductById(id);

        const imagenes = await productsService.getProductImages(id);

        producto.imagenes = imagenes;

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Producto obtenido correctamente',
            producto
        });

    } catch (error) {
        console.error('Error al obtener producto:', error);

        res.status(500).json({
            mensaje: 'Error interno al obtener el producto'
        });
    }
};

// Registrar un producto
const createProduct = async (req, res) => {
    try {
        const {
            id_categoria,
            id_marca,
            sku,
            nombre_producto,
            precio,
            descuento,
            tipo_producto,
            imagenes,
            stock,
            stock_minimo
        } = req.body;

        // Validar campos obligatorios
        if (
            !id_categoria ||
            !sku ||
            !nombre_producto ||
            precio === undefined ||
            precio === null
        ) {
            return res.status(400).json({
                mensaje: 'La categoría, SKU, nombre y precio son obligatorios'
            });
        }

        // Validar precio
        if (!Number.isFinite(Number(precio)) || Number(precio) <= 0) {
            return res.status(400).json({
                mensaje: 'El precio debe ser un número mayor que cero'
            });
        }

        // Validar descuento
        if (
            descuento !== undefined &&
            (!Number.isFinite(Number(descuento)) ||
                Number(descuento) < 0 ||
                Number(descuento) > 100)
        ) {
            return res.status(400).json({
                mensaje: 'El descuento debe estar entre 0 y 100'
            });
        }

        // Validar tipo de producto
        const tiposPermitidos = [
            'ELECTRONIC',
            'ACCESSORY',
            'VIDEO_GAME',
            'CONSOLE'
        ];

        if (
            tipo_producto !== undefined &&
            !tiposPermitidos.includes(tipo_producto)
        ) {
            return res.status(400).json({
                mensaje: 'El tipo de producto no es válido'
            });
        }

        // Validar imágenes
        if (imagenes !== undefined && !Array.isArray(imagenes)) {
            return res.status(400).json({
                mensaje: 'Las imágenes deben enviarse como una lista'
            });
        }

        if (imagenes && imagenes.length > 0) {
            const imagenesInvalidas = imagenes.some(
                imagen =>
                    !imagen.url_imagen ||
                    typeof imagen.url_imagen !== 'string' ||
                    typeof imagen.principal !== 'boolean'
            );

            if (imagenesInvalidas) {
                return res.status(400).json({
                    mensaje: 'Cada imagen debe tener url_imagen y principal'
                });
            }

            const principales = imagenes.filter(
                imagen => imagen.principal
            );

            if (principales.length !== 1) {
                return res.status(400).json({
                    mensaje: 'Debe existir exactamente una imagen principal'
                });
            }
        }

        // Validar inventario
        if (
            stock !== undefined &&
            (!Number.isInteger(stock) || stock < 0)
        ) {
            return res.status(400).json({
                mensaje: 'El stock debe ser un número entero mayor o igual a cero'
            });
        }

        if (
            stock_minimo !== undefined &&
            (!Number.isInteger(stock_minimo) || stock_minimo < 0)
        ) {
            return res.status(400).json({
                mensaje: 'El stock mínimo debe ser un número entero mayor o igual a cero'
            });
        }

        const id_producto = await productsService.createProduct(req.body);

        res.status(201).json({
            mensaje: 'Producto registrado correctamente',
            id_producto
        });

    } catch (error) {
        console.error('Error al registrar producto:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El SKU o slug del producto ya está registrado'
            });
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                mensaje: 'La categoría o marca seleccionada no existe'
            });
        }

        res.status(500).json({
            mensaje: 'Error interno al registrar el producto'
        });
    }
};

// Actualizar un producto
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            id_categoria,
            sku,
            nombre_producto,
            precio
        } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        // Validar campos obligatorios
        if (!id_categoria || !sku || !nombre_producto || precio === undefined) {
            return res.status(400).json({
                mensaje: 'Categoría, SKU, nombre y precio son obligatorios'
            });
        }

        if (Number(precio) <= 0 || isNaN(Number(precio))) {
            return res.status(400).json({
                mensaje: 'El precio debe ser mayor que cero'
            });
        }

        // Comprobar si existe el producto
        const productoExistente = await productsService.getProductById(id);

        if (!productoExistente) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }

        // Actualizar producto e inventario
        const actualizado = await productsService.updateProduct(id, req.body);

        if (!actualizado) {
            return res.status(400).json({
                mensaje: 'No se pudo actualizar el producto'
            });
        }

        // Actualizar galería de imágenes
        if (Array.isArray(req.body.imagenes)) {

            const imagenesActuales = await productsService.getProductImages(id);

            // Eliminar imágenes anteriores
            for (const imagen of imagenesActuales) {
                await productsService.deleteProductImage(
                    id,
                    imagen.id_imagen
                );
            }

            // Registrar todas las imágenes nuevas
            for (const imagen of req.body.imagenes) {
                await productsService.addProductImage(
                    id,
                    imagen.url_imagen,
                    imagen.principal
                );
            }
        }
        
        return res.status(200).json({
            mensaje: 'Producto actualizado correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar producto:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensaje: 'El SKU o slug ya está registrado'
            });
        }

        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                mensaje: 'La categoría o marca indicada no existe'
            });
        }

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el producto'
        });
    }
};

// Cambiar estado de un producto
const updateProductStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        // Validar estado permitido
        const estadosPermitidos = [
            'ACTIVE',
            'INACTIVE',
            'OUT_OF_STOCK'
        ];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado debe ser ACTIVE, INACTIVE u OUT_OF_STOCK'
            });
        }

        // Comprobar si existe el producto
        const producto = await productsService.getProductById(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }

        // Actualizar estado
        await productsService.updateProductStatus(id, estado);

        return res.status(200).json({
            mensaje: 'Estado del producto actualizado correctamente',
            estado
        });

    } catch (error) {
        console.error('Error al actualizar estado:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar el estado del producto'
        });
    }
};

// Obtener imágenes de un producto
const getProductImages = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        // Comprobar si existe el producto
        const producto = await productsService.getProductById(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }

        // Obtener imágenes
        const imagenes = await productsService.getProductImages(id);

        return res.status(200).json({
            mensaje: 'Imágenes obtenidas correctamente',
            total: imagenes.length,
            imagenes
        });

    } catch (error) {
        console.error('Error al obtener imágenes:', error);

        return res.status(500).json({
            mensaje: 'Error interno al obtener las imágenes'
        });
    }
};

// Agregar una imagen a un producto
const addProductImage = async (req, res) => {
    try {
        const { id } = req.params;
        const { url_imagen, principal } = req.body;

        // Validar ID
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            return res.status(400).json({
                mensaje: 'El ID del producto no es válido'
            });
        }

        // Validar URL
        if (!url_imagen || typeof url_imagen !== 'string' || !url_imagen.trim()) {
            return res.status(400).json({
                mensaje: 'La URL de la imagen es obligatoria'
            });
        }

        // Comprobar si existe el producto
        const producto = await productsService.getProductById(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }

        // Agregar imagen
        const id_imagen = await productsService.addProductImage(
            id,
            url_imagen.trim(),
            principal === true
        );

        return res.status(201).json({
            mensaje: 'Imagen agregada correctamente',
            id_imagen
        });

    } catch (error) {
        console.error('Error al agregar imagen:', error);

        return res.status(500).json({
            mensaje: 'Error interno al agregar la imagen'
        });
    }
};

// Establecer imagen principal de un producto
const setMainProductImage = async (req, res) => {
    try {
        const { id, id_imagen } = req.params;

        // Validar IDs
        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0 ||
            !Number.isInteger(Number(id_imagen)) ||
            Number(id_imagen) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Los IDs proporcionados no son válidos'
            });
        }

        // Comprobar si existe el producto
        const producto = await productsService.getProductById(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }

        // Cambiar imagen principal
        const actualizado = await productsService.setMainProductImage(
            id,
            id_imagen
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: 'La imagen no existe o no pertenece a este producto'
            });
        }

        return res.status(200).json({
            mensaje: 'Imagen principal actualizada correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar imagen principal:', error);

        return res.status(500).json({
            mensaje: 'Error interno al actualizar la imagen principal'
        });
    }
};

// Eliminar una imagen de un producto
const deleteProductImage = async (req, res) => {
    try {
        const { id, id_imagen } = req.params;

        // Validar IDs
        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0 ||
            !Number.isInteger(Number(id_imagen)) ||
            Number(id_imagen) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Los IDs proporcionados no son válidos'
            });
        }

        // Comprobar si existe el producto
        const producto = await productsService.getProductById(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }

        // Eliminar imagen
        const eliminado = await productsService.deleteProductImage(
            id,
            id_imagen
        );

        if (!eliminado) {
            return res.status(404).json({
                mensaje: 'La imagen no existe o no pertenece a este producto'
            });
        }

        return res.status(200).json({
            mensaje: 'Imagen eliminada correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar imagen:', error);

        return res.status(500).json({
            mensaje: 'Error interno al eliminar la imagen'
        });
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    updateProductStatus,
    getProductImages,
    addProductImage,
    setMainProductImage,
    deleteProductImage
};