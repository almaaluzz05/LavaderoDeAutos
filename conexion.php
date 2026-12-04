<?php
// Conexión MySQLi (XAMPP por defecto: root sin contraseña)
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
header_remove('X-Powered-By');
try {
    $conexion = new mysqli('localhost', 'phpmyadmin', 'RedesInformaticas', 'lavaderodeautos');
    $conexion->set_charset('utf8mb4');
} catch (Throwable $e) { 
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'No se pudo conectar con la base de datos.']);
    exit;
}
// Horarios de atención
const HORARIOS = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];
function responder($datos, $codigo = 200) {
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}
