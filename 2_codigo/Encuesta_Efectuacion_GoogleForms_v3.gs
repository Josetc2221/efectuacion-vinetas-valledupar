/**
 * ENCUESTA – "Decisiones de mercadeo emprendedor bajo incertidumbre" (Artículo 18)
 * Universidad Nacional de Colombia, Sede La Paz
 * VERSIÓN 3 – viñetas reescritas según el plan de mejora del instrumento.
 *
 * DISEÑO
 *   - 4 historias (familias A–D) × 16 combinaciones de factores = 64 viñetas.
 *   - Cada persona ve 8 viñetas: 2 de cada historia, que difieren en solo 2 factores.
 *   - Cada historia pasa por las 16 combinaciones a lo largo de las versiones, así que
 *     la historia ya no queda confundida con los factores.
 *   - 16 formularios: 8 versiones base (4 por bloque) × 2 (orden invertido y posición de
 *     las opciones intercambiada).
 *   - Chequeos de manipulación AL FINAL, volviendo a mostrar 2 situaciones (piloto: 4, con
 *     una pregunta abierta neutral y el realismo de cada situación).
 *
 * FUNCIONES PARA EJECUTAR
 *   crearPiloto()            → formularios [PILOTO] y su hoja de respuestas.
 *   crearEncuestaPrincipal() → formularios [REAL] y su hoja de respuestas.
 *       Crear 16 formularios puede tardar más que el límite de Google (6 minutos).
 *       Si el registro dice "Faltan N formularios", vuelve a ejecutar LA MISMA función:
 *       continúa donde quedó. Los enlaces se activan solo cuando están todos.
 *   verEnlaces()             → estado de cada modo y hojas de respuestas.
 *   reiniciarCreacion()      → descarta una creación a medias y empieza de cero.
 *   abrirAccesoPublico()     → abre a "cualquier persona con el enlace" los formularios ya creados
 *                              (si alguien de otra cuenta o de la universidad no puede responder).
 *
 * ACCESO: cada formulario se abre a "Cualquier persona con el enlace" al crearlo. Si el registro
 *   muestra "⚠ ... no se pudo abrir", la cuenta (p. ej. la institucional) no permite compartir fuera
 *   de su organización: crea la encuesta con una cuenta Gmail.
 *
 * IMPLEMENTACIÓN (una sola, como aplicación web):
 *   Implementar → Nueva implementación → Aplicación web → Ejecutar como: Yo →
 *   Quién tiene acceso: "Cualquier persona" (NO "Cualquier persona con una cuenta de Google").
 *   Cada vez que pegues código nuevo: Gestionar implementaciones → editar → "Nueva versión".
 *
 * ENLACE PARA LOS PARTICIPANTES (recomendado): la página enlace_encuesta.html, publicada en
 *   GitHub Pages u otro sitio estático. Pide la asignación a esta aplicación web y abre el
 *   formulario directamente: sin ventanas emergentes bloqueadas y sin el error "No se pudo abrir
 *   el archivo" que da Google cuando el navegador tiene varias cuentas abiertas.
 *     Encuesta real: https://TU-SITIO/          Piloto: https://TU-SITIO/?modo=piloto
 *   Alternativa sin sitio propio: la URL /exec de la aplicación web (muestra un botón
 *   "Comenzar la encuesta"); puede fallar en navegadores con varias cuentas de Google.
 *
 * ANTES DE USARLA: revisa los datos del consentimiento (abajo). Si tienes aval de un comité
 * de ética, escribe su referencia en COMITE_ETICA; si queda vacío, esa frase no aparece.
 */

var CONTACTO = 'johernandezd@unal.edu.co';
var RESPONSABLE = 'Universidad Nacional de Colombia, Sede La Paz';
var COMITE_ETICA = '';   // p. ej. 'Comité de Ética de ..., acta n.º ... de 2026'
var CONSERVACION = 'Las respuestas se guardan en una cuenta institucional y se conservarán solo durante el tiempo necesario para la investigación y su publicación.';
var INCENTIVO = 'No se ofrece pago ni compensación por participar.';
var TITULO = 'Decisiones de mercadeo en pequeñas empresas de Valledupar y el Cesar';
var TITULOS_ESTUDIO = ['Decisiones de mercadeo en pequeñas empresas de Valledupar',
                       'Decisiones de marketing en pequeñas empresas de Valledupar'];
var LIMITE_MS = 4.5 * 60 * 1000;   // margen antes del límite de 6 minutos de Apps Script

