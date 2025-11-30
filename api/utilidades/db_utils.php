<?php
/**
 * Función para cargar los datos de un archivo JSON.
 * @param string $filename Nombre del archivo (ej: 'usuarios.json')
 * @return array|null El contenido del JSON como un array asociativo, o null si hay error.
 */
function loadJsonData($filename) {
    // La ruta debe ser relativa a donde se ejecuta el script (login.php)
    $path = __DIR__ . '/../../data/' . $filename; 
    
    if (!file_exists($path)) {
        error_log("Archivo de datos no encontrado: " . $path);
        return null;
    }
    
    $json = file_get_contents($path);
    if ($json === false) {
        error_log("Error al leer el archivo: " . $path);
        return null;
    }
    
    $data = json_decode($json, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        error_log("Error al decodificar JSON de: " . $path . " Error: " . json_last_error_msg());
        return null;
    }
    
    return $data;
}

// Token fijo para simulación de autenticación
define('SECRET_TOKEN', 'dwec_token_secreto_2025'); 

?>