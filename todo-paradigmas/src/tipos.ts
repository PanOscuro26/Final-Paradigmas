/**
 * Tipos y constantes compartidos por todo el dominio.
 * Los valores permitidos se declaran como arreglos `as const` y de ellos se derivan los tipos,
 * así no hay que mantener dos listas que puedan desincronizarse.
 * @module tipos
 */

/** Estados posibles de una tarea. */
export const ESTADOS = ['Pendiente', 'En Curso', 'Terminada', 'Cancelada'] as const;
/** Unión de los estados posibles. */
export type Estado = (typeof ESTADOS)[number];

/** Dificultades posibles de una tarea. */
export const DIFICULTADES = ['Fácil', 'Medio', 'Difícil'] as const;
/** Unión de las dificultades posibles. */
export type Dificultad = (typeof DIFICULTADES)[number];

/** Prioridades posibles de una tarea. */
export const PRIORIDADES = ['Alta', 'Media', 'Baja'] as const;
/** Unión de las prioridades posibles. */
export type Prioridad = (typeof PRIORIDADES)[number];

/** Resultado exitoso de una validación. */
export interface Exito<T> {
  readonly ok: true;
  readonly valor: T;
}

/** Resultado fallido de una validación, con el mensaje para el usuario. */
export interface Fallo {
  readonly ok: false;
  readonly error: string;
}

/**
 * Unión discriminada: el campo `ok` indica si el resultado tiene `valor` o `error`.
 * TypeScript obliga a comprobar `ok` antes de leer `valor`.
 */
export type Resultado<T> = Exito<T> | Fallo;

/**
 * Crea un resultado exitoso.
 * @template T
 * @param valor Valor validado.
 * @returns Resultado con ok en true.
 */
export const exito = <T>(valor: T): Exito<T> => ({ ok: true, valor });

/**
 * Crea un resultado fallido.
 * @param error Mensaje para el usuario.
 * @returns Resultado con ok en false.
 */
export const fallo = (error: string): Fallo => ({ ok: false, error });

/** Conteo y porcentaje de tareas para un valor concreto. */
export interface Distribucion<V extends string> {
  readonly valor: V;
  readonly cantidad: number;
  readonly porcentaje: number;
}