// 64 viñetas = 4 historias × 16 combinaciones. ID: historia-U?E?C?R?. causal = Y 0; efectual = Y 1.
var VINETAS = {
 "A-U0E0C0R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U0E0C0R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U0E0C1R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U0E0C1R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U0E1C0R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U0E1C0R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U0E1C1R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U0E1C1R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 100 y 140 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E0C0R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E0C0R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E0C1R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E0C1R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa puede destinar $2.000.000 y la dueña puede dedicarle unas 25 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E1C0R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E1C0R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro está dispuesto a conversar, pero todavía no ha ofrecido espacio ni recursos. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E1C1R0": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) debe pagarse completa por adelantado; si la campaña se cancela, ese dinero no se devuelve.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "A-U1E1C1R1": {
  "historia": "A",
  "nombre": "Cajas de dulces típicos",
  "familia": "A. Predicción vs. experimentación",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa familiar de Valledupar prepara una campaña de cuatro semanas, que termina con el Festival Vallenato, para vender cajas de regalo con cocadas y panelitas en tiendas del centro. Debe definir la presentación y el precio de las cajas. En sus tres últimas campañas comparables vendió en promedio 120 cajas; según la campaña, las ventas estuvieron entre 50 y 190 cajas. Para preparar la campaña, la empresa solo puede destinar $400.000 y la dueña solo puede dedicarle unas 5 horas por semana. Un tendero conocido del centro se comprometió a prestarle un espacio de exhibición durante toda la campaña. La publicidad (volantes y pauta en una emisora local) se contrata semana a semana y puede cancelarse sin pagar las semanas que falten.",
  "causal": "Estimar la demanda con una encuesta a tenderos y clientes del centro, y fijar la presentación y el precio con esa estimación.",
  "efectual": "Vender un lote pequeño de cajas en tres tiendas del centro, y fijar la presentación y el precio según lo que se venda."
 },
 "B-U0E0C0R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U0E0C0R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U0E0C1R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U0E0C1R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U0E1C0R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U0E1C0R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U0E1C1R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U0E1C1R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 50 y un máximo de 70. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E0C0R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E0C0R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E0C1R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E0C1R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección tiene $5.000.000, y el dueño puede dedicarle 30 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E1C0R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E1C0R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro conocido del dueño está dispuesto a conversar, aunque no ha ofrecido vitrina ni recursos. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E1C1R0": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan por adelantado para las cuatro semanas, sin posibilidad de reembolso.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "B-U1E1C1R1": {
  "historia": "B",
  "nombre": "Colección de guayaberas",
  "familia": "B. Retorno esperado vs. pérdida asequible",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Un taller de confección de Valledupar prepara una campaña de cuatro semanas, previa al Festival Vallenato, para vender guayaberas en almacenes del centro. Puede lanzar una colección de diez diseños o una de tres; la de diez exige comprar más tela y mantener más inventario. Producir cada guayabera cuesta $48.000 y se vende a $90.000. En las tres últimas temporadas comparables vendió en promedio 60 guayaberas, con un mínimo de 25 y un máximo de 95. Para producir y promocionar la colección solo tiene $1.500.000, y el dueño apenas puede dedicarle 6 horas a la semana. Un comerciante del centro se comprometió a exhibir la colección elegida en la vitrina de su almacén. Los avisos en redes sociales y en la emisora se pagan cada semana y pueden suspenderse cuando el taller quiera.",
  "causal": "Calcular, con las ventas de temporadas anteriores y el costo de cada guayabera, la utilidad esperada de cada colección antes de decidir.",
  "efectual": "Definir el monto máximo que el taller podría arriesgar sin afectar su operación, y descartar la colección cuya inversión supere ese monto."
 },
 "C-U0E0C0R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U0E0C0R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U0E0C1R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U0E0C1R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U0E1C0R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U0E1C0R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U0E1C1R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U0E1C1R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 170 y la que más, a 230. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E0C0R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E0C0R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E0C1R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E0C1R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña cuenta con $2.500.000 y con unas 20 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E1C0R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E1C0R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central está abierto a hablar del café, pero no se ha comprometido a nada concreto. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E1C1R0": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta deben pagarse completos al inicio, y no se recupera nada si la campaña se suspende.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "C-U1E1C1R1": {
  "historia": "C",
  "nombre": "Café de la Sierra Nevada",
  "familia": "C. Planificación vs. co-creación",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Una pequeña tostadora de café de la Sierra Nevada prepara una campaña de cuatro semanas para vender café molido en bolsas de 500 gramos en tiendas de barrio de Valledupar. Debe definir el empaque y el precio de las bolsas. En sus tres campañas anteriores en tiendas similares vendió cerca de 200 bolsas por campaña: la que menos vendió llegó a 80 y la que más, a 320. Para la campaña solo cuenta con $500.000 y con unas 4 horas semanales de su fundador. Un tendero de un barrio central se comprometió a reservar un estante de su tienda para el café durante la campaña. El material de exhibición y la pauta se pagan por semanas, y la campaña puede suspenderse sin pagar las semanas siguientes.",
  "causal": "Definir en la tostadora el empaque y el precio con base en sus costos y un estudio de precios, y luego ofrecerlo a los tenderos.",
  "efectual": "Reunirse con los tenderos con los que trabaja y definir con ellos el empaque y el precio, según lo que cada uno pueda aportar o comprar."
 },
 "D-U0E0C0R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U0E0C0R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U0E0C1R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U0E0C1R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 0,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U0E1C0R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U0E1C0R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U0E1C1R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U0E1C1R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 0,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 340 ni pasar de 460. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E0C0R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E0C0R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E0C1R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E0C1R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 1,
  "x2": 0,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa puede invertir $3.000.000 en la campaña, y la dueña puede dedicarle unas 25 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E1C0R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E1C0R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 0,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes está dispuesta a conversar sobre la campaña, pero no ha ofrecido ningún apoyo concreto. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E1C1R0": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 2,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 0,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga completa por adelantado, y ese pago no es reembolsable si se cancela.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 },
 "D-U1E1C1R1": {
  "historia": "D",
  "nombre": "Almuerzos para oficinas",
  "familia": "D. Adherencia al plan vs. contingencias",
  "bloque": 1,
  "x1": 1,
  "x2": 1,
  "x3": 1,
  "x4": 1,
  "texto": "Una empresa de comidas típicas vende almuerzos a oficinas de Valledupar. Su plan comercial para la próxima campaña, de cuatro semanas, es conseguir más pedidos de almuerzo. Esta semana, varias oficinas preguntaron si también prepara bandejas de pasabocas para reuniones, algo que hoy no ofrece. Debe responderles y decidir a qué dedicará la campaña. En las tres últimas campañas vendió en promedio 400 almuerzos por campaña, sin bajar de 160 ni pasar de 640. La empresa solo puede invertir $600.000 en la campaña, y la dueña solo puede dedicarle unas 5 horas por semana. Una de las oficinas clientes se comprometió a prestar su sala para que la empresa presente su oferta al personal. La promoción de la campaña se paga semana a semana, y puede cancelarse sin costo para las semanas restantes.",
  "causal": "Responder hoy a las oficinas y dedicar la campaña a conseguir más pedidos de almuerzo, como dice el plan, ajustando horarios y promoción.",
  "efectual": "Responder hoy a las oficinas y dedicar la campaña a ofrecer bandejas de pasabocas, y usar los pedidos que reciba para decidir si sigue."
 }
};

