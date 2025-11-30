
document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticación al inicio de cada página protegida
    if (!checkAuthentication()) {
        // checkAuthentication ya llama a window.logout() y redirige si falla
        return; 
    }

    // Inicializar la carga de datos del Dashboard
    loadDashboardData();
    updateCartCount();
});


function loadDashboardData() {
    const store = getStoreData();
    if (!store) {
        document.getElementById('dashboard-message').textContent = 'Error: No se pudo cargar la información de la tienda. Intente iniciar sesión de nuevo.';
        document.getElementById('dashboard-message').style.display = 'block';
        return;
    }

    renderCategories(store.categorias);
    renderFeaturedProducts(store.productos);
}


//Muestra el contador de productos en el carrito.
function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

/**
 * Genera la estructura HTML para mostrar las categorías.
 * @param {Array} categories El listado de categorías.
 */
function renderCategories(categories) {
    const container = document.getElementById('categories-container');
    if (!container) return;

    // Generar las "pills" de categorías
    const html = categories.map(cat => `
        <a href="categories.html?id=${cat.id_categoria}" class="category-pill">${cat.nombre}</a>
    `).join('');

    container.innerHTML = html;
}

/**
 * Genera la estructura HTML para mostrar los productos destacados.
 * @param {Array} products El listado completo de productos.
 */
function renderFeaturedProducts(products) {
    const container = document.getElementById('featured-products-container');
    if (!container) return;

    // 1. Filtrar solo los productos destacados
    const featured = products.filter(p => p.destacado);

    // 2. Generar las tarjetas de producto
    const html = featured.map(p => `
        <div class="product-card">
            <img src="${p.imagen}" alt="${p.nombre}" loading="lazy">
            <div class="product-info">
                <h3><a href="product.html?id=${p.id}" style="text-decoration:none; color:inherit;">${p.nombre}</a></h3>
                <p>${p.precio.toFixed(2)} €</p>
                <button 
                    class="btn btn-primary" 
                    onclick="addToCart(${p.id}); updateCartCount();">
                    Añadir al Carrito
                </button>
            </div>
        </div>
    `).join('');

    container.innerHTML = html;

    if (featured.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1 / -1; padding: 2rem;">No hay productos destacados disponibles en este momento.</p>';
    }
}


function loadCategoriesPage() {
    const store = getStoreData();
    if (!store) return; 
    const urlParams = new URLSearchParams(window.location.search);
    const categoryId = urlParams.get('id');

    const allCategoriesList = document.getElementById('all-categories-list');
    const productsByCategoryContainer = document.getElementById('products-by-category-container');

    if (categoryId) {
        // Modo: Mostrar productos de una categoría específica
        allCategoriesList.style.display = 'none';
        productsByCategoryContainer.style.display = 'block';
        
        const category = store.categorias.find(c => c.id_categoria == categoryId);
        const products = store.productos.filter(p => p.id_categoria == categoryId);
        
        if (category) {
            document.getElementById('category-name-title').textContent = category.nombre;
        } else {
            document.getElementById('category-name-title').textContent = 'Categoría Desconocida';
        }
        
        renderCategoryProducts(products);

    } else {
        // Modo: Mostrar todas las categorías
        allCategoriesList.style.display = 'block';
        productsByCategoryContainer.style.display = 'none';
        renderAllCategoriesGrid(store.categorias);
    }
}

/**
 * Genera la estructura HTML para mostrar todas las categorías en una cuadrícula.
 * @param {Array} categories El listado de categorías.
 */
function renderAllCategoriesGrid(categories) {
    const container = document.getElementById('categories-grid');
    if (!container) return;

    const html = categories.map(cat => `
        <a href="categories.html?id=${cat.id_categoria}" class="product-card-small" style="text-decoration:none;">
            <div class="product-info-detail" style="padding: 2rem;">
                <h3 style="color: var(--verde-principal);">${cat.nombre}</h3>
                <p style="font-size: 0.9rem; color: #666; margin-bottom: 0;">${cat.descripcion}</p>
                <span class="btn btn-primary" style="margin-top: 1rem; padding: 8px 15px;">Ver Productos</span>
            </div>
        </a>
    `).join('');

    container.innerHTML = html;
}


