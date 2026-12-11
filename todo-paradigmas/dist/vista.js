"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatearEstadisticas = exports.formatearOpciones = exports.formatearMenu = exports.vencimientoTexto = exports.fechaHora = exports.fechaCorta = exports.ESTRELLAS = exports.SIN_DATOS = void 0;
/**
 * Helpers de presentación: fechas, menús y estadísticas. No contiene reglas de negocio.
 * El formato de cada tarea está en las subclases de Formateador.
 * @module vista
 */
const utilidades_1 = require("./utilidades");
/** Texto que se muestra cuando un atributo no tiene valor. */
exports.SIN_DATOS = 'Sin datos';
/** Representación con estrellas de cada dificultad. */
exports.ESTRELLAS = (0, utilidades_1.congelar)({
    'Fácil': '★☆☆',
    'Medio': '★★☆',
    'Difícil': '★★★',
});
/**
 * Rellena un número con cero a la izquierda hasta dos dígitos.
 * @param n Número a formatear.
 * @returns Texto de dos dígitos.
 */
const dosDigitos = (n) => String(n).padStart(2, '0');
/**
 * Fecha en formato AAAA-MM-DD, en hora local.
 * @param f Fecha.
 * @returns Fecha formateada.
 */
const fechaCorta = (f) => `${f.getFullYear()}-${dosDigitos(f.getMonth() + 1)}-${dosDigitos(f.getDate())}`;
exports.fechaCorta = fechaCorta;
/**
 * Fecha y hora en formato AAAA-MM-DD HH:MM, en hora local.
 * @param f Fecha.
 * @returns Fecha y hora formateadas.
 */
const fechaHora = (f) => `${(0, exports.fechaCorta)(f)} ${dosDigitos(f.getHours())}:${dosDigitos(f.getMinutes())}`;
exports.fechaHora = fechaHora;
/**
 * Texto del vencimiento de una tarea, o "Sin datos".
 * @param t Tarea.
 * @returns Fecha o texto.
 */
const vencimientoTexto = (t) => t.vencimiento === null ? exports.SIN_DATOS : (0, exports.fechaCorta)(t.vencimiento);
exports.vencimientoTexto = vencimientoTexto;
/**
 * Bloque de menú con título y opciones.
 * @param titulo Título del menú.
 * @param opciones Líneas de opciones.
 * @returns Texto del menú.
 */
const formatearMenu = (titulo, opciones) => `\n===== ${titulo} =====\n${opciones.join('\n')}`;
exports.formatearMenu = formatearMenu;
/**
 * Opciones en una línea, numeradas desde 1.
 * @param opciones Textos de las opciones.
 * @returns Opciones numeradas en una línea.
 */
const formatearOpciones = (opciones) => opciones.map((o, i) => `${i + 1}) ${o}`).join('  ');
exports.formatearOpciones = formatearOpciones;
/**
 * Bloque de distribución con título y una línea por valor.
 * @param titulo Título del bloque.
 * @param filas Distribución a mostrar.
 * @returns Texto del bloque.
 */
const formatearDistribucion = (titulo, filas) => [`-- ${titulo} --`, ...filas.map((f) => `${f.valor}: ${f.cantidad} (${f.porcentaje}%)`)].join('\n');
/**
 * Resumen estadístico completo.
 * @param e Estadísticas a mostrar.
 * @returns Texto del resumen.
 */
const formatearEstadisticas = (e) => [
    `Total de tareas: ${e.total}`,
    formatearDistribucion('Por estado', e.porEstado),
    formatearDistribucion('Por dificultad', e.porDificultad),
].join('\n');
exports.formatearEstadisticas = formatearEstadisticas;