// 16 formularios: orden, posición de la opción efectual, chequeos (al final), R1 y repaso del piloto.
var VERSIONES = {
 "B1-1a": {
  "bloque": 1,
  "base": 1,
  "version": "a",
  "orden": [
   "C-U0E1C1R0",
   "A-U0E1C0R1",
   "B-U0E0C1R1",
   "D-U1E1C0R0",
   "A-U1E1C1R1",
   "C-U0E0C0R0",
   "D-U1E0C0R1",
   "B-U1E0C1R0"
  ],
  "efectualPrimero": {
   "C-U0E1C1R0": true,
   "A-U0E1C0R1": true,
   "B-U0E0C1R1": false,
   "D-U1E1C0R0": false,
   "A-U1E1C1R1": false,
   "C-U0E0C0R0": false,
   "D-U1E0C0R1": true,
   "B-U1E0C1R0": true
  },
  "chequeos": [
   "C-U0E1C1R0",
   "D-U1E0C0R1"
  ],
  "explicacion": "A-U0E1C0R1",
  "repasoPiloto": [
   "C-U0E1C1R0",
   "A-U0E1C0R1",
   "D-U1E0C0R1",
   "B-U1E0C1R0"
  ]
 },
 "B1-1b": {
  "bloque": 1,
  "base": 1,
  "version": "b",
  "orden": [
   "B-U1E0C1R0",
   "D-U1E0C0R1",
   "C-U0E0C0R0",
   "A-U1E1C1R1",
   "D-U1E1C0R0",
   "B-U0E0C1R1",
   "A-U0E1C0R1",
   "C-U0E1C1R0"
  ],
  "efectualPrimero": {
   "C-U0E1C1R0": false,
   "A-U0E1C0R1": false,
   "B-U0E0C1R1": true,
   "D-U1E1C0R0": true,
   "A-U1E1C1R1": true,
   "C-U0E0C0R0": true,
   "D-U1E0C0R1": false,
   "B-U1E0C1R0": false
  },
  "chequeos": [
   "B-U1E0C1R0",
   "A-U0E1C0R1"
  ],
  "explicacion": "D-U1E1C0R0",
  "repasoPiloto": [
   "C-U0E0C0R0",
   "A-U1E1C1R1",
   "D-U1E1C0R0",
   "B-U0E0C1R1"
  ]
 },
 "B1-2a": {
  "bloque": 1,
  "base": 2,
  "version": "a",
  "orden": [
   "D-U0E0C0R0",
   "A-U0E1C1R0",
   "C-U1E1C1R1",
   "B-U1E0C0R1",
   "D-U0E0C1R1",
   "A-U1E0C1R0",
   "C-U0E1C0R1",
   "B-U1E1C0R0"
  ],
  "efectualPrimero": {
   "D-U0E0C0R0": true,
   "A-U0E1C1R0": true,
   "C-U1E1C1R1": true,
   "B-U1E0C0R1": true,
   "D-U0E0C1R1": false,
   "A-U1E0C1R0": false,
   "C-U0E1C0R1": false,
   "B-U1E1C0R0": false
  },
  "chequeos": [
   "D-U0E0C0R0",
   "C-U1E1C1R1"
  ],
  "explicacion": "D-U0E0C1R1",
  "repasoPiloto": [
   "D-U0E0C0R0",
   "A-U0E1C1R0",
   "C-U1E1C1R1",
   "B-U1E0C0R1"
  ]
 },
 "B1-2b": {
  "bloque": 1,
  "base": 2,
  "version": "b",
  "orden": [
   "B-U1E1C0R0",
   "C-U0E1C0R1",
   "A-U1E0C1R0",
   "D-U0E0C1R1",
   "B-U1E0C0R1",
   "C-U1E1C1R1",
   "A-U0E1C1R0",
   "D-U0E0C0R0"
  ],
  "efectualPrimero": {
   "D-U0E0C0R0": false,
   "A-U0E1C1R0": false,
   "C-U1E1C1R1": false,
   "B-U1E0C0R1": false,
   "D-U0E0C1R1": true,
   "A-U1E0C1R0": true,
   "C-U0E1C0R1": true,
   "B-U1E1C0R0": true
  },
  "chequeos": [
   "B-U1E0C0R1",
   "A-U0E1C1R0"
  ],
  "explicacion": "C-U1E1C1R1",
  "repasoPiloto": [
   "B-U1E1C0R0",
   "C-U0E1C0R1",
   "A-U1E0C1R0",
   "D-U0E0C1R1"
  ]
 },
 "B1-3a": {
  "bloque": 1,
  "base": 3,
  "version": "a",
  "orden": [
   "C-U1E1C0R0",
   "B-U0E1C0R1",
   "A-U0E0C0R0",
   "D-U0E1C1R0",
   "B-U1E1C1R1",
   "A-U0E0C1R1",
   "D-U1E0C1R0",
   "C-U1E0C0R1"
  ],
  "efectualPrimero": {
   "C-U1E1C0R0": false,
   "B-U0E1C0R1": false,
   "A-U0E0C0R0": true,
   "D-U0E1C1R0": true,
   "B-U1E1C1R1": true,
   "A-U0E0C1R1": false,
   "D-U1E0C1R0": false,
   "C-U1E0C0R1": true
  },
  "chequeos": [
   "B-U0E1C0R1",
   "D-U1E0C1R0"
  ],
  "explicacion": "A-U0E0C0R0",
  "repasoPiloto": [
   "A-U0E0C0R0",
   "D-U0E1C1R0",
   "B-U1E1C1R1",
   "C-U1E0C0R1"
  ]
 },
 "B1-3b": {
  "bloque": 1,
  "base": 3,
  "version": "b",
  "orden": [
   "C-U1E0C0R1",
   "D-U1E0C1R0",
   "A-U0E0C1R1",
   "B-U1E1C1R1",
   "D-U0E1C1R0",
   "A-U0E0C0R0",
   "B-U0E1C0R1",
   "C-U1E1C0R0"
  ],
  "efectualPrimero": {
   "C-U1E1C0R0": true,
   "B-U0E1C0R1": true,
   "A-U0E0C0R0": false,
   "D-U0E1C1R0": false,
   "B-U1E1C1R1": false,
   "A-U0E0C1R1": true,
   "D-U1E0C1R0": true,
   "C-U1E0C0R1": false
  },
  "chequeos": [
   "A-U0E0C1R1",
   "C-U1E1C0R0"
  ],
  "explicacion": "D-U1E0C1R0",
  "repasoPiloto": [
   "D-U1E0C1R0",
   "A-U0E0C1R1",
   "B-U0E1C0R1",
   "C-U1E1C0R0"
  ]
 },
 "B1-4a": {
  "bloque": 1,
  "base": 4,
  "version": "a",
  "orden": [
   "A-U1E1C0R0",
   "C-U0E0C1R1",
   "B-U0E0C0R0",
   "D-U0E1C0R1",
   "C-U1E0C1R0",
   "A-U1E0C0R1",
   "B-U0E1C1R0",
   "D-U1E1C1R1"
  ],
  "efectualPrimero": {
   "A-U1E1C0R0": false,
   "C-U0E0C1R1": false,
   "B-U0E0C0R0": false,
   "D-U0E1C0R1": true,
   "C-U1E0C1R0": true,
   "A-U1E0C0R1": true,
   "B-U0E1C1R0": true,
   "D-U1E1C1R1": false
  },
  "chequeos": [
   "B-U0E0C0R0",
   "D-U1E1C1R1"
  ],
  "explicacion": "B-U0E1C1R0",
  "repasoPiloto": [
   "A-U1E1C0R0",
   "C-U0E0C1R1",
   "B-U0E0C0R0",
   "D-U1E1C1R1"
  ]
 },
 "B1-4b": {
  "bloque": 1,
  "base": 4,
  "version": "b",
  "orden": [
   "D-U1E1C1R1",
   "B-U0E1C1R0",
   "A-U1E0C0R1",
   "C-U1E0C1R0",
   "D-U0E1C0R1",
   "B-U0E0C0R0",
   "C-U0E0C1R1",
   "A-U1E1C0R0"
  ],
  "efectualPrimero": {
   "A-U1E1C0R0": true,
   "C-U0E0C1R1": true,
   "B-U0E0C0R0": true,
   "D-U0E1C0R1": false,
   "C-U1E0C1R0": false,
   "A-U1E0C0R1": false,
   "B-U0E1C1R0": false,
   "D-U1E1C1R1": true
  },
  "chequeos": [
   "C-U0E0C1R1",
   "A-U1E1C0R0"
  ],
  "explicacion": "A-U1E0C0R1",
  "repasoPiloto": [
   "B-U0E1C1R0",
   "A-U1E0C0R1",
   "C-U1E0C1R0",
   "D-U0E1C0R1"
  ]
 },
 "B2-1a": {
  "bloque": 2,
  "base": 1,
  "version": "a",
  "orden": [
   "D-U1E1C0R1",
   "C-U0E1C1R1",
   "A-U0E0C1R0",
   "B-U0E1C0R0",
   "C-U0E0C0R1",
   "D-U1E1C1R0",
   "B-U1E0C0R0",
   "A-U1E0C1R1"
  ],
  "efectualPrimero": {
   "D-U1E1C0R1": true,
   "C-U0E1C1R1": true,
   "A-U0E0C1R0": true,
   "B-U0E1C0R0": false,
   "C-U0E0C0R1": false,
   "D-U1E1C1R0": false,
   "B-U1E0C0R0": true,
   "A-U1E0C1R1": false
  },
  "chequeos": [
   "C-U0E0C0R1",
   "D-U1E1C1R0"
  ],
  "explicacion": "D-U1E1C0R1",
  "repasoPiloto": [
   "D-U1E1C0R1",
   "C-U0E1C1R1",
   "A-U0E0C1R0",
   "B-U1E0C0R0"
  ]
 },
 "B2-1b": {
  "bloque": 2,
  "base": 1,
  "version": "b",
  "orden": [
   "A-U1E0C1R1",
   "B-U1E0C0R0",
   "D-U1E1C1R0",
   "C-U0E0C0R1",
   "B-U0E1C0R0",
   "A-U0E0C1R0",
   "C-U0E1C1R1",
   "D-U1E1C0R1"
  ],
  "efectualPrimero": {
   "D-U1E1C0R1": false,
   "C-U0E1C1R1": false,
   "A-U0E0C1R0": false,
   "B-U0E1C0R0": true,
   "C-U0E0C0R1": true,
   "D-U1E1C1R0": true,
   "B-U1E0C0R0": false,
   "A-U1E0C1R1": true
  },
  "chequeos": [
   "A-U1E0C1R1",
   "B-U0E1C0R0"
  ],
  "explicacion": "B-U1E0C0R0",
  "repasoPiloto": [
   "A-U1E0C1R1",
   "D-U1E1C1R0",
   "C-U0E0C0R1",
   "B-U0E1C0R0"
  ]
 },
 "B2-2a": {
  "bloque": 2,
  "base": 2,
  "version": "a",
  "orden": [
   "C-U1E0C0R0",
   "A-U0E0C0R1",
   "D-U0E1C0R0",
   "B-U1E1C1R0",
   "A-U1E1C0R1",
   "D-U0E0C1R0",
   "B-U0E1C1R1",
   "C-U1E0C1R1"
  ],
  "efectualPrimero": {
   "C-U1E0C0R0": false,
   "A-U0E0C0R1": true,
   "D-U0E1C0R0": true,
   "B-U1E1C1R0": true,
   "A-U1E1C0R1": false,
   "D-U0E0C1R0": false,
   "B-U0E1C1R1": false,
   "C-U1E0C1R1": true
  },
  "chequeos": [
   "A-U0E0C0R1",
   "B-U1E1C1R0"
  ],
  "explicacion": "C-U1E0C1R1",
  "repasoPiloto": [
   "A-U0E0C0R1",
   "D-U0E1C0R0",
   "B-U1E1C1R0",
   "C-U1E0C1R1"
  ]
 },
 "B2-2b": {
  "bloque": 2,
  "base": 2,
  "version": "b",
  "orden": [
   "C-U1E0C1R1",
   "B-U0E1C1R1",
   "D-U0E0C1R0",
   "A-U1E1C0R1",
   "B-U1E1C1R0",
   "D-U0E1C0R0",
   "A-U0E0C0R1",
   "C-U1E0C0R0"
  ],
  "efectualPrimero": {
   "C-U1E0C0R0": true,
   "A-U0E0C0R1": false,
   "D-U0E1C0R0": false,
   "B-U1E1C1R0": false,
   "A-U1E1C0R1": true,
   "D-U0E0C1R0": true,
   "B-U0E1C1R1": true,
   "C-U1E0C1R1": false
  },
  "chequeos": [
   "C-U1E0C1R1",
   "D-U0E1C0R0"
  ],
  "explicacion": "B-U1E1C1R0",
  "repasoPiloto": [
   "B-U0E1C1R1",
   "D-U0E0C1R0",
   "A-U1E1C0R1",
   "C-U1E0C0R0"
  ]
 },
 "B2-3a": {
  "bloque": 2,
  "base": 3,
  "version": "a",
  "orden": [
   "B-U1E0C1R1",
   "D-U1E0C0R0",
   "C-U1E1C1R0",
   "A-U0E1C0R0",
   "B-U1E1C0R1",
   "D-U0E0C0R1",
   "C-U0E0C1R0",
   "A-U0E1C1R1"
  ],
  "efectualPrimero": {
   "B-U1E0C1R1": true,
   "D-U1E0C0R0": false,
   "C-U1E1C1R0": true,
   "A-U0E1C0R0": true,
   "B-U1E1C0R1": false,
   "D-U0E0C0R1": true,
   "C-U0E0C1R0": false,
   "A-U0E1C1R1": false
  },
  "chequeos": [
   "D-U1E0C0R0",
   "A-U0E1C1R1"
  ],
  "explicacion": "C-U0E0C1R0",
  "repasoPiloto": [
   "B-U1E0C1R1",
   "C-U1E1C1R0",
   "A-U0E1C0R0",
   "D-U0E0C0R1"
  ]
 },
 "B2-3b": {
  "bloque": 2,
  "base": 3,
  "version": "b",
  "orden": [
   "A-U0E1C1R1",
   "C-U0E0C1R0",
   "D-U0E0C0R1",
   "B-U1E1C0R1",
   "A-U0E1C0R0",
   "C-U1E1C1R0",
   "D-U1E0C0R0",
   "B-U1E0C1R1"
  ],
  "efectualPrimero": {
   "B-U1E0C1R1": false,
   "D-U1E0C0R0": true,
   "C-U1E1C1R0": false,
   "A-U0E1C0R0": false,
   "B-U1E1C0R1": true,
   "D-U0E0C0R1": false,
   "C-U0E0C1R0": true,
   "A-U0E1C1R1": true
  },
  "chequeos": [
   "C-U0E0C1R0",
   "B-U1E1C0R1"
  ],
  "explicacion": "A-U0E1C1R1",
  "repasoPiloto": [
   "A-U0E1C1R1",
   "C-U0E0C1R0",
   "B-U1E1C0R1",
   "D-U1E0C0R0"
  ]
 },
 "B2-4a": {
  "bloque": 2,
  "base": 4,
  "version": "a",
  "orden": [
   "A-U1E1C1R0",
   "B-U0E0C1R0",
   "C-U1E1C0R1",
   "D-U1E0C1R1",
   "B-U0E0C0R1",
   "A-U1E0C0R0",
   "C-U0E1C0R0",
   "D-U0E1C1R1"
  ],
  "efectualPrimero": {
   "A-U1E1C1R0": false,
   "B-U0E0C1R0": true,
   "C-U1E1C0R1": true,
   "D-U1E0C1R1": false,
   "B-U0E0C0R1": false,
   "A-U1E0C0R0": true,
   "C-U0E1C0R0": false,
   "D-U0E1C1R1": true
  },
  "chequeos": [
   "B-U0E0C1R0",
   "C-U1E1C0R1"
  ],
  "explicacion": "C-U0E1C0R0",
  "repasoPiloto": [
   "A-U1E1C1R0",
   "D-U1E0C1R1",
   "B-U0E0C0R1",
   "C-U0E1C0R0"
  ]
 },
 "B2-4b": {
  "bloque": 2,
  "base": 4,
  "version": "b",
  "orden": [
   "D-U0E1C1R1",
   "C-U0E1C0R0",
   "A-U1E0C0R0",
   "B-U0E0C0R1",
   "D-U1E0C1R1",
   "C-U1E1C0R1",
   "B-U0E0C1R0",
   "A-U1E1C1R0"
  ],
  "efectualPrimero": {
   "A-U1E1C1R0": true,
   "B-U0E0C1R0": false,
   "C-U1E1C0R1": false,
   "D-U1E0C1R1": true,
   "B-U0E0C0R1": true,
   "A-U1E0C0R0": false,
   "C-U0E1C0R0": true,
   "D-U0E1C1R1": false
  },
  "chequeos": [
   "D-U0E1C1R1",
   "A-U1E0C0R0"
  ],
  "explicacion": "B-U0E0C0R1",
  "repasoPiloto": [
   "D-U0E1C1R1",
   "A-U1E0C0R0",
   "C-U1E1C0R1",
   "B-U0E0C1R0"
  ]
 }
};

