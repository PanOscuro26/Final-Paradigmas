/**
 * Formato de una línea por tarea, para listados.
 * @module formateador-linea
 */
import { Formateador } from './formateador';
import type { Tarea } from './tarea';
import { ESTRELLAS, vencimientoTexto } from './vista';

/** Una línea con id, título, estado, dificultad en estrellas y vencimiento. */
export class FormateadorLinea extends Formateador {
  /**
   * @param t Tarea a presentar.
   * @returns Línea de la tarea.
   */
  override formatear(t: Tarea): string {
    return `[${t.id}] ${t.titulo} | ${t.estado} | ${ESTRELLAS[t.dificultad]} | vence: ${vencimientoTexto(t)}`;
  }
}
