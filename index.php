<?php /* Página principal: estructura HTML. Los datos se cargan por JS desde los .php */ ?>
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ALMA Detailing | Lavadero de Autos</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Oswald:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/styles.css">
</head>
<body>
<header class="top">
  <a class="logo" href="#inicio"><img src="img/logo.png" alt="" onerror="this.style.display='none'"><span>ALMA <b>Detailing</b></span></a>
  <nav>
    <a href="#servicios">Servicios</a>
    <a href="#datos">Tus datos</a>
    <a href="#turno">Turno</a>
    <a href="#contacto">Contacto</a>
    <a href="#carrito" class="cart-link">Carrito <span id="contador">0</span></a>
  </nav>
</header>

<main>
<section id="inicio" class="hero">
  <div class="hero-txt">
    <h1>Tu auto merece el mejor cuidado</h1>
    <p>Elegí tus servicios, completá tus datos y reservá tu turno en minutos.</p>
    <a href="#servicios" class="btn">Reservar turno</a>
  </div>
</section>

<section id="servicios" class="wrap">
  <h2>Nuestros servicios</h2>
  <div id="grid-servicios" class="grid"><p>Cargando servicios…</p></div>
</section>

<section id="carrito" class="wrap">
  <h2>Tu carrito</h2>
  <div class="card" id="carrito-box"></div>
</section>

<section id="datos" class="wrap" hidden>
  <div class="card">
    <h2>Completá tus datos</h2>
    <form id="form-datos" novalidate>
      <h3>Datos del cliente</h3>
      <div class="cols">
        <label>Nombre y apellido<input name="nombre" required autocomplete="name"></label>
        <label>Teléfono<input name="telefono" type="tel" required autocomplete="tel"></label>
        <label>Correo electrónico<input name="email" type="email" required autocomplete="email"></label>
      </div>
      <h3>Datos del vehículo</h3>
      <div class="cols">
        <label>Patente<input name="patente" maxlength="9" placeholder="ABC123 o AB123CD" required></label>
        <label>Tipo de vehículo
          <select name="tipo" required><option value="">Elegí una opción</option><option>Auto</option><option>SUV</option><option>Camioneta</option><option>Utilitario</option></select></label>
        <label>Marca
          <select name="marca" required><option value="">Elegí una opción</option><option>Toyota</option><option>Volkswagen</option><option>Chevrolet</option><option>Ford</option><option>Renault</option><option>Peugeot</option><option>Citroën</option><option>Fiat</option><option>Honda</option><option>Otra</option></select></label>
        <label>Modelo<input name="modelo" placeholder="Ej: Toyota Corolla" required></label>
        <label>Tamaño <small id="sugerencia"></small>
          <select name="tamano" required><option value="">Elegí una opción</option><option>Pequeño</option><option>Mediano</option><option>Grande</option></select></label>
      </div>
      <p class="error" id="error-datos" role="alert"></p>
      <button class="btn" type="submit">Elegir día y horario</button>
    </form>
  </div>
</section>

<section id="turno" class="wrap" hidden>
  <div class="card">
    <h2>Elegí día y horario</h2>
    <div class="agenda">
      <div class="cal">
        <div class="cal-head"><button type="button" id="mes-ant" aria-label="Mes anterior">‹</button><strong id="mes-titulo"></strong><button type="button" id="mes-sig" aria-label="Mes siguiente">›</button></div>
        <div class="cal-grid" id="cal-dias"></div>
      </div>
      <div><h3 id="horarios-titulo">Horarios</h3><div id="horarios" class="slots"><p>Elegí un día para ver los horarios.</p></div></div>
    </div>
    <p class="error" id="error-turno" role="alert"></p>
    <button class="btn" id="ver-resumen" type="button">Ver resumen</button>
  </div>
</section>

<section id="resumen" class="wrap" hidden>
  <div class="card"><h2>Resumen de tu reserva</h2><div id="resumen-box"></div>
    <p class="error" id="error-confirmar" role="alert"></p>
    <button class="btn" id="confirmar" type="button">Confirmar turno</button></div>
</section>

<section id="exito" class="wrap" hidden>
  <div class="card ok"><h2>¡Tu turno fue reservado exitosamente!</h2><p>Gracias por elegir ALMA Detailing. Te esperamos.</p><div id="exito-box"></div>
  <button class="btn" type="button" onclick="location.href=location.pathname">Hacer otra reserva</button></div>
</section>
</main>

<footer id="contacto">
  <div><strong>ALMA Detailing</strong><p>Lavadero de autos y detailing.</p></div>
  <div><p>Lunes a domingo, 09:00 a 19:00</p><p>Tel: (011) 0000-0000</p><p>contacto@almadetailing.com</p></div>
</footer>

<!-- Modal de servicio -->
<div id="modal" class="modal" hidden role="dialog" aria-modal="true" aria-labelledby="m-nombre">
  <div class="modal-box">
    <button class="cerrar" id="cerrar-modal" aria-label="Cerrar">×</button>
    <img id="m-img" alt="">
    <div class="m-body">
      <h3 id="m-nombre"></h3><p id="m-desc"></p>
      <ul id="m-incluye"></ul>
      <p class="meta"><span id="m-dur"></span> · <strong id="m-precio"></strong></p>
      <button class="btn" id="m-agregar" type="button">Agregar al carrito</button>
    </div>
  </div>
</div>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<script src="js/script.js"></script>
</body>
</html>
