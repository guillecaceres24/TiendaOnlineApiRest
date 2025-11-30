<?php

require_once 'db_utils.php'; 

/**
 * Valida el token de autenticación enviado por el cliente.
 * @return bool True si el token es válido, false en caso contrario.
 */
function validateToken() {
    // 1. Obtener la cabecera 'Authorization'
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? null;
    
    if (!$authHeader) {
        return false;
    }

    // 2. Esperar el formato 'Bearer <token>'
    if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        $token = $matches[1];
        
        // 3. Comparar con el token fijo definido en db_utils.php
        return $token === SECRET_TOKEN; 
    }

    return false;
}

/**
 * Detiene la ejecución y devuelve un error de autenticación 401.
 */
function requireAuth() {
    if (!validateToken()) {
        http_response_code(401); // Unauthorized
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Acceso denegado. Token inválido o faltante.']);
        exit();
    }
}

?>