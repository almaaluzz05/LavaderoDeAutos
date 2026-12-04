/* ALMA Detailing - lógica del cliente. Todos los datos reales viven en MySQL (vía PHP). */
const $ = (s) => document.querySelector(s);
const money = (n) => '$' + Number(n).toLocaleString('es-AR');
const fmtDur = (m) => (m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min');
const state = { servicios: [], carrito: [], datos: null, fecha: null, hora: null, mes: new Date(), modalId: null };
state.mes.setDate(1);

/* ---------- Utilidades ---------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}
async function api(url, opts) {
  const r = await (typeof apiLocal === 'function' ? apiLocal(url, opts) : fetch(url, opts));
  const j = await r.json().catch(() => ({ ok: false, error: 'Respuesta inválida del servidor.' }));
  if (!j.ok) throw new Error(j.error || 'Error inesperado');
  return j;
}
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mostrar = (sel) => { const e = $(sel); e.hidden = false; e.scrollIntoView({ behavior: 'smooth' }); };

/* ---------- Servicios ---------- */
async function cargarServicios() {
  try {
    state.servicios = (await api('obtener_servicios.php')).servicios;
    $('#grid-servicios').innerHTML = state.servicios.map((s) => `
      <article class="card srv">
        <img src="${esc(s.imagen)}" alt="${esc(s.nombre)}" loading="lazy">
        <div class="b"><h3>${esc(s.nombre)}</h3><p>${esc(s.descripcion)}</p>
          <p class="meta">${fmtDur(s.duracion)}</p><div class="precio">${money(s.precio)}</div>
          <div class="acciones"><button class="btn sec" data-ver="${s.id_servicio}">Ver servicio</button>
          <button class="btn" data-add="${s.id_servicio}">Agregar al carrito</button></div></div>
      </article>`).join('');
  } catch (e) { $('#grid-servicios').innerHTML = `<p class="error">${esc(e.message)}</p>`; }
}
$('#grid-servicios').addEventListener('click', (e) => {
  const ver = e.target.closest('[data-ver]'), add = e.target.closest('[data-add]');
  if (ver) abrirModal(+ver.dataset.ver);
  if (add) agregar(+add.dataset.add);
});

/* ---------- Modal ---------- */
function abrirModal(id) {
  const s = state.servicios.find((x) => x.id_servicio === id); if (!s) return;
  state.modalId = id;
  $('#m-img').src = s.imagen; $('#m-img').alt = s.nombre; $('#m-nombre').textContent = s.nombre;
  $('#m-desc').textContent = s.descripcion;
  $('#m-incluye').innerHTML = s.incluye.map((i) => `<li>${esc(i)}</li>`).join('');
  $('#m-dur').textContent = 'Duración aprox.: ' + fmtDur(s.duracion); $('#m-precio').textContent = money(s.precio);
  $('#modal').hidden = false; $('#cerrar-modal').focus();
}
const cerrarModal = () => { $('#modal').hidden = true; };
$('#cerrar-modal').onclick = cerrarModal;
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') cerrarModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModal(); });
$('#m-agregar').onclick = () => { agregar(state.modalId); cerrarModal(); };

/* ---------- Carrito (se guarda en sessionStorage solo para no perderlo al recargar; los precios siempre se leen de MySQL) ---------- */
function agregar(id) {
  const s = state.servicios.find((x) => x.id_servicio === id); if (!s) return;
  if (state.carrito.includes(id)) return toast(`"${s.nombre}" ya está en tu carrito`);
  state.carrito.push(id); renderCarrito(); toast(`"${s.nombre}" agregado al carrito`);
}
function quitar(id) { state.carrito = state.carrito.filter((x) => x !== id); renderCarrito(); }
const totalCarrito = () => state.carrito.reduce((t, id) => t + state.servicios.find((s) => s.id_servicio === id).precio, 0);
function renderCarrito() {
  sessionStorage.setItem('carrito', JSON.stringify(state.carrito));
  $('#contador').textContent = state.carrito.length;
  const box = $('#carrito-box');
  if (!state.carrito.length) { box.innerHTML = '<p>Todavía no agregaste servicios. Elegí uno de la lista para empezar.</p>'; return; }
  const items = state.carrito.map((id) => state.servicios.find((s) => s.id_servicio === id));
  const mins = items.reduce((t, s) => t + s.duracion, 0);
  box.innerHTML = items.map((s) => `<div class="item"><div><strong>${esc(s.nombre)}</strong><div class="meta">${fmtDur(s.duracion)} · Cantidad: 1</div></div>
    <div>${money(s.precio)} <button class="quitar" data-q="${s.id_servicio}">Eliminar</button></div></div>`).join('') +
    `<div class="meta" style="margin-top:.8rem">Subtotal (${items.length} servicio${items.length > 1 ? 's' : ''}) · Duración total aprox.: ${fmtDur(mins)}</div>
    <div class="total"><span>Total</span><span>${money(totalCarrito())}</span></div>
    <button class="btn" id="continuar">Continuar con la reserva</button>`;
}
$('#carrito-box').addEventListener('click', (e) => {
  const q = e.target.closest('[data-q]'); if (q) quitar(+q.dataset.q);
  if (e.target.id === 'continuar') mostrar('#datos');
});

/* ---------- Formulario de datos ---------- */
const form = $('#form-datos');
// Sugerencia de tamaño según tipo y modelo (el cliente puede cambiarla)
const GRANDES = /ranger|hilux|amarok|s10|frontier|saveiro|toro|ducato|boxer|master|sprinter|transit|hr-v|rav4|tiguan|territory/i;
const CHICOS = /gol|up|ka|sandero|208|argo|mobi|clio|c3|onix|fit|polo|kwid|208/i;
function sugerirTamano() {
  const tipo = form.tipo.value, modelo = form.modelo.value;
  let t = '';
  if (tipo === 'Camioneta' || tipo === 'Utilitario') t = 'Grande';
  else if (tipo === 'SUV') t = GRANDES.test(modelo) ? 'Grande' : 'Mediano';
  else if (tipo === 'Auto') t = CHICOS.test(modelo) ? 'Pequeño' : 'Mediano';
  if (GRANDES.test(modelo) && tipo) t = 'Grande';
  if (t && !form.tamano.dataset.manual) form.tamano.value = t;
  $('#sugerencia').textContent = t ? `(sugerido: ${t})` : '';
}
form.tipo.addEventListener('change', sugerirTamano);
form.modelo.addEventListener('input', sugerirTamano);
form.tamano.addEventListener('change', () => { form.tamano.dataset.manual = '1'; });

function validarDatos() {
  const d = Object.fromEntries(new FormData(form)); const errs = [];
  d.patente = d.patente.toUpperCase().replace(/\s/g, '');
  const mal = (n) => form[n].classList.add('mal');
  form.querySelectorAll('.mal').forEach((x) => x.classList.remove('mal'));
  if (d.nombre.trim().length < 3) { errs.push('Ingresá nombre y apellido.'); mal('nombre'); }
  if (!/^[0-9+\-\s()]{7,20}$/.test(d.telefono.trim())) { errs.push('Ingresá un teléfono válido.'); mal('telefono'); }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) { errs.push('Ingresá un correo válido.'); mal('email'); }
  if (!/^([A-Z]{3}\d{3}|[A-Z]{2}\d{3}[A-Z]{2})$/.test(d.patente)) { errs.push('La patente debe ser como ABC123 o AB123CD.'); mal('patente'); }
  ['tipo', 'marca', 'tamano'].forEach((n) => { if (!d[n]) { errs.push(`Elegí ${n === 'tamano' ? 'el tamaño' : n === 'tipo' ? 'el tipo de vehículo' : 'la marca'}.`); mal(n); } });
  if (d.modelo.trim().length < 2) { errs.push('Ingresá el modelo.'); mal('modelo'); }
  return { d, errs };
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!state.carrito.length) { $('#error-datos').textContent = 'Agregá al menos un servicio al carrito.'; return; }
  const { d, errs } = validarDatos();
  $('#error-datos').textContent = errs.join(' ');
  if (errs.length) return;
  state.datos = d; dibujarCalendario(); mostrar('#turno');
});

