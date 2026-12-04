<?php
// Devuelve los servicios desde MySQL (JSON)
require 'conexion.php';
$res = $conexion->query('SELECT id_servicio, nombre, precio, descripcion, incluye, duracion, imagen FROM servicios ORDER BY id_servicio');
$out = [];
while ($f = $res->fetch_assoc()) {
    $f['id_servicio'] = (int)$f['id_servicio'];
    $f['precio'] = (float)$f['precio'];
    $f['duracion'] = (int)$f['duracion'];
    $f['incluye'] = explode('|', $f['incluye']);
    $out[] = $f;
}
responder(['ok' => true, 'servicios' => $out]);