/**
 * Genera la estructura HTML para mostrar los productos de una categoría en la cuadrícula.
 * (Reutiliza la lógica de renderFeaturedProducts pero sin el filtro de destacado)
 * @param {Array} products El listado de productos filtrados.
 */
function renderCategoryProducts(products) {
    const container = document.getElementById('category-products-grid');
    if (!container) return;

    const html = products.map(p => `
        <div class="product-card-small">
            <img src="${p.imagen}" alt="${p.nombre}" loading="lazy">
            <div class="product-info">
                <h3><a href="product.html?id=${p.id}" style="text-decoration:none; color:inherit;">${p.nombre}</a></h3>
                <p>${p.precio.toFixed(2)} €</p>
                <button 
                    class="btn btn-primary" 
                    onclick="addToCart(${p.id}); updateCartCount();">
                    Añadir al Carrito
                </button>
            </div>
        </div>
    `).join('');

    container.innerHTML = html;

    if (products.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1 / -1; padding: 2rem;">No hay productos en esta categoría.</p>';
    }
}


function loadProductPage() {
    const store = getStoreData();
    if (!store) return; 

    // Obtener el ID del producto de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    const loadingMessage = document.getElementById('loading-message');
    const container = document.getElementById('product-detail-container');

    if (!productId) {
        container.innerHTML = '<p style="color: #c62828;">Error: No se ha especificado un ID de producto.</p>';
        return;
    }

    // Buscar el producto por ID en los datos de LocalStorage
    const product = store.productos.find(p => p.id == productId);

    if (loadingMessage) loadingMessage.style.display = 'none';

    if (product) {
        renderProductDetail(product);
        recordRecentlyViewed(product.id); // Almacenar producto visto
    } else {
        container.innerHTML = `<p style="color: #c62828;">El producto con ID ${productId} no fue encontrado en la tienda.</p>`;
    }
}

/**
 * Genera el HTML para la ficha detallada del producto.
 * @param {object} product El objeto producto a renderizar.
 */
function renderProductDetail(product) {
    const container = document.getElementById('product-detail-container');
    document.getElementById('product-page-title').textContent = product.nombre;
    
    container.innerHTML = `
        <div class="product-detail-layout">
            <div class="product-image-container">
                <img src="${product.imagen}" alt="${product.nombre}">
            </div>
            <div class="product-info-detail">
                <h1>${product.nombre}</h1>
                <p class="price">${product.precio.toFixed(2)} €</p>
                <p>${product.descripcion}</p>
                <button 
                    class="btn btn-primary btn-add-to-cart" 
                    onclick="addToCart(${product.id}); updateCartCount();">
                    🛒 Añadir al Carrito
                </button>
            </div>
        </div>
    `;
}


/**
 * Almacena el ID del producto visto recientemente en LocalStorage.
 * Mantiene un límite de 5 productos.
 * @param {number} productId ID del producto visto.
 */
function recordRecentlyViewed(productId) {
    let viewed = getRecentlyViewed();
    
    // Eliminar el producto si ya existe para moverlo al principio
    viewed = viewed.filter(id => id !== productId); 
    
    // Añadir el nuevo ID al principio
    viewed.unshift(productId); 
    
    // Mantener un máximo de 5 productos (o el límite que se desee)
    viewed = viewed.slice(0, 5); 
    
    localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(viewed));
}

/**
 * Obtiene la lista de IDs de productos vistos recientemente.
 * @returns {Array<number>} Lista de IDs.
 */
function getRecentlyViewed() {
    try {
        const viewed = localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED);
        return viewed ? JSON.parse(viewed) : [];
    } catch (e) {
        console.error("Error al obtener productos vistos:", e);
        return [];
    }
}


document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuthentication()) {
        return; 
    }


    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'dashboard.html') {
        loadDashboardData();
    } else if (currentPage === 'categories.html') {
        loadCategoriesPage();
    } else if (currentPage === 'product.html') {
        loadProductPage();
    }
    
    updateCartCount();
});

function loadCartPage() {
    const cart = getCart();
    renderCart(cart);
    renderRecentlyViewedProducts();
    
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
}