// ======================================================================
// FUNCIONES PARA EJECUTAR
// ======================================================================
function crearPiloto() { crear_('piloto'); }
function crearEncuestaPrincipal() { crear_('principal'); }

function reiniciarCreacion() {
  var props = PropertiesService.getScriptProperties();
  ['piloto', 'principal'].forEach(function (m) { props.deleteProperty('PROG_' + m); });
  Logger.log('Listo. La próxima ejecución de crearPiloto / crearEncuestaPrincipal empieza de cero.');
}

function verEnlaces() {
  var props = PropertiesService.getScriptProperties();
  ['principal', 'piloto'].forEach(function (modo) {
    var etiqueta = modo === 'piloto' ? 'PILOTO' : 'REAL';
    Logger.log('================ ' + etiqueta + ' ================');
    var prog = props.getProperty('PROG_' + modo);
    if (prog) {
      var p = JSON.parse(prog);
      Logger.log('Creación en curso: ' + Object.keys(p.hechos).length + ' de ' + Object.keys(VERSIONES).length +
                 ' formularios. Vuelve a ejecutar ' + (modo === 'piloto' ? 'crearPiloto' : 'crearEncuestaPrincipal') + '.');
    }
    var urls = JSON.parse(props.getProperty('URLS_' + modo) || '{}');
    if (Object.keys(urls).length === 0) { Logger.log('Sin formularios activos.'); return; }
    Logger.log('Activa desde: ' + props.getProperty('FECHA_' + modo) + ' (' + Object.keys(urls).length + ' formularios)');
    Logger.log('Hoja de respuestas: ' + props.getProperty('HOJA_' + modo));
    Logger.log('Enlaces abiertos: ' + (props.getProperty('ASIGNADOS_' + modo) || '0'));
    Logger.log('Enlace para enviar: la URL de la aplicación web (Implementar → Gestionar implementaciones)' +
               (modo === 'piloto' ? ' + ?modo=piloto' : '') + '.');
  });
}

