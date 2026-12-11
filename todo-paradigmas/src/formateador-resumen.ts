/**
 * Formato compacto: solo id y título. Se usa en listas de referencia.
 * @module formateador-resumen
 */
import { Formateador } from './formateador';
import type { Tarea } from './tarea';

/** Formato compacto "[id] título". */
export class FormateadorResumen extends Formateador {
  /**
   * @param t Tarea a presentar.
   * @returns Línea compacta.
   */
  override formatear(t: Tarea): string {
    return `[${t.id}] ${t.titulo}`;
  }
}
