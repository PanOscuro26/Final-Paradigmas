/**
 * Clase abstracta: define cómo se presenta una tarea.
 * Las subclases implementan formatear(). formatearLista() es un método plantilla
 * que usa formatear() de cada subclase (polimorfismo).
 * @module formateador
 */
import type { Tarea } from './tarea';

/** Presentación de tareas. Abstracta: no se instancia directamente. */
export abstract class Formateador {
  /**
   * @throws {TypeError} Si se intenta instanciar la clase abstracta directamente.
   */
  constructor() {
    if (new.target === Formateador) {
      throw new TypeError('Formateador es abstracta: usá una subclase.');
    }
  }

  /**
   * Presenta una tarea. Cada subclase decide el formato.
   * @param tarea Tarea a presentar.
   * @returns Texto de la tarea.
   */
  abstract formatear(tarea: Tarea): string;

  /**
   * Presenta una lista de tareas, una por línea.
   * @param tareas Tareas a presentar.
   * @returns Lista formateada.
   */
  formatearLista(tareas: readonly Tarea[]): string;
  /**
   * Presenta una lista de tareas, con un mensaje propio si está vacía.
   * @param tareas Tareas a presentar.
   * @param mensajeVacio Texto si no hay tareas.
   * @returns Lista formateada o el mensaje.
   */
  formatearLista(tareas: readonly Tarea[], mensajeVacio: string): string;
  formatearLista(tareas: readonly Tarea[], mensajeVacio = 'No hay tareas para mostrar.'): string {
    return tareas.length === 0 ? mensajeVacio : tareas.map((t) => this.formatear(t)).join('\n');
  }
}