// ======================================================================
// CREACIÓN (por lotes, para no pasar el límite de 6 minutos)
// ======================================================================
function crear_(modo) {
  var t0 = Date.now();
  var piloto = modo === 'piloto';
  var prefijo = piloto ? '[PILOTO] ' : '[REAL] ';
  var props = PropertiesService.getScriptProperties();
  var prog = JSON.parse(props.getProperty('PROG_' + modo) || 'null');
  if (!prog) {
    var fecha = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    var ss = SpreadsheetApp.create(prefijo + 'Respuestas v3 – Mercadeo emprendedor (' + fecha + ')');
    prog = { hoja: ss.getId(), fecha: fecha, hechos: {} };
    props.setProperty('PROG_' + modo, JSON.stringify(prog));
    Logger.log('Nueva hoja de respuestas: ' + ss.getUrl());
  } else {
    Logger.log('Continuando la creación iniciada el ' + prog.fecha + ' (' + Object.keys(prog.hechos).length + ' formularios ya creados).');
  }

  var nombres = Object.keys(VERSIONES);
  for (var n = 0; n < nombres.length; n++) {
    var lab = nombres[n];
    if (prog.hechos[lab]) continue;
    if (Date.now() - t0 > LIMITE_MS) {
      var faltan = nombres.filter(function (k) { return !prog.hechos[k]; }).length;
      Logger.log('⏸ Faltan ' + faltan + ' formularios. Vuelve a ejecutar ' + (piloto ? 'crearPiloto' : 'crearEncuestaPrincipal') +
                 ' para continuar. Los enlaces todavía NO están activos.');
      return;
    }
    var form = crearFormulario_(lab, VERSIONES[lab], piloto, prefijo, prog.fecha);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, prog.hoja);
    try { form.setPublished(true); } catch (err) { /* versiones antiguas de FormApp */ }
    form.setAcceptingResponses(true);
    var acceso = abrirAResponderCualquiera_(form);
    if (!acceso.ok) {
      prog.sinAcceso = (prog.sinAcceso || 0) + 1;
      Logger.log('⚠ ' + lab + ': no se pudo abrir a cualquier persona con el enlace → ' + acceso.detalle);
    }
    prog.hechos[lab] = { id: form.getId(), url: form.getPublishedUrl() };
    props.setProperty('PROG_' + modo, JSON.stringify(prog));
    Logger.log(prefijo + lab + ' creado (' + Object.keys(prog.hechos).length + '/' + nombres.length + ')');
  }
  finalizar_(modo, prog);
}

function finalizar_(modo, prog) {
  var piloto = modo === 'piloto';
  var props = PropertiesService.getScriptProperties();
  var urls = {}, ids = {}, idsLista = [];
  Object.keys(VERSIONES).forEach(function (lab) {
    urls[lab] = prog.hechos[lab].url; ids[prog.hechos[lab].id] = lab; idsLista.push(prog.hechos[lab].id);
  });
  renombrarPestanas_(prog.hoja, ids);
  var hoja = SpreadsheetApp.openById(prog.hoja);
  var claves = [['Modo', 'Formulario', 'Bloque', 'Base', 'Version', 'Orden', 'ID_vineta', 'Historia', 'Familia',
                 'X1_Incertidumbre', 'X2_Escasez', 'X3_Compromiso', 'X4_Reversibilidad',
                 'EffectualOptionFirst', 'Texto_opcion_efectual_Y1', 'Texto_opcion_causal_Y0',
                 'Chequeo_manipulacion', 'Explicacion_abierta', 'Repaso_piloto']];
  Object.keys(VERSIONES).forEach(function (lab) {
    var cfg = VERSIONES[lab];
    cfg.orden.forEach(function (id, i) {
      var v = VINETAS[id];
      claves.push([modo, lab, cfg.bloque, cfg.base, cfg.version, i + 1, id, v.historia, v.familia,
                   v.x1, v.x2, v.x3, v.x4, cfg.efectualPrimero[id] ? 1 : 0, v.efectual, v.causal,
                   (!piloto && cfg.chequeos.indexOf(id) >= 0) || (piloto && cfg.repasoPiloto.indexOf(id) >= 0) ? 1 : 0,
                   id === cfg.explicacion ? 1 : 0, piloto && cfg.repasoPiloto.indexOf(id) >= 0 ? 1 : 0]);
    });
  });
  var hc = hoja.getSheetByName('Clave') || hoja.insertSheet('Clave');
  hc.clear(); hc.getRange(1, 1, claves.length, claves[0].length).setValues(claves); hc.setFrozenRows(1);
  var hl = hoja.getSheetByName('Enlaces') || hoja.insertSheet('Enlaces');
  var filas = [['Version', 'URL para responder (solo respaldo)']];
  for (var k in urls) filas.push([k, urls[k]]);
  hl.clear(); hl.getRange(1, 1, filas.length, 2).setValues(filas);

  props.setProperty('URLS_' + modo, JSON.stringify(urls));
  props.setProperty('FORMS_' + modo, JSON.stringify(idsLista));
  props.setProperty('HOJA_' + modo, hoja.getUrl());
  props.setProperty('FECHA_' + modo, prog.fecha);
  props.setProperty('SECUENCIA_' + modo, '[]');
  props.setProperty('ASIGNADOS_' + modo, '0');
  props.deleteProperty('PROG_' + modo);
  ['URLS', 'SECUENCIA', 'ASIGNADOS'].forEach(function (p) { props.deleteProperty(p); });

  var cerrados = cerrarFormulariosAnteriores_(modo, idsLista);
  Logger.log('✅ ' + (piloto ? 'PILOTO' : 'ENCUESTA REAL') + ' lista: ' + idsLista.length + ' formularios activos. Formularios anteriores cerrados: ' + cerrados);
  if (prog.sinAcceso) Logger.log('⚠⚠ ' + prog.sinAcceso + ' formularios solo aceptan respuestas de cuentas de tu organización. ' +
    'Ejecuta abrirAccesoPublico(); si sigue fallando, crea la encuesta con una cuenta Gmail.');
  Logger.log('Hoja de respuestas: ' + hoja.getUrl());
  Logger.log('Siguiente paso: Implementar → Gestionar implementaciones → editar → Versión "Nueva versión" → Implementar.');
}

function crearFormulario_(lab, cfg, piloto, prefijo, fecha) {
  var form = FormApp.create(prefijo + TITULO + ' [' + lab + '] ' + fecha);
  form.setTitle(TITULO);
  configurarFormulario_(form);
  seccionConsentimiento_(form);
  seccionInstrucciones_(form);
  for (var i = 0; i < cfg.orden.length; i++) {
    var id = cfg.orden[i];
    seccionVineta_(form, i + 1, VINETAS[id], cfg.efectualPrimero[id], id === cfg.explicacion);
    if (i === 3) seccionAtencion_(form);
  }
  var repaso = piloto ? cfg.repasoPiloto : cfg.chequeos;
  form.addPageBreakItem().setTitle('Una mirada más a algunas situaciones')
    .setHelpText('Ya terminaste las ' + cfg.orden.length + ' decisiones. Ahora te mostraremos de nuevo ' +
                 (repaso.length === 2 ? 'dos' : 'cuatro') + ' de las situaciones para hacerte unas preguntas sobre ellas.');
  repaso.forEach(function (id, j) {
    seccionRepaso_(form, cfg.orden.indexOf(id) + 1, VINETAS[id], j === 0 && repaso.length > 0, piloto);
  });
  seccionCierre_(form);
  seccionPerfil_(form);
  seccionComentarios_(form);
  return form;
}

