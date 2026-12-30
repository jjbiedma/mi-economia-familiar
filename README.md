# Mi Economía Familiar · V5 multianual

- Selector de año 2026–2040 y de mes en Inicio, Movimientos y Resumen.
- En apertura desde cero se selecciona el mes y año actuales; "Mes actual" vuelve al período de hoy.
- Las flechas pasan de diciembre a enero del año siguiente (y viceversa).
- Se mantienen las claves locales mef_v3_, los iconos, el manifiesto, la URL de la PWA y la conexión a Apps Script. No se borra ni migra dato existente.
- Al cargar un movimiento, manda su fecha completa. Si se consulta otro mes al abrir el formulario, la fecha inicial es el primer día de ese mes.
- Los totales son únicamente de los registros locales del dispositivo. No se importan los datos anteriores de Google Sheets ni Excel.
- Abrir index.html directamente desde la carpeta descomprimida funciona como demostración local aislada, sin enviar movimientos al servidor.

## Antes de actualizar
1. En Google Sheets, Archivo > Hacer una copia de "Mi Economía Familiar - Movimientos". Conservar la copia privada.
2. En la Lenovo, detener una ejecución en curso si corresponde (preferentemente esperar que termine), y deshabilitar la tarea "Mi Economia Familiar - Sincronizacion" en el Programador de tareas. V7 no distingue el año y podría escribir gastos de 2027 en el Excel de 2026. No ejecutar V7 manualmente mientras tanto. No borrar ningún pendiente.
3. Conservar el ZIP original del repositorio como respaldo.
4. Subir al mismo repositorio GitHub únicamente index.html, app.js, styles.css, sw.js y README.md de esta carpeta. Confirmar los cambios en main. Dejar config.js, manifest.json e iconos como están. No cambiar el sitio ni eliminar la app instalada.
5. Esperar el despliegue de GitHub Pages. Cerrar y reabrir la app desde el mismo icono con Internet; revisar que diga V5. Si no, abrir la misma URL en Safari y volver a intentar. No limpiar datos del sitio ni desinstalar la app.
6. Comprobar los movimientos existentes de 2026 sin guardar pruebas ficticias. Seleccionar 2027 y volver a 2026.
7. Registrar nuevos gastos reales cuando corresponda. Para años posteriores a 2026, confirmar en el formulario que V7 está deshabilitado o reemplazado. Los registros seguirán llegando a Google Sheets y quedarán pendientes de la sincronización con Excel.

## Pendiente
El sincronizador de Windows multianual y los libros definitivos de cada año se prepararán cuando termine la migración de OneDrive. No modificar el Excel histórico ni ejecutar el V7 para otros años.