/**
 * Muestra el carrito y el resumen.
 * @param {Array} cart Lista de productos en el carrito.
 */
function renderCart(cart) {
    const listContainer = document.getElementById('cart-products-list');
    const summaryContainer = document.getElementById('cart-summary');
    const messageDiv = document.getElementById('cart-message');
    
    listContainer.innerHTML = '';
    
    if (cart.length === 0) {
        listContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">¡Tu carrito está vacío! Añade algo genial.</p>';
        summaryContainer.style.display = 'none';
        messageDiv.style.display = 'none';
        return;
    }

    summaryContainer.style.display = 'block';

    let subtotal = 0;
    
    // Renderizar lista de productos
    const cartHtml = cart.map(item => {
        const itemTotal = item.precio * item.quantity;
        subtotal += itemTotal;
        return `
            <div class="cart-item">
                <div style="width: 50px;"><a href="product.html?id=${item.id}">
                    <img src="${item.imagen}" alt="${item.nombre}" style="width:100%; height: auto; border-radius: 4px;">
                </a></div>
                <div class="item-details">
                    <h4>${item.nombre}</h4>
                    <p>${item.precio.toFixed(2)} € c/u</p>
                </div>
                <div class="item-quantity">
                    x ${item.quantity}
                </div>
                <div class="item-total">
                    ${itemTotal.toFixed(2)} €
                </div>
            </div>
        `;
    }).join('');

    listContainer.innerHTML = cartHtml;

    const IVA_RATE = 0.21;
    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;
    
    document.getElementById('summary-details').innerHTML = `
        <div class="summary-line"><span>Subtotal:</span><span>${subtotal.toFixed(2)} €</span></div>
        <div class="summary-line"><span>IVA (${IVA_RATE * 100}%):</span><span>${iva.toFixed(2)} €</span></div>
    `;
    document.getElementById('summary-grand-total').textContent = `${total.toFixed(2)} €`;
}


async function handleCheckout() {
    const checkoutBtn = document.getElementById('checkout-btn');
    const messageDiv = document.getElementById('cart-message');

    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Procesando Compra...';
    messageDiv.style.display = 'none';

    const result = await checkout();

    checkoutBtn.disabled = false;
    checkoutBtn.textContent = 'Confirmar Compra';
    
    if (result.success) {
        messageDiv.className = 'message success';
        messageDiv.textContent = '¡Compra realizada con éxito! El carrito se ha vaciado.';
        messageDiv.style.display = 'block';
        
        renderCart([]);
        updateCartCount();
    } else {
        messageDiv.className = 'message error';
        messageDiv.textContent = `Error en el pedido: ${result.message}`;
        messageDiv.style.display = 'block';
    }
}

function renderRecentlyViewedProducts() {
    const container = document.getElementById('recently-viewed-container');
    const viewedIds = getRecentlyViewed();
    const store = getStoreData();

    if (!container || !store || viewedIds.length === 0) {
        if (container) container.innerHTML = '<p style="text-align: center; color: #666;">No hay productos vistos recientemente.</p>';
        return;
    }

    const viewedProducts = viewedIds
        .map(id => store.productos.find(p => p.id === id))
        .filter(p => p !== undefined);

    const html = viewedProducts.map(p => `
        <div class="product-card">
            <img src="${p.imagen}" alt="${p.nombre}" loading="lazy">
            <div class="product-info">
                <h3><a href="product.html?id=${p.id}" style="text-decoration:none; color:inherit;">${p.nombre}</a></h3>
                <p>${p.precio.toFixed(2)} €</p>
                <button 
                    class="btn btn-primary" 
                    onclick="addToCart(${p.id}); updateCartCount();">
                    Añadir al Carrito
                </button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuthentication()) {
        return; 
    }

    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'dashboard.html') {
        loadDashboardData();
    } else if (currentPage === 'categories.html') {
        loadCategoriesPage();
    } else if (currentPage === 'product.html') {
        loadProductPage();
    } else if (currentPage === 'cart.html') {
        loadCartPage(); // Carga la lógica del carrito
    }
    
    updateCartCount();
});