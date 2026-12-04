<?php
// ?id=N -> resumen completo de una reserva
require 'conexion.php';
$id = (int)($_GET['id'] ?? 0);
$st = $conexion->prepare("SELECT r.id_reserva, r.fecha, TIME_FORMAT(r.horario,'%H:%i') horario, r.total, r.estado, c.nombre, c.telefono, c.email, v.patente, v.tipo_vehiculo, v.marca, v.modelo, v.tamano FROM reservas r JOIN clientes c USING(id_cliente) JOIN vehiculos v USING(id_vehiculo) WHERE r.id_reserva=?");
$st->bind_param('i', $id);
$st->execute();
$r = $st->get_result()->fetch_assoc();
if (!$r) responder(['ok'=>false,'error'=>'Reserva no encontrada'], 404);
$st = $conexion->prepare('SELECT s.nombre, d.precio_unitario precio FROM detalle_reserva d JOIN servicios s USING(id_servicio) WHERE d.id_reserva=?');
$st->bind_param('i', $id);
$st->execute();
$r['servicios'] = $st->get_result()->fetch_all(MYSQLI_ASSOC);
responder(['ok' => true, 'reserva' => $r]);