// Cierra los formularios de este estudio que ya no están vigentes (no los borra).
function cerrarFormulariosAnteriores_(modo, idsNuevos) {
  var cerrados = 0, vistos = {};
  TITULOS_ESTUDIO.forEach(function (t) {
    var it;
    try {
      it = DriveApp.searchFiles("mimeType = 'application/vnd.google-apps.form' and trashed = false and title contains '" + t.replace(/'/g, "\\'") + "'");
    } catch (err) { Logger.log('No se pudo buscar en Drive: ' + err); return; }
    while (it.hasNext()) {
      var f = it.next(), id = f.getId();
      if (vistos[id] || idsNuevos.indexOf(id) >= 0) continue;
      vistos[id] = true;
      var nombre = f.getName();
      var esPiloto = nombre.indexOf('[PILOTO]') === 0, esReal = nombre.indexOf('[REAL]') === 0;
      var esViejo = !esPiloto && !esReal;
      var mismoModo = (modo === 'piloto' && esPiloto) || (modo === 'principal' && esReal);
      if (!(mismoModo || esViejo)) continue;
      try {
        var form = FormApp.openById(id);
        if (form.isAcceptingResponses()) {
          form.setCustomClosedFormMessage('Esta versión de la encuesta ya no está activa. Escribe a ' + CONTACTO + ' para obtener el enlace vigente.');
          form.setAcceptingResponses(false);
          cerrados++;
          Logger.log('   cerrado: ' + nombre);
        }
      } catch (err) { Logger.log('   no se pudo cerrar ' + nombre + ': ' + err); }
    }
  });
  return cerrados;
}

function renombrarPestanas_(idHoja, ids) {
  SpreadsheetApp.flush();
  var ss = SpreadsheetApp.openById(idHoja);
  ss.getSheets().forEach(function (sh) {
    try {
      var urlForm = sh.getFormUrl();
      if (!urlForm) return;
      var etiqueta = ids[FormApp.openByUrl(urlForm).getId()];
      if (etiqueta) sh.setName('Resp ' + etiqueta);
    } catch (err) { Logger.log('No se pudo renombrar una pestaña: ' + err); }
  });
}

// ======================================================================
// CONTENIDO DEL FORMULARIO
// ======================================================================
function configurarFormulario_(form) {
  form.setDescription(
    'Estudio académico de la ' + RESPONSABLE + ' sobre cómo quienes toman decisiones en micro y pequeñas empresas ' +
    'evalúan distintas situaciones comerciales y de mercadeo. Tiempo estimado: 12 a 15 minutos.');
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setProgressBar(true);
  form.setShuffleQuestions(false);
  form.setConfirmationMessage(
    'Muchas gracias por tu participación.\n\n' +
    'Este estudio analiza cómo distintos niveles de información de mercado, recursos disponibles, compromisos de aliados ' +
    'y facilidad para revertir decisiones influyen en que los emprendedores prefieran iniciar con planificación y análisis ' +
    '(lógica causal) o con pruebas pequeñas y adaptación rápida (lógica efectual). Las situaciones eran hipotéticas y se ' +
    'construyeron combinando esos cuatro elementos.\n\n' +
    'Como no pedimos datos que te identifiquen, no es posible ubicar ni retirar una respuesta ya enviada. ' +
    'Si tienes preguntas sobre el estudio o sus resultados, escribe a ' + CONTACTO + '.');
}

function filtro_(form, titulo, si, no) {
  var c = form.addMultipleChoiceItem().setTitle(titulo).setRequired(true);
  c.setChoices([c.createChoice(si, FormApp.PageNavigationType.CONTINUE),
                c.createChoice(no, FormApp.PageNavigationType.SUBMIT)]);
}

// ---------- Sección 1: consentimiento informado y filtros F1–F4
function seccionConsentimiento_(form) {
  var texto =
    'Responsable: ' + RESPONSABLE + '. Contacto del investigador: ' + CONTACTO + '.\n\n' +
    'Este estudio académico analiza cómo quienes toman decisiones en micro y pequeñas empresas evalúan distintas ' +
    'situaciones comerciales y de mercadeo. Responder el cuestionario toma aproximadamente entre 12 y 15 minutos.\n\n' +
    '• Tu participación es completamente voluntaria y puedes retirarte en cualquier momento sin consecuencia alguna. ' +
    'Si cierras el cuestionario antes de enviarlo, no se guarda ninguna de tus respuestas.\n' +
    '• No pedimos tu nombre, documento, correo ni datos financieros confidenciales, y ninguna persona o empresa será ' +
    'identificada. La información se analizará de forma agregada y solo con fines científicos y académicos.\n' +
    '• Tratamiento de datos: conforme a la Ley 1581 de 2012. ' + CONSERVACION + '\n' +
    '• ' + INCENTIVO + '\n' +
    (COMITE_ETICA ? '• Este estudio cuenta con el aval de: ' + COMITE_ETICA + '.\n' : '') +
    '• Las situaciones que leerás son hipotéticas y no implican riesgos conocidos.';
  form.addSectionHeaderItem().setTitle('Consentimiento informado').setHelpText(texto);
  filtro_(form, '¿Aceptas participar voluntariamente en este estudio bajo las condiciones descritas?', 'Sí, acepto', 'No acepto');
  // En Google Forms solo una pregunta por página puede decidir a dónde se va; por eso cada filtro va en su página.
  form.addPageBreakItem().setTitle('Requisitos para participar (1 de 3)');
  filtro_(form, '¿Tienes 18 años de edad o más?', 'Sí', 'No');
  form.addPageBreakItem().setTitle('Requisitos para participar (2 de 3)');
  filtro_(form, '¿Estás vinculado(a) actualmente como fundador(a), propietario(a), socio(a), gerente o responsable de ventas/mercadeo en una micro o pequeña empresa activa (hasta 50 trabajadores)?', 'Sí', 'No');
  form.addPageBreakItem().setTitle('Requisitos para participar (3 de 3)');
  filtro_(form, 'Durante los últimos 12 meses, ¿participaste directamente en alguna decisión relacionada con ventas, precios, canales, promoción o lanzamiento de productos/servicios?', 'Sí', 'No');
}

// ---------- Sección 3: instrucciones
function seccionInstrucciones_(form) {
  form.addPageBreakItem().setTitle('Instrucciones').setHelpText(
    'A continuación leerás 8 situaciones empresariales breves. En cada una deberás imaginar que eres la persona ' +
    'responsable de tomar la decisión comercial del negocio descrito. Por favor ten en cuenta estas cuatro indicaciones:\n\n' +
    '1. Cada escenario es independiente: evalúa cada caso únicamente con la información que allí se presenta. ' +
    'Algunos negocios aparecen dos veces, con datos distintos; responde cada vez según los datos de esa situación.\n' +
    '2. No existen respuestas correctas ni incorrectas: nos interesa conocer tu criterio práctico como tomador(a) de decisiones.\n' +
    '3. Elige la acción inicial: selecciona qué acción ejecutarías PRIMERO. Elegir una opción como primer paso no ' +
    'significa que la otra acción nunca pueda realizarse más adelante.\n' +
    '4. Lectura atenta: lee cada situación completa antes de marcar tu elección.');
}

// ---------- Sección 4: viñetas (relato, elección, confianza) y R1 en la viñeta asignada
function seccionVineta_(form, orden, v, efectualPrimero, conExplicacion) {
  form.addPageBreakItem().setTitle('Situación ' + orden + ' de 8').setHelpText(v.texto);
  var opciones = efectualPrimero ? [v.efectual, v.causal] : [v.causal, v.efectual];
  form.addMultipleChoiceItem().setTitle('¿Cuál acción ejecutarías PRIMERO? (Situación ' + orden + ')')
    .setChoiceValues(opciones).setRequired(true);
  form.addScaleItem().setTitle('¿Qué tan seguro(a) estás de que tomarías esta acción primero? (Situación ' + orden + ')')
    .setHelpText('1 = Nada seguro/a · 4 = Moderadamente seguro/a · 7 = Totalmente seguro/a')
    .setBounds(1, 7).setLabels('Nada seguro/a', 'Totalmente seguro/a').setRequired(true);
  if (conExplicacion) {
    form.addParagraphTextItem()
      .setTitle('Pensando en la situación que acabas de evaluar, explica brevemente en dos o tres líneas por qué elegiste esa acción como primer paso. (Situación ' + orden + ')')
      .setRequired(true)
      .setValidation(FormApp.createParagraphTextValidation().requireTextLengthLessThanOrEqualTo(600)
        .setHelpText('Máximo 600 caracteres.').build());
  }
}

// Pregunta de atención (instrucción explícita), a mitad de las situaciones
function seccionAtencion_(form) {
  form.addPageBreakItem().setTitle('Una pregunta rápida');
  form.addMultipleChoiceItem()
    .setTitle('Para comprobar que estás leyendo con atención, en esta pregunta marca la opción «Casi siempre».')
    .setChoiceValues(['Nunca', 'Casi nunca', 'A veces', 'Casi siempre', 'Siempre']).setRequired(true);
}

// Chequeos al final: se vuelve a mostrar la situación y se pregunta por los cuatro factores
// (la escasez se pregunta por separado para dinero y tiempo). En el piloto, antes de los
// chequeos va una pregunta abierta neutral y después el realismo de esa situación.
function seccionRepaso_(form, orden, v, primero, piloto) {
  form.addPageBreakItem().setTitle('De nuevo, la situación ' + orden)
    .setHelpText(v.texto + '\n\nResponde pensando en esta situación.');
  if (piloto) {
    form.addParagraphTextItem()
      .setTitle('Con tus propias palabras, cuéntanos qué entendiste de esta situación. (Situación ' + orden + ')')
      .setHelpText('Una o dos frases.').setRequired(true);
  }
  var items = [
    ['En esta situación, ¿qué tan predecible era la demanda de los clientes?', 'Nada predecible', 'Muy predecible'],
    ['¿Qué tan limitado era el dinero disponible para la campaña?', 'Nada limitado', 'Extremadamente limitado'],
    ['¿Qué tan limitado era el tiempo disponible de la persona a cargo?', 'Nada limitado', 'Extremadamente limitado'],
    ['¿Qué tan concreto era el compromiso asumido por un aliado en esta situación?', 'Ningún aporte concreto', 'Compromiso muy concreto'],
    ['Si la empresa suspendiera la campaña al terminar la primera semana, ¿qué tan fácil sería evitar los costos de las semanas restantes?', 'Muy difícil', 'Muy fácil']];
  items.forEach(function (it) {
    form.addScaleItem().setTitle(it[0] + ' (Situación ' + orden + ')').setBounds(1, 7).setLabels(it[1], it[2]).setRequired(true);
  });
  if (piloto) {
    form.addScaleItem().setTitle('¿Qué tan realista te parece esta situación para un negocio de la región? (Situación ' + orden + ')')
      .setBounds(1, 7).setLabels('Nada realista', 'Muy realista').setRequired(true);
  }
}

// ---------- Sección 6.1: realismo global
function seccionCierre_(form) {
  form.addPageBreakItem().setTitle('Sobre el cuestionario');
  form.addScaleItem().setTitle('En general, ¿qué tan realistas te parecieron las situaciones empresariales presentadas en este cuestionario?')
    .setBounds(1, 7).setLabels('Nada realistas', 'Muy realistas').setRequired(true);
}

// ---------- Sección 2 (ahora al final): perfil del participante y de la empresa
function seccionPerfil_(form) {
  form.addPageBreakItem().setTitle('Sobre ti y tu empresa')
    .setHelpText('Para terminar, algunos datos generales para describir a quienes participaron.');
  form.addMultipleChoiceItem().setTitle('Rol principal en la empresa').setRequired(true)
    .setChoiceValues(['Fundador(a)/Propietario(a)', 'Socio(a)', 'Gerente general', 'Responsable comercial/mercadeo', 'Otro']);
  form.addMultipleChoiceItem().setTitle('Años de experiencia emprendedora o directiva').setRequired(true)
    .setChoiceValues(['Menos de 1 año', '1 a 3 años', '4 a 7 años', '8 a 15 años', 'Más de 15 años']);
  form.addMultipleChoiceItem().setTitle('Nivel de autonomía en decisiones de mercadeo').setRequired(true)
    .setChoiceValues(['Decido directamente', 'Decido en conjunto con socios', 'Propongo y ejecuto con aprobación']);
  form.addMultipleChoiceItem().setTitle('Formación previa en administración, negocios o mercadeo').setRequired(true)
    .setChoiceValues(['Ninguna', 'Cursos cortos/talleres', 'Técnica/tecnológica', 'Universitaria o posgrado']);
  form.addMultipleChoiceItem().setTitle('Antigüedad de la empresa actual').setRequired(true)
    .setChoiceValues(['Menos de 1 año', '1 a 3 años', '4 a 6 años', '7 a 10 años', 'Más de 10 años']);
  form.addMultipleChoiceItem().setTitle('Número total de trabajadores (incluyendo socios activos)').setRequired(true)
    .setChoiceValues(['1 (solo fundador)', '2 a 5', '6 a 10', '11 a 50']);
  form.addMultipleChoiceItem().setTitle('Sector económico principal').setRequired(true)
    .setChoiceValues(['Alimentos/gastronomía', 'Confección/moda', 'Comercio', 'Servicios', 'Turismo', 'Agroindustria', 'Otro']);
  form.addMultipleChoiceItem().setTitle('Tipo de clientes principales').setRequired(true)
    .setChoiceValues(['Consumidor final (B2C)', 'Otras empresas (B2B)', 'Mixto']);
  form.addMultipleChoiceItem().setTitle('Tipo de oferta principal').setRequired(true)
    .setChoiceValues(['Producto físico', 'Servicio', 'Ambos']);
  form.addMultipleChoiceItem().setTitle('En el último año, ¿la empresa lanzó un producto o servicio nuevo?').setRequired(true)
    .setChoiceValues(['Sí', 'No']);
  form.addMultipleChoiceItem().setTitle('En el último año, ¿la empresa empezó a venderle a un nuevo segmento de clientes?').setRequired(true)
    .setChoiceValues(['Sí', 'No']);
}

// ---------- Sección 6.2: comentarios (el debriefing va en el mensaje de confirmación)
function seccionComentarios_(form) {
  form.addParagraphTextItem()
    .setTitle('¿Deseas agregar algún comentario sobre las situaciones evaluadas o sobre cómo tomas decisiones comerciales en tu empresa? (opcional)')
    .setRequired(false);
}

// ======================================================================
// ACCESO DE LOS PARTICIPANTES A LOS FORMULARIOS
// Desde 2026, los formularios creados por código quedan publicados solo para quien Google
// decida por defecto (en cuentas institucionales, normalmente solo el dominio). Aquí se agrega
// explícitamente el permiso de respuesta "Cualquier persona con el enlace" (Drive: view=published,
// role=reader, type=anyone) y, en formularios antiguos, se quita "Restringir a usuarios del dominio".
// ======================================================================
function abrirAResponderCualquiera_(form) {
  var id = form.getId();
  try { form.setRequireLogin(false); } catch (err) { /* solo existe en cuentas institucionales */ }
  try {
    if (typeof form.supportsAdvancedResponderPermissions === 'function' && !form.supportsAdvancedResponderPermissions()) {
      return { ok: true, detalle: 'formulario antiguo: abierto con setRequireLogin(false)' };
    }
  } catch (err) { }
  var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/permissions?supportsAllDrives=true', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: JSON.stringify({ type: 'anyone', role: 'reader', view: 'published' })
  });
  var code = r.getResponseCode();
  if (code >= 200 && code < 300) return { ok: true };
  var txt = r.getContentText();
  var pista = /domain|dominio|outside|fuera|publishOut|cannotShare|teamDrive/i.test(txt)
    ? ' (La cuenta no permite compartir fuera de la organización: crea la encuesta con una cuenta Gmail.)' : '';
  return { ok: false, detalle: 'HTTP ' + code + ' ' + txt.replace(/\s+/g, ' ').slice(0, 250) + pista };
}

