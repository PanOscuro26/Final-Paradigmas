/**
 * Entidad de dominio que representa una tarea (OOP).
 * Es inmutable: cualquier cambio devuelve una instancia nueva.
 * @module tarea
 */
import type { Dificultad, Estado, Prioridad } from './tipos';

/** Datos necesarios para crear una tarea. Los opcionales tienen valor por defecto. */
export interface DatosTarea {
  id: number;
  titulo: string;
  descripcion?: string;
  estado?: Estado;
  dificultad?: Dificultad;
  prioridad?: Prioridad;
  etiquetas?: readonly string[];
  creacion: Date;
  ultimaEdicion?: Date;
  vencimiento?: Date | null;
  eliminada?: boolean;
}

/** Atributos completos de una tarea, tal como se guardan. */
export interface AtributosTarea {
  readonly id: number;
  readonly titulo: string;
  readonly descripcion: string;
  readonly estado: Estado;
  readonly dificultad: Dificultad;
  readonly prioridad: Prioridad;
  readonly etiquetas: readonly string[];
  readonly creacion: Date;
  readonly ultimaEdicion: Date;
  readonly vencimiento: Date | null;
  readonly eliminada: boolean;
}

/**
 * Tarea del dominio. Sus atributos son privados y solo se leen mediante getters.
 * Los cambios se hacen con métodos que devuelven una tarea nueva.
 */
export class Tarea {
  readonly #datos: AtributosTarea;

  /**
   * Crea una tarea completando los valores por defecto.
   * @param datos Atributos de la tarea.
   */
  constructor(datos: DatosTarea) {
    this.#datos = Object.freeze({
      id: datos.id,
      titulo: datos.titulo,
      descripcion: datos.descripcion ?? '',
      estado: datos.estado ?? 'Pendiente',
      dificultad: datos.dificultad ?? 'Fácil',
      prioridad: datos.prioridad ?? 'Media',
      etiquetas: Object.freeze([...(datos.etiquetas ?? [])]),
      creacion: datos.creacion,
      ultimaEdicion: datos.ultimaEdicion ?? datos.creacion,
      vencimiento: datos.vencimiento ?? null,
      eliminada: datos.eliminada ?? false,
    });
  }

  /** Identificador único. */
  get id(): number {
    return this.#datos.id;
  }

  /** Título. */
  get titulo(): string {
    return this.#datos.titulo;
  }

  /** Descripción. Cadena vacía si no tiene. */
  get descripcion(): string {
    return this.#datos.descripcion;
  }

  /** Estado actual. */
  get estado(): Estado {
    return this.#datos.estado;
  }

  /** Dificultad. */
  get dificultad(): Dificultad {
    return this.#datos.dificultad;
  }

  /** Prioridad. */
  get prioridad(): Prioridad {
    return this.#datos.prioridad;
  }

  /** Etiquetas, en solo lectura. */
  get etiquetas(): readonly string[] {
    return this.#datos.etiquetas;
  }

  /** Fecha de creación. */
  get creacion(): Date {
    return this.#datos.creacion;
  }

  /** Fecha de la última edición. */
  get ultimaEdicion(): Date {
    return this.#datos.ultimaEdicion;
  }

  /** Fecha de vencimiento, o null si no tiene. */
  get vencimiento(): Date | null {
    return this.#datos.vencimiento;
  }

  /** true si la tarea fue eliminada lógicamente. */
  get eliminada(): boolean {
    return this.#datos.eliminada;
  }

  /**
   * Devuelve una copia con los cambios aplicados. La original no se modifica.
   * @param cambios Campos a reemplazar.
   * @param ahora Momento de la edición, para "Última edición".
   * @returns Nueva tarea con los cambios.
   */
  actualizar(cambios: Partial<DatosTarea>, ahora: Date): Tarea {
    return new Tarea({ ...this.#datos, ...cambios, ultimaEdicion: ahora });
  }

  /**
   * Eliminación lógica: devuelve una copia marcada como eliminada.
   * @param ahora Momento de la eliminación.
   * @returns Nueva tarea marcada como eliminada.
   */
  eliminar(ahora: Date): Tarea {
    return this.actualizar({ eliminada: true }, ahora);
  }

  /**
   * Representación plana, lista para guardar en JSON.
   * @returns Atributos completos.
   */
  aJSON(): AtributosTarea {
    return { ...this.#datos };
  }
}
