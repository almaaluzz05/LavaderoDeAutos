<?php
// ?fecha=YYYY-MM-DD -> horarios con disponibilidad | ?mes=YYYY-MM -> días completos
require 'conexion.php';
if (isset($_GET['mes'])) {
    if (!preg_match('/^\d{4}-\d{2}$/', $_GET['mes'])) responder(['ok'=>false,'error'=>'Mes inválido'], 400);
    $desde = $_GET['mes'] . '-01';
    $stmt = $conexion->prepare("SELECT fecha, COUNT(*) c FROM reservas WHERE estado<>'cancelada' AND fecha BETWEEN ? AND LAST_DAY(?) GROUP BY fecha");
    $stmt->bind_param('ss', $desde, $desde);
    $stmt->execute();
    $llenos = [];
    foreach ($stmt->get_result() as $f) if ((int)$f['c'] >= count(HORARIOS)) $llenos[] = $f['fecha'];
    responder(['ok' => true, 'completos' => $llenos]);
}
$fecha = $_GET['fecha'] ?? '';
$d = DateTime::createFromFormat('Y-m-d', $fecha);
if (!$d || $d->format('Y-m-d') !== $fecha) responder(['ok'=>false,'error'=>'Fecha inválida'], 400);
if ($fecha < date('Y-m-d')) responder(['ok'=>false,'error'=>'No se pueden elegir días anteriores'], 400);
$stmt = $conexion->prepare("SELECT TIME_FORMAT(horario,'%H:%i') h FROM reservas WHERE fecha=? AND estado<>'cancelada'");
$stmt->bind_param('s', $fecha);
$stmt->execute();
$ocupados = array_column($stmt->get_result()->fetch_all(MYSQLI_ASSOC), 'h');
$ahora = date('H:i');
$lista = [];
foreach (HORARIOS as $h) {
    $pasado = ($fecha === date('Y-m-d') && $h <= $ahora);
    $lista[] = ['hora' => $h, 'disponible' => !in_array($h, $ocupados) && !$pasado];
}
responder(['ok' => true, 'fecha' => $fecha, 'horarios' => $lista]);
