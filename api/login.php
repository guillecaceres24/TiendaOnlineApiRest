<?php
// Incluimos las utilidades para cargar datos y el token
require_once 'utilidades/db_utils.php';

// Configuración de la cabecera para la respuesta JSON
header('Content-Type: application/json');
// Permitir peticiones desde cualquier origen (CORS) - Necesario para pruebas locales
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Manejar preflight request de CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 1. Obtener los datos del cuerpo de la petición (JSON)
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!isset($data['username']) || !isset($data['password'])) {
    http_response_code(400); // Bad Request
    echo json_encode(['success' => false, 'message' => 'Faltan credenciales de usuario.']);
    exit();
}

$username = $data['username'];
$password = $data['password'];

// 2. Cargar los datos de usuarios y tienda
$usuarios = loadJsonData('usuarios.json');
$tienda_data = loadJsonData('tienda.json');

if ($usuarios === null || $tienda_data === null) {
    http_response_code(500); // Internal Server Error
    echo json_encode(['success' => false, 'message' => 'Error interno del servidor al cargar datos.']);
    exit();
}

// 3. Verificar las credenciales
$authenticated = false;
foreach ($usuarios as $user) {
    if ($user['usuario'] === $username && $user['contrasena'] === $password) {
        $authenticated = true;
        break;
    }
}

// 4. Responder al cliente
if ($authenticated) {
    // Si el login es exitoso, devolver el token y la info de la tienda.
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Autenticación exitosa.',
        // Usamos el token fijo (SECRET_TOKEN) como "token de autenticación"
        'token' => SECRET_TOKEN, 
        // Información de la tienda completa para LocalStorage
        'store_data' => $tienda_data 
    ]);
} else {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Credenciales inválidas.']);
}

?>