/* ---------- Calendario y horarios (disponibilidad consultada a PHP/MySQL) ---------- */
async function dibujarCalendario() {
  const y = state.mes.getFullYear(), m = state.mes.getMonth();
  $('#mes-titulo').textContent = state.mes.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
  let completos = [];
  try { completos = (await api(`obtener_horarios.php?mes=${y}-${String(m + 1).padStart(2, '0')}`)).completos; } catch (e) { $('#error-turno').textContent = e.message; }
  const hoy = iso(new Date());
  let html = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('');
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  html += '<i></i>'.repeat(offset);
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const f = iso(new Date(y, m, d));
    html += `<button type="button" class="dia${f === state.fecha ? ' sel' : ''}" data-f="${f}" ${f < hoy || completos.includes(f) ? 'disabled' : ''}>${d}</button>`;
  }
  $('#cal-dias').innerHTML = html;
}
$('#mes-ant').onclick = () => { const p = new Date(state.mes); p.setMonth(p.getMonth() - 1); const h = new Date(); h.setDate(1); h.setHours(0, 0, 0, 0); if (p >= h) { state.mes = p; dibujarCalendario(); } };
$('#mes-sig').onclick = () => { state.mes.setMonth(state.mes.getMonth() + 1); dibujarCalendario(); };
$('#cal-dias').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) elegirFecha(b.dataset.f); });

