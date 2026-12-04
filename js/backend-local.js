/* ALMA Detailing - versión sin servidor.
   Reemplaza a los archivos PHP/MySQL cuando se abre index.html directamente (doble clic).
   Los servicios están acá y las reservas se guardan en el navegador (localStorage). */
const SERVICIOS_LOCAL = [
 {
  "id_servicio": 1,
  "nombre": "Lavado exterior",
  "precio": 8000,
  "descripcion": "Lavado a mano de la carrocería con shampoo neutro y secado sin marcas.",
  "incluye": [
   "Prelavado con espuma",
   "Lavado a mano",
   "Limpieza de llantas",
   "Secado con microfibra",
   "Brillo de cubiertas"
  ],
  "duracion": 45,
  "imagen": "img/limpieza-exterior.jpeg"
 },
 {
  "id_servicio": 2,
  "nombre": "Limpieza interior",
  "precio": 9000,
  "descripcion": "Aspirado y limpieza completa de la cabina para un interior fresco y prolijo.",
  "incluye": [
   "Aspirado de alfombras y asientos",
   "Limpieza de tablero y puertas",
   "Limpieza de vidrios interiores",
   "Aromatizante"
  ],
  "duracion": 60,
  "imagen": "img/interior.jpeg"
 },
 {
  "id_servicio": 3,
  "nombre": "Lavado completo",
  "precio": 15000,
  "descripcion": "Combina el lavado exterior y la limpieza interior en un solo turno.",
  "incluye": [
   "Todo el lavado exterior",
   "Toda la limpieza interior",
   "Cera líquida de protección rápida"
  ],
  "duracion": 90,
  "imagen": "img/lavado-completo.jpeg"
 },
 {
  "id_servicio": 4,
  "nombre": "Lavado de motor",
  "precio": 7000,
  "descripcion": "Limpieza segura del compartimento del motor con productos desengrasantes.",
  "incluye": [
   "Protección de componentes eléctricos",
   "Desengrasado",
   "Enjuague controlado",
   "Acondicionador de plásticos"
  ],
  "duracion": 40,
  "imagen": "img/lavado-motor.jpeg"
 },
 {
  "id_servicio": 5,
  "nombre": "Limpieza profunda",
  "precio": 25000,
  "descripcion": "Limpieza intensiva de cada rincón, ideal para autos con mucho uso.",
  "incluye": [
   "Lavado completo",
   "Limpieza de zonas difíciles",
   "Eliminación de manchas",
   "Desinfección de cabina"
  ],
  "duracion": 150,
  "imagen": "img/limpieza-profunda.jpeg"
 },
 {
  "id_servicio": 6,
  "nombre": "Limpieza de tapizados",
  "precio": 18000,
  "descripcion": "Lavado por extracción de asientos y alfombras, elimina manchas y olores.",
  "incluye": [
   "Tratamiento de manchas",
   "Extracción de suciedad",
   "Desodorización",
   "Secado asistido"
  ],
  "duracion": 120,
  "imagen": "img/tapizados.jpeg"
 },
 {
  "id_servicio": 7,
  "nombre": "Pulido y encerado",
  "precio": 30000,
  "descripcion": "Pulido para recuperar el brillo de la pintura y encerado protector.",
  "incluye": [
   "Descontaminado de pintura",
   "Pulido de una etapa",
   "Encerado protector",
   "Acabado con microfibra"
  ],
  "duracion": 180,
  "imagen": "img/pulido-encerado.jpeg"
 },
 {
  "id_servicio": 8,
  "nombre": "Detailing",
  "precio": 55000,
  "descripcion": "Restauración y protección completa del vehículo, nivel premium.",
  "incluye": [
   "Lavado completo y limpieza profunda",
   "Pulido y encerado",
   "Tratamiento de tapizados",
   "Protección de plásticos y cubiertas"
  ],
  "duracion": 300,
  "imagen": "img/detailing.jpeg"
 }
];
const HORARIOS_LOCAL = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];

function apiLocal(url, opts) {
  const leer = () => { try { return JSON.parse(localStorage.getItem('alma_reservas') || '[]'); } catch (e) { return []; } };
  const guardar = (l) => localStorage.setItem('alma_reservas', JSON.stringify(l));
  const ok = (o) => ({ json: async () => ({ ok: true, ...o }) });
  const fallo = (m) => ({ json: async () => ({ ok: false, error: m }) });
  const u = new URL(url, 'http://local/'), ruta = u.pathname.split('/').pop(), q = u.searchParams;
  const hoy = new Date(), pad = (n) => String(n).padStart(2, '0');
  const hoyISO = `${hoy.getFullYear()}-${pad(hoy.getMonth() + 1)}-${pad(hoy.getDate())}`, ahora = `${pad(hoy.getHours())}:${pad(hoy.getMinutes())}`;
  const activas = () => leer().filter((r) => r.estado !== 'cancelada');

  if (ruta === 'obtener_servicios.php') return ok({ servicios: SERVICIOS_LOCAL });

  if (ruta === 'obtener_horarios.php') {
    if (q.get('mes')) {
      const cuenta = {};
      activas().filter((r) => r.fecha.startsWith(q.get('mes'))).forEach((r) => { cuenta[r.fecha] = (cuenta[r.fecha] || 0) + 1; });
      return ok({ completos: Object.keys(cuenta).filter((f) => cuenta[f] >= HORARIOS_LOCAL.length) });
    }
    const fecha = q.get('fecha') || '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return fallo('Fecha inválida');
    if (fecha < hoyISO) return fallo('No se pueden elegir días anteriores');
    const ocupados = activas().filter((r) => r.fecha === fecha).map((r) => r.horario);
    return ok({ fecha, horarios: HORARIOS_LOCAL.map((h) => ({ hora: h, disponible: !ocupados.includes(h) && !(fecha === hoyISO && h <= ahora) })) });
  }

  if (ruta === 'guardar_reserva.php') {
    const d = JSON.parse(opts.body), ids = [...new Set(d.servicios.map(Number))];
    if (!ids.length) return fallo('Agregá al menos un servicio.');
    if (!HORARIOS_LOCAL.includes(d.horario) || d.fecha < hoyISO) return fallo('Elegí una fecha y un horario válidos.');
    if (d.fecha === hoyISO && d.horario <= ahora) return fallo('Ese horario ya pasó.');
    if (activas().some((r) => r.fecha === d.fecha && r.horario === d.horario)) return fallo('Ese turno ya fue reservado. Elegí otro horario.');
    const srv = ids.map((id) => SERVICIOS_LOCAL.find((s) => s.id_servicio === id));
    if (srv.includes(undefined)) return fallo('Algún servicio ya no existe.');
    const lista = leer(), id = lista.reduce((m, r) => Math.max(m, r.id_reserva), 0) + 1;
    lista.push({ id_reserva: id, fecha: d.fecha, horario: d.horario, estado: 'confirmada', total: srv.reduce((t, s) => t + s.precio, 0),
      nombre: d.cliente.nombre, telefono: d.cliente.telefono, email: d.cliente.email, ...d.vehiculo, tipo_vehiculo: d.vehiculo.tipo,
      servicios: srv.map((s) => ({ nombre: s.nombre, precio: s.precio })) });
    guardar(lista);
    return ok({ id_reserva: id });
  }

  if (ruta === 'obtener_reserva.php') {
    const r = leer().find((x) => x.id_reserva === Number(q.get('id')));
    return r ? ok({ reserva: r }) : fallo('Reserva no encontrada');
  }
  return fallo('Servicio no disponible');
}