// Revisa si un formulario acepta respuestas de cualquier persona con el enlace.
function aceptaCualquiera_(id) {
  var r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id +
    '/permissions?supportsAllDrives=true&includePermissionsForView=published&fields=permissions(type,role,view)', {
      muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
  if (r.getResponseCode() !== 200) return null;
  var perms = JSON.parse(r.getContentText()).permissions || [];
  return perms.some(function (x) { return x.type === 'anyone' && x.role === 'reader' && x.view === 'published'; });
}

// EJECUTAR si ya creaste los formularios y la gente de otra cuenta no puede abrirlos:
// abre (y verifica) el acceso de todos los formularios activos, sin volver a crearlos.
function abrirAccesoPublico() {
  var props = PropertiesService.getScriptProperties();
  ['principal', 'piloto'].forEach(function (modo) {
    var ids = JSON.parse(props.getProperty('FORMS_' + modo) || '[]');
    if (!ids.length) return;
    var bien = 0, mal = [];
    ids.forEach(function (id) {
      var form = FormApp.openById(id);
      var res = abrirAResponderCualquiera_(form);
      var ok = res.ok && aceptaCualquiera_(id) !== false;
      if (ok) bien++; else mal.push(form.getTitle() + ' → ' + (res.detalle || 'sin permiso público'));
    });
    Logger.log((modo === 'piloto' ? 'PILOTO' : 'REAL') + ': ' + bien + ' de ' + ids.length + ' formularios abiertos a cualquier persona con el enlace.');
    mal.forEach(function (m) { Logger.log('   ⚠ ' + m); });
  });
}

// ======================================================================
// ENLACE ÚNICO CON ASIGNACIÓN ALEATORIA (aplicación web)
//   .../exec                       → página de bienvenida con botón (encuesta REAL)
//   .../exec?modo=piloto           → lo mismo para el PILOTO
//   .../exec?formato=json[&modo=…] → {"ok":true,"url":"…"}: lo usa la página enlace_encuesta.html
//                                    para abrir el formulario sin ventanas emergentes.
// Bloques permutados: en cada ronda de 16 asignaciones, cada formulario sale una vez.
// ======================================================================
function asignar_(modo) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var props = PropertiesService.getScriptProperties();
    var urls = JSON.parse(props.getProperty('URLS_' + modo) || '{}');
    var claves = Object.keys(urls);
    if (claves.length === 0) {
      var otro = JSON.parse(props.getProperty('URLS_' + (modo === 'piloto' ? 'principal' : 'piloto')) || '{}');
      var pista = Object.keys(otro).length ? (modo === 'piloto' ? ' La encuesta real sí está activa: usa el enlace sin «?modo=piloto».'
                                                                : ' El piloto sí está activo: agrega «?modo=piloto» al final del enlace.') : '';
      return { ok: false, mensaje: (modo === 'piloto' ? 'El piloto' : 'La encuesta') + ' aún no está disponible.' + pista };
    }
    var secuencia = JSON.parse(props.getProperty('SECUENCIA_' + modo) || '[]').filter(function (k) { return urls[k]; });
    if (secuencia.length === 0) {
      secuencia = claves.slice();
      for (var i = secuencia.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = secuencia[i]; secuencia[i] = secuencia[j]; secuencia[j] = t;
      }
    }
    var elegido = secuencia.shift();
    props.setProperty('SECUENCIA_' + modo, JSON.stringify(secuencia));
    props.setProperty('ASIGNADOS_' + modo, String(Number(props.getProperty('ASIGNADOS_' + modo) || '0') + 1));
    return { ok: true, url: urls[elegido], version: elegido };
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  var modo = String(p.modo || '').toLowerCase() === 'piloto' ? 'piloto' : 'principal';
  var res = asignar_(modo);
  if (String(p.formato || '').toLowerCase() === 'json') {
    return ContentService.createTextOutput(JSON.stringify({ ok: res.ok, url: res.url || null, mensaje: res.mensaje || null }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  // Página de bienvenida: Chrome bloquea que una página de Apps Script cambie de dirección sola
  // (lo trata como ventana emergente), pero permite abrir el enlace cuando la persona toca el botón.
  var cuerpo = res.ok
    ? '<h1>Encuesta sobre decisiones de mercadeo</h1>' +
      '<p>Universidad Nacional de Colombia, Sede La Paz. Toma entre 12 y 15 minutos.</p>' +
      '<p><a class="btn" href="' + res.url + '" target="_top">Comenzar la encuesta</a></p>'
    : '<p>' + res.mensaje + '</p>';
  var html = '<!doctype html><html><head><base target="_top"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<style>body{font-family:Arial,sans-serif;padding:32px 20px;text-align:center;color:#1f2937}h1{font-size:22px}' +
    '.btn{display:inline-block;margin-top:12px;padding:14px 28px;background:#0f766e;color:#fff;border-radius:10px;' +
    'text-decoration:none;font-size:18px;font-weight:bold}</style></head><body>' + cuerpo + '</body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Encuesta de decisiones de mercadeo')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ======================================================================
// DIAGNÓSTICO: ¿dónde quedaron las respuestas?
// Pega esta función al final del script de la encuesta, selecciónala en la barra
// de arriba (revisarRespuestas) y pulsa «Ejecutar». Luego abre «Registro de ejecución».
// No modifica nada: solo lee los formularios y las hojas.
// ======================================================================
function revisarRespuestas() {
  var props = PropertiesService.getScriptProperties();
  var actual = { REAL: props.getProperty('HOJA_principal') || '', PILOTO: props.getProperty('HOJA_piloto') || '' };
  var vistos = {}, cacheFilas = {}, total = { REAL: 0, PILOTO: 0, OTRO: 0 }, fuera = 0, sinHoja = 0, desfase = 0;

  // Filas de respuestas por formulario dentro de una hoja de cálculo (una pestaña por formulario)
  function filasPorFormulario(idHoja) {
    if (cacheFilas[idHoja]) return cacheFilas[idHoja];
    var m = {};
    try {
      SpreadsheetApp.openById(idHoja).getSheets().forEach(function (sh) {
        var u = sh.getFormUrl();
        if (!u) return;
        try { m[FormApp.openByUrl(u).getId()] = { filas: Math.max(sh.getLastRow() - 1, 0), pestana: sh.getName() }; } catch (e) {}
      });
    } catch (e) {}
    return (cacheFilas[idHoja] = m);
  }

  Logger.log('Hoja REAL vigente:   ' + (actual.REAL || '(no registrada)'));
  Logger.log('Hoja PILOTO vigente: ' + (actual.PILOTO || '(no registrada)'));
  Logger.log('--------------------------------------------------------------');

  TITULOS_ESTUDIO.forEach(function (t) {
    var it = DriveApp.searchFiles("mimeType = 'application/vnd.google-apps.form' and trashed = false and title contains '" +
                                  t.replace(/'/g, "\\'") + "'");
    while (it.hasNext()) {
      var f = it.next(), id = f.getId();
      if (vistos[id]) continue;
      vistos[id] = true;
      var nombre = f.getName();
      var tipo = nombre.indexOf('[REAL]') === 0 ? 'REAL' : nombre.indexOf('[PILOTO]') === 0 ? 'PILOTO' : 'OTRO';
      var form = FormApp.openById(id);
      var resp = form.getResponses();
      var n = resp.length;
      total[tipo] += n;
      var ultima = n ? Utilities.formatDate(resp[n - 1].getTimestamp(), 'America/Bogota', 'yyyy-MM-dd HH:mm') : '—';
      var abierto = form.isAcceptingResponses() ? 'ABIERTO' : 'cerrado';

      var destino = '', hojaTxt = '(sin hoja vinculada)', filasTxt = '';
      try { destino = form.getDestinationId(); } catch (e) {}
      if (destino) {
        var esVigente = actual[tipo] && actual[tipo].indexOf(destino) >= 0;
        var info = filasPorFormulario(destino)[id];
        hojaTxt = esVigente ? 'hoja vigente' : 'OTRA hoja: https://docs.google.com/spreadsheets/d/' + destino;
        filasTxt = info ? ' | pestaña «' + info.pestana + '»: ' + info.filas + ' filas' : ' | pestaña no encontrada';
        if (!esVigente && n) fuera += n;
        if (info && info.filas < n) desfase += n - info.filas;
      } else if (n) { sinHoja += n; }

      Logger.log(nombre + '\n   ' + abierto + ' | ' + n + ' respuestas (última: ' + ultima + ') | ' + hojaTxt + filasTxt);
    }
  });

  Logger.log('--------------------------------------------------------------');
  Logger.log('Total de respuestas guardadas en los formularios → REAL: ' + total.REAL + ' | PILOTO: ' + total.PILOTO +
             ' | sin etiqueta (versiones viejas): ' + total.OTRO);
  if (fuera) Logger.log('⚠ ' + fuera + ' respuestas están en una hoja que NO es la vigente (abre el enlace «OTRA hoja» de arriba).');
  if (sinHoja) Logger.log('⚠ ' + sinHoja + ' respuestas están en formularios sin hoja vinculada (míralas en la pestaña «Respuestas» del formulario).');
  if (desfase) Logger.log('⚠ ' + desfase + ' respuestas están en el formulario pero no en su pestaña (¿se borraron filas?). ' +
                          'En el formulario: Respuestas → ⋮ → «Desvincular» y volver a «Vincular con Hojas de cálculo».');
  if (!fuera && !sinHoja && !desfase) Logger.log('✅ Todas las respuestas recibidas están en la hoja vigente. ' +
    'Si alguien dice que respondió y no aparece, Google nunca recibió su envío (no llegó a pulsar «Enviar»).');
}