async function elegirFecha(f) {
  state.fecha = f; state.hora = null; $('#error-turno').textContent = '';
  dibujarCalendario();
  $('#horarios-titulo').textContent = 'Horarios del ' + new Date(f + 'T00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  try {
    const r = await api('obtener_horarios.php?fecha=' + f);
    $('#horarios').innerHTML = r.horarios.map((h) => `<button type="button" class="slot" data-h="${h.hora}" ${h.disponible ? '' : 'disabled'}>${h.hora}</button>`).join('');
  } catch (e) { $('#horarios').innerHTML = `<p class="error">${esc(e.message)}</p>`; }
}
$('#horarios').addEventListener('click', (e) => {
  const b = e.target.closest('[data-h]'); if (!b) return;
  state.hora = b.dataset.h;
  document.querySelectorAll('.slot').forEach((s) => s.classList.toggle('sel', s === b));
});

/* ---------- Resumen y confirmación ---------- */
$('#ver-resumen').onclick = () => {
  if (!state.fecha || !state.hora) { $('#error-turno').textContent = 'Elegí un día y un horario.'; return; }
  $('#error-turno').textContent = ''; $('#error-confirmar').textContent = '';
  const d = state.datos, f = (k, v) => `<div class="resumen-fila"><span>${k}</span><span>${esc(v)}</span></div>`;
  const srv = state.carrito.map((id) => state.servicios.find((s) => s.id_servicio === id));
  $('#resumen-box').innerHTML = f('Cliente', d.nombre) + f('Teléfono', d.telefono) + f('Patente', d.patente) +
    f('Vehículo', `${d.marca} ${d.modelo}`) + f('Tipo / tamaño', `${d.tipo} / ${d.tamano}`) +
    f('Servicios', srv.map((s) => `${s.nombre} (${money(s.precio)})`).join(', ')) + f('Total', money(totalCarrito())) +
    f('Día', new Date(state.fecha + 'T00:00').toLocaleDateString('es-AR', { dateStyle: 'full' })) + f('Horario', state.hora + ' hs');
  mostrar('#resumen');
};
$('#confirmar').onclick = async () => {
  const btn = $('#confirmar'); btn.disabled = true; btn.textContent = 'Guardando…'; $('#error-confirmar').textContent = '';
  const d = state.datos;
  try {
    const r = await api('guardar_reserva.php', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cliente: { nombre: d.nombre, telefono: d.telefono, email: d.email },
        vehiculo: { patente: d.patente, tipo: d.tipo, marca: d.marca, modelo: d.modelo, tamano: d.tamano },
        servicios: state.carrito, fecha: state.fecha, horario: state.hora }) });
    const { reserva: x } = await api('obtener_reserva.php?id=' + r.id_reserva);
    $('#exito-box').innerHTML = [['Reserva N°', '#' + x.id_reserva], ['Cliente', x.nombre], ['Vehículo', `${x.marca} ${x.modelo} (${x.patente})`],
      ['Servicios', x.servicios.map((s) => s.nombre).join(', ')], ['Total', money(x.total)], ['Día y horario', `${x.fecha} a las ${x.horario} hs`]]
      .map(([k, v]) => `<div class="resumen-fila"><span>${k}</span><span>${esc(v)}</span></div>`).join('') + '<br>';
    sessionStorage.removeItem('carrito');
    ['#carrito', '#datos', '#turno', '#resumen', '#servicios'].forEach((s) => { $(s).hidden = true; });
    mostrar('#exito');
  } catch (e) {
    // No se pierden los datos: se mantiene todo en pantalla y se refrescan los horarios
    $('#error-confirmar').textContent = e.message; btn.disabled = false; btn.textContent = 'Confirmar turno';
    if (state.fecha) elegirFecha(state.fecha);
  }
  btn.disabled = false; btn.textContent = 'Confirmar turno';
};

/* ---------- Inicio ---------- */
(async () => {
  await cargarServicios();
  try { state.carrito = JSON.parse(sessionStorage.getItem('carrito') || '[]').filter((id) => state.servicios.some((s) => s.id_servicio === id)); } catch (e) { state.carrito = []; }
  renderCarrito();
})();
