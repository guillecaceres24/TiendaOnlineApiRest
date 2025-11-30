<?php
require_once 'utilidades/db_utils.php';
require_once 'utilidades/auth.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 1. Verificar la autenticación del token antes de procesar
requireAuth(); // Detendrá la ejecución si el token no es válido

// 2. Obtener los datos del carrito enviados por el cliente
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!isset($data['cart']) || !is_array($data['cart'])) {
    http_response_code(400); 
    echo json_encode(['success' => false, 'message' => 'Datos del carrito no válidos.']);
    exit();
}

$client_cart = $data['cart'];

// 3. Cargar los precios originales de la tienda desde el JSON del servidor
$tienda_data = loadJsonData('tienda.json');

if ($tienda_data === null || !isset($tienda_data['productos'])) {
    http_response_code(500); 
    echo json_encode(['success' => false, 'message' => 'Error interno: No se pudo obtener la lista de productos originales.']);
    exit();
}

$server_products = [];
// Crear un mapa rápido de ID -> Producto para una búsqueda eficiente
foreach ($tienda_data['productos'] as $p) {
    $server_products[$p['id']] = $p;
}

// 4. Validar Precios: Recorrer el carrito del cliente y verificar cada producto
$manipulation_detected = false;
$error_product_name = '';

foreach ($client_cart as $item) {
    // Asegurarse de que el producto exista y tenga las propiedades necesarias
    if (!isset($item['id']) || !isset($item['precio']) || !isset($server_products[$item['id']])) {
        $manipulation_detected = true;
        $error_product_name = 'producto desconocido';
        break;
    }

    $product_id = $item['id'];
    $client_price = (float) $item['precio'];
    $server_price = (float) $server_products[$product_id]['precio'];
ñl
    // Usamos round() debido a posibles problemas de precisión con float
    if (round($client_price, 2) !== round($server_price, 2)) {
        $manipulation_detected = true;
        $error_product_name = $server_products[$product_id]['nombre'];
        break;
    }
}

// 5. Devolver la respuesta al cliente
if ($manipulation_detected) {
    http_response_code(403);
    echo json_encode([
        'success' => false, 
        'message' => "Manipulación de precios detectada. El precio de '{$error_product_name}' no coincide con el original."
    ]);
} else {
    http_response_code(200);
    echo json_encode([
        'success' => true, 
        'message' => 'Validación de precios exitosa. Pedido procesado.'
    ]);
}

?>