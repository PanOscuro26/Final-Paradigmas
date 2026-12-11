/**
 * Helpers de presentación: fechas, menús y estadísticas. No contiene reglas de negocio.
 * El formato de cada tarea está en las subclases de Formateador.
 * @module vista
 */
import { congelar } from './utilidades';
import type { Tarea } from './tarea';
import type { Dificultad, Distribucion } from './tipos';
import type { Estadisticas } from './consultas';

/** Texto que se muestra cuando un atributo no tiene valor. */
export const SIN_DATOS = 'Sin datos';

/** Representación con estrellas de cada dificultad. */
export const ESTRELLAS: Readonly<Record<Dificultad, string>> = congelar({
  'Fácil': '★☆☆',
  'Medio': '★★☆',
  'Difícil': '★★★',
});

/**
 * Rellena un número con cero a la izquierda hasta dos dígitos.
 * @param n Número a formatear.
 * @returns Texto de dos dígitos.
 */
const dosDigitos = (n: number): string => String(n).padStart(2, '0');

/**
 * Fecha en formato AAAA-MM-DD, en hora local.
 * @param f Fecha.
 * @returns Fecha formateada.
 */
export const fechaCorta = (f: Date): string =>
  `${f.getFullYear()}-${dosDigitos(f.getMonth() + 1)}-${dosDigitos(f.getDate())}`;

/**
 * Fecha y hora en formato AAAA-MM-DD HH:MM, en hora local.
 * @param f Fecha.
 * @returns Fecha y hora formateadas.
 */
export const fechaHora = (f: Date): string =>
  `${fechaCorta(f)} ${dosDigitos(f.getHours())}:${dosDigitos(f.getMinutes())}`;

/**
 * Texto del vencimiento de una tarea, o "Sin datos".
 * @param t Tarea.
 * @returns Fecha o texto.
 */
export const vencimientoTexto = (t: Tarea): string =>
  t.vencimiento === null ? SIN_DATOS : fechaCorta(t.vencimiento);

/**
 * Bloque de menú con título y opciones.
 * @param titulo Título del menú.
 * @param opciones Líneas de opciones.
 * @returns Texto del menú.
 */
export const formatearMenu = (titulo: string, opciones: readonly string[]): string =>
  `\n===== ${titulo} =====\n${opciones.join('\n')}`;

/**
 * Opciones en una línea, numeradas desde 1.
 * @param opciones Textos de las opciones.
 * @returns Opciones numeradas en una línea.
 */
export const formatearOpciones = (opciones: readonly string[]): string =>
  opciones.map((o, i) => `${i + 1}) ${o}`).join('  ');

/**
 * Bloque de distribución con título y una línea por valor.
 * @param titulo Título del bloque.
 * @param filas Distribución a mostrar.
 * @returns Texto del bloque.
 */
const formatearDistribucion = (titulo: string, filas: readonly Distribucion<string>[]): string =>
  [`-- ${titulo} --`, ...filas.map((f) => `${f.valor}: ${f.cantidad} (${f.porcentaje}%)`)].join('\n');

/**
 * Resumen estadístico completo.
 * @param e Estadísticas a mostrar.
 * @returns Texto del resumen.
 */
export const formatearEstadisticas = (e: Estadisticas): string =>
  [
    `Total de tareas: ${e.total}`,
    formatearDistribucion('Por estado', e.porEstado),
    formatearDistribucion('Por dificultad', e.porDificultad),
  ].join('\n');
