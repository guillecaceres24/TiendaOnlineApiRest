<?php
require_once 'utilidades/auth.php';

// Configuración de cabeceras
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 1. Verificar la autenticación del token
requireAuth(); 



if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Si el cliente hace una petición GET, se simula una respuesta exitosa.
    http_response_code(200);
    echo json_encode([
        'success' => true, 
        'message' => 'Token válido. Lista de productos vistos cargada desde el cliente (LocalStorage).'
    ]);
} else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Si el cliente hace una petición POST para guardar la lista (simulación de persistencia en DB)
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    
    // Aquí se procesaría y se guardaría la lista en una base de datos real.
    
    http_response_code(200);
    echo json_encode([
        'success' => true, 
        'message' => 'Token válido. Lista de productos vistos recibida y procesada correctamente.',
        // 'data_received' => $data // Opcional: para debug
    ]);
} else {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['success' => false, 'message' => 'Método no permitido.']);
}

?>