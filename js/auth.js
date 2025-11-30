window.logout = function() {
    console.log("Cerrando sesión y limpiando LocalStorage...");

    localStorage.removeItem('auth_token');
    localStorage.removeItem('store_data');
    localStorage.removeItem('cart_data');
    localStorage.removeItem('recently_viewed');
    
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const messageDiv = document.getElementById('message');

    // Función de utilidad para mostrar mensajes
    const displayMessage = (msg, type = 'error') => {
        messageDiv.textContent = msg;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';
    };

    // Solo si estamos en la página de login, activamos el listener del formulario
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Previene el envío tradicional

            messageDiv.style.display = 'none';
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            // 1. Envío de credenciales a la API (api/login.php)
            try {
                const response = await fetch('api/login.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    // 2. Almacenar Token y Datos de la Tienda en LocalStorage si el login es exitoso
                    localStorage.setItem('auth_token', data.token); 
                    localStorage.setItem('store_data', JSON.stringify(data.store_data));
                    
                    displayMessage('¡Login exitoso! Redirigiendo...', 'success');
                    
                    // 3. Redirigir al Dashboard después de un breve retraso
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1000);

                } else {
                    // Manejar errores (credenciales inválidas o error de servidor)
                    const errorMessage = data.message || 'Error al conectar con el servidor.';
                    displayMessage(`Error: ${errorMessage}`);
                }

            } catch (error) {
                console.error('Error en la petición de login:', error);
                displayMessage('Ocurrió un error de red. Intenta de nuevo.');
            }
        });
    }
});