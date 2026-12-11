/**
 * Formato de detalle completo de una tarea.
 * @module formateador-detalle
 */
import { Formateador } from './formateador';
import type { Tarea } from './tarea';
import { SIN_DATOS, ESTRELLAS, vencimientoTexto, fechaHora } from './vista';

/**
 * Línea de detalle con etiqueta alineada.
 * @param etiqueta Nombre del atributo.
 * @param valor Valor a mostrar.
 * @returns Línea formateada.
 */
const fila = (etiqueta: string, valor: string | number): string =>
  `${(etiqueta + ':').padEnd(16)}${valor}`;

/** Todos los atributos de la tarea, con "Sin datos" para los vacíos. */
export class FormateadorDetalle extends Formateador {
  /**
   * @param t Tarea a presentar.
   * @returns Detalle en varias líneas.
   */
  override formatear(t: Tarea): string {
    return [
      fila('ID', t.id),
      fila('Título', t.titulo),
      fila('Descripción', t.descripcion === '' ? SIN_DATOS : t.descripcion),
      fila('Estado', t.estado),
      fila('Dificultad', `${ESTRELLAS[t.dificultad]}  (${t.dificultad})`),
      fila('Prioridad', t.prioridad),
      fila('Vencimiento', vencimientoTexto(t)),
      fila('Etiquetas', t.etiquetas.length === 0 ? SIN_DATOS : t.etiquetas.map((e) => `#${e}`).join(' ')),
      fila('Creación', fechaHora(t.creacion)),
      fila('Última edición', fechaHora(t.ultimaEdicion)),
    ].join('\n');
  }
}
