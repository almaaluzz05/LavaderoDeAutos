# ALMA Detailing – Sistema de reservas

Web de reservas para lavadero de autos. PHP + MySQLi + JavaScript. Funciona en XAMPP.

## Instalación
1. Instalá XAMPP e iniciá **Apache** y **MySQL** desde el panel.
2. Copiá la carpeta `ALMA-DETAILING` dentro de `C:\xampp\htdocs\`.
3. Abrí `http://localhost/phpmyadmin` → pestaña **Importar** → elegí `database/lavaderodeautos.sql` → **Importar** (crea la base `lavaderodeautos`, las tablas y los 8 servicios).
4. Abrí `http://localhost/ALMA-DETAILING/`.

Con VS Code: abrí la carpeta en `htdocs` y editá; recargá el navegador para ver los cambios.

## Archivos
- `index.php`: estructura de la página (sin datos fijos).
- `conexion.php`: conexión MySQLi (localhost/root/sin clave/utf8mb4), horarios de atención y función `responder()` JSON.
- `obtener_servicios.php`: lista de servicios y precios desde MySQL.
- `obtener_horarios.php`: horarios libres de un día (`?fecha=`) y días completos de un mes (`?mes=`).
- `guardar_reserva.php`: valida, comprueba disponibilidad y guarda cliente, vehículo, reserva y detalle en **una transacción**; recalcula el total con los precios de la base.
- `obtener_reserva.php`: resumen de una reserva confirmada (`?id=`).
- `database/lavaderodeautos.sql`: tablas, claves foráneas, restricciones (`CHECK` de precios, `UNIQUE(fecha, horario)`) y datos iniciales.
- `css/styles.css`, `js/script.js`: diseño responsive y lógica (modal, carrito, formulario, calendario, confirmación).
- `img/`: imágenes provisorias; reemplazalas por tus fotos manteniendo los nombres.

## Notas
- Requiere MySQL 8.0.16+ o MariaDB 10.2.1+ (para los `CHECK`). XAMPP actual los incluye.
- Cada turno ocupa un horario de 1 hora (un solo lugar por horario). Un turno es único por fecha y hora.
- Las fuentes Oswald e Inter se cargan desde Google Fonts (necesita internet).
- Si cambiás la clave de root en MySQL, editá `conexion.php`.
