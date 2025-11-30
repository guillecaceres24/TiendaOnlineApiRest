

// Claves de LocalStorage
const STORAGE_KEYS = {
    TOKEN: 'auth_token',
    STORE_DATA: 'store_data',
    CART_DATA: 'cart_data',
    RECENTLY_VIEWED: 'recently_viewed'
};

/**
 * Verifica si el usuario está autenticado y si los datos de la tienda están cargados.
 * Si no lo están, redirige a login.html.
 * @returns {boolean} true si está autenticado y datos cargados.
 */
function checkAuthentication() {
    // 1. Verificar el token de autenticación
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    // 2. Verificar los datos de la tienda
    const storeData = localStorage.getItem(STORAGE_KEYS.STORE_DATA);

    if (!token || !storeData) {
        // Si falta el token o los datos, el usuario no está autenticado o la sesión expiró.
        console.warn("Autenticación fallida o datos faltantes. Redirigiendo a login.");
        // Llamamos a la función global de logout para limpiar cualquier residuo.
        window.logout(); 
        return false;
    }
    return true;
}

/**
 * Obtiene y parsea los datos completos de la tienda desde LocalStorage.
 * @returns {object|null} Objeto con categorias y productos, o null si falla.
 */
function getStoreData() {
    try {
        const storeData = localStorage.getItem(STORAGE_KEYS.STORE_DATA);
        if (storeData) {
            return JSON.parse(storeData);
        }
    } catch (e) {
        console.error("Error al parsear store_data desde LocalStorage:", e);
    }
    return null;
}

/**
 * Obtiene el carrito de compras desde LocalStorage. Si no existe, devuelve un array vacío.
 * @returns {Array<object>} Lista de productos en el carrito.
 */
function getCart() {
    try {
        const cartData = localStorage.getItem(STORAGE_KEYS.CART_DATA);
        return cartData ? JSON.parse(cartData) : [];
    } catch (e) {
        console.error("Error al obtener el carrito de LocalStorage:", e);
        return [];
    }
}

/**
 * Guarda el carrito de compras en LocalStorage.
 * @param {Array<object>} cart El array de productos del carrito.
 */
function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.CART_DATA, JSON.stringify(cart));
}

/**
 * Añade un producto al carrito en LocalStorage.
 * @param {number} productId ID del producto a añadir.
 */
function addToCart(productId) {
    const storeData = getStoreData();
    const cart = getCart();

    // 1. Buscar el producto en los datos de la tienda (en LocalStorage)
    const productToAdd = storeData.productos.find(p => p.id === productId);

    if (!productToAdd) {
        console.error(`Producto con ID ${productId} no encontrado.`);
        alert("Error: Producto no disponible.");
        return;
    }

    // 2. Verificar si el producto ya está en el carrito
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        // Si existe, solo incrementamos la cantidad
        existingItem.quantity += 1;
    } else {
        // Si no existe, lo añadimos con cantidad 1. 
        // ¡IMPORTANTE! Copiamos los datos del producto al carrito, incluyendo el precio original
        // para la posterior validación del servidor.
        cart.push({
            id: productToAdd.id,
            nombre: productToAdd.nombre,
            precio: productToAdd.precio,
            imagen: productToAdd.imagen,
            quantity: 1
        });
    }

    // 3. Guardar el carrito actualizado en LocalStorage
    saveCart(cart);
    
    // Notificación simple al usuario
    alert(`"${productToAdd.nombre}" añadido al carrito.`);
    
}



/**
 * Procesa la compra enviando los datos del carrito al servidor para validación.
 * @returns {object} Respuesta del servidor.
 */
// js/store.js

async function checkout() {
    const cart = getCart();

    if (cart.length === 0) {
        return { success: false, message: 'El carrito está vacío.' };
    }

    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (!token) {
        window.logout();
        return { success: false, message: 'Sesión no autenticada.' };
    }

    try {
        // ... [Petición fetch al servidor] ...
        const response = await fetch('api/carrito.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ cart: cart })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // 1. Si la validación es exitosa, vaciar el carrito
            localStorage.removeItem(STORAGE_KEYS.CART_DATA);
            
            // 2. INSERCIÓN DEL MENSAJE DE CONFIRMACIÓN
            // Usamos el mensaje del servidor (si existe) o un mensaje genérico.
            alert(data.message || '¡Pedido completado con éxito! Gracias por tu compra.');
        } else {
            // Manejar la respuesta del servidor en caso de error o manipulación de precios
            alert(`Error al procesar el pedido: ${data.message || 'Error desconocido.'}`);
        }

        return data; 
        
    } catch (error) {
        console.error('Error en la petición de checkout:', error);
        alert('Ocurrió un error de red o comunicación con el servidor.');
        return { success: false, message: 'Error de red o comunicación con el servidor.' };
    }
}