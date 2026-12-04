<?php
// Valida y guarda cliente, vehículo, reserva y detalle en UNA transacción
require 'conexion.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(['ok'=>false,'error'=>'Método no permitido'], 405);
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) responder(['ok'=>false,'error'=>'Datos inválidos'], 400);

$c = $in['cliente'] ?? []; $v = $in['vehiculo'] ?? [];
$nombre = trim($c['nombre'] ?? ''); $tel = trim($c['telefono'] ?? ''); $email = trim($c['email'] ?? '');
$patente = strtoupper(preg_replace('/\s+/', '', $v['patente'] ?? ''));
$tipo = $v['tipo'] ?? ''; $marca = $v['marca'] ?? ''; $modelo = trim($v['modelo'] ?? ''); $tamano = $v['tamano'] ?? '';
$fecha = $in['fecha'] ?? ''; $hora = $in['horario'] ?? '';
$ids = array_values(array_unique(array_map('intval', $in['servicios'] ?? [])));

$err = [];
if (mb_strlen($nombre) < 3) $err[] = 'Ingresá nombre y apellido.';
if (!preg_match('/^[0-9+\-\s()]{7,20}$/', $tel)) $err[] = 'Ingresá un teléfono válido.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $err[] = 'Ingresá un correo válido.';
if (!preg_match('/^([A-Z]{3}\d{3}|[A-Z]{2}\d{3}[A-Z]{2})$/', $patente)) $err[] = 'La patente debe ser como ABC123 o AB123CD.';
if (!in_array($tipo, ['Auto','SUV','Camioneta','Utilitario'])) $err[] = 'Elegí el tipo de vehículo.';
if (!in_array($marca, ['Toyota','Volkswagen','Chevrolet','Ford','Renault','Peugeot','Citroën','Fiat','Honda','Otra'])) $err[] = 'Elegí la marca.';
if (mb_strlen($modelo) < 2) $err[] = 'Ingresá el modelo.';
if (!in_array($tamano, ['Pequeño','Mediano','Grande'])) $err[] = 'Elegí el tamaño.';
$d = DateTime::createFromFormat('Y-m-d', $fecha);
if (!$d || $d->format('Y-m-d') !== $fecha || $fecha < date('Y-m-d')) $err[] = 'Elegí una fecha válida.';
if (!in_array($hora, HORARIOS)) $err[] = 'Elegí un horario.';
elseif ($fecha === date('Y-m-d') && $hora <= date('H:i')) $err[] = 'Ese horario ya pasó.';
if (!$ids) $err[] = 'Agregá al menos un servicio.';
if ($err) responder(['ok'=>false,'error'=>implode(' ', $err)], 422);

try {
    $conexion->begin_transaction();
    // Precios reales desde la base (no se confía en el navegador)
    $marcas = implode(',', array_fill(0, count($ids), '?'));
    $st = $conexion->prepare("SELECT id_servicio, precio FROM servicios WHERE id_servicio IN ($marcas)");
    $st->bind_param(str_repeat('i', count($ids)), ...$ids);
    $st->execute();
    $precios = [];
    foreach ($st->get_result() as $f) $precios[(int)$f['id_servicio']] = (float)$f['precio'];
    if (count($precios) !== count($ids)) throw new RuntimeException('Algún servicio ya no existe.');
    $total = array_sum($precios);

    // Verificar disponibilidad (bloqueando la fila) antes de insertar
    $st = $conexion->prepare("SELECT id_reserva FROM reservas WHERE fecha=? AND horario=? AND estado<>'cancelada' FOR UPDATE");
    $st->bind_param('ss', $fecha, $hora);
    $st->execute();
    if ($st->get_result()->num_rows) throw new RuntimeException('Ese turno acaba de ser reservado. Elegí otro horario.');

    // Cliente (se reutiliza si el email ya existe)
    $st = $conexion->prepare('INSERT INTO clientes (nombre, telefono, email) VALUES (?,?,?) ON DUPLICATE KEY UPDATE nombre=VALUES(nombre), telefono=VALUES(telefono), id_cliente=LAST_INSERT_ID(id_cliente)');
    $st->bind_param('sss', $nombre, $tel, $email);
    $st->execute();
    $idCli = $conexion->insert_id;

    // Vehículo (se actualiza si la patente ya está registrada para ese cliente)
    $st = $conexion->prepare('INSERT INTO vehiculos (id_cliente, patente, tipo_vehiculo, marca, modelo, tamano) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE tipo_vehiculo=VALUES(tipo_vehiculo), marca=VALUES(marca), modelo=VALUES(modelo), tamano=VALUES(tamano), id_vehiculo=LAST_INSERT_ID(id_vehiculo)');
    $st->bind_param('isssss', $idCli, $patente, $tipo, $marca, $modelo, $tamano);
    $st->execute();
    $idVeh = $conexion->insert_id;

    // Reserva (el índice UNIQUE fecha+horario es la última barrera)
    $st = $conexion->prepare("INSERT INTO reservas (id_cliente, id_vehiculo, fecha, horario, total) VALUES (?,?,?,?,?)");
    $st->bind_param('iissd', $idCli, $idVeh, $fecha, $hora, $total);
    $st->execute();
    $idRes = $conexion->insert_id;

    // Detalle
    $st = $conexion->prepare('INSERT INTO detalle_reserva (id_reserva, id_servicio, precio_unitario) VALUES (?,?,?)');
    foreach ($precios as $idS => $p) { $st->bind_param('iid', $idRes, $idS, $p); $st->execute(); }

    $conexion->commit();
    responder(['ok' => true, 'id_reserva' => $idRes]);
} catch (mysqli_sql_exception $e) {
    $conexion->rollback();
    error_log('RESERVA ERROR: ' . $e->getMessage());
    $msg = ($e->getCode() === 1062) ? 'Ese turno ya fue reservado. Elegí otro horario.' : 'DEBUG: ' . $e->getMessage();
    responder(['ok'=>false,'error'=>$msg], 409);

} catch (Throwable $e) {
    $conexion->rollback();
    responder(['ok'=>false,'error'=>$e->getMessage()], 409);
}
