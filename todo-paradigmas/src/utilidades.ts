/**
 * Utilidades funcionales base y helpers generales. Todas las funciones son puras.
 * @module utilidades
 */
import { type Resultado, exito, fallo } from './tipos';

/**
 * Compone dos funciones de izquierda a derecha: pipe(f, g)(x) = g(f(x)).
 * @template A, B, C Tipos de entrada, intermedio y salida.
 * @param f Primera función.
 * @param g Segunda función.
 * @returns Función que aplica f y luego g.
 */
export const pipe =
  <A, B, C>(f: (a: A) => B, g: (b: B) => C) =>
  (a: A): C =>
    g(f(a));

/**
 * Compone dos funciones de derecha a izquierda: compose(f, g)(x) = f(g(x)).
 * @template A, B, C Tipos de entrada, intermedio y salida.
 * @param f Función exterior.
 * @param g Función interior.
 * @returns Función que aplica g y luego f.
 */
export const compose =
  <A, B, C>(f: (b: B) => C, g: (a: A) => B) =>
  (a: A): C =>
    f(g(a));

/**
 * Congela un valor para impedir modificaciones.
 * @template T
 * @param x Valor a congelar.
 * @returns El mismo valor, en modo de solo lectura.
 */
export const congelar = <T>(x: T): Readonly<T> => Object.freeze(x);

/**
 * Quita espacios al inicio y al final.
 * @param texto Texto de entrada.
 * @returns Texto sin espacios laterales.
 */
export const recortar = (texto: string): string => texto.trim();

/**
 * Pasa un texto a minúsculas.
 * @param texto Texto de entrada.
 * @returns Texto en minúsculas.
 */
export const minusculas = (texto: string): string => texto.toLowerCase();

/**
 * Recorta y pasa a minúsculas, para comparar textos sin distinguir formato.
 * @param texto Texto de entrada.
 * @returns Texto normalizado.
 */
export const normalizarTexto = compose(minusculas, recortar);

/**
 * Medianoche local del día de la fecha recibida.
 * @param fecha Fecha de referencia.
 * @returns Inicio del día en hora local.
 */
export const inicioDelDia = (fecha: Date): Date =>
  new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());

/**
 * Devuelve un resultado exitoso o fallido según una condición.
 * Centraliza la lógica de validación en un solo lugar.
 * @template T
 * @param condicion Si es true, el resultado es exitoso.
 * @param valor Valor del resultado exitoso.
 * @param error Mensaje si la condición no se cumple.
 * @returns Resultado de la validación.
 */
export const validarCondicion = <T>(condicion: boolean, valor: T, error: string): Resultado<T> =>
  condicion ? exito(valor) : fallo(error);

/**
 * Ejecuta la acción asociada a una clave en un mapa de acciones.
 * Reemplaza los switch y las cadenas de if por una búsqueda en una tabla.
 * @template A Tipo de los argumentos de la acción.
 * @template R Tipo de lo que devuelve la acción.
 * @param acciones Mapa de clave a función.
 * @param clave Clave ya validada.
 * @param args Argumentos para la acción.
 * @returns Resultado de la acción.
 */
export const despachar = <A extends unknown[], R>(
  acciones: Readonly<Record<string, (...args: A) => R>>,
  clave: string,
  ...args: A
): R => acciones[clave](...args);

/**
 * Lanza un error si la condición no se cumple. Tras la llamada, TypeScript
 * da por cierta la condición.
 * @param condicion Condición que debe cumplirse.
 * @param mensaje Mensaje del error.
 * @throws {Error} Si la condición es falsa.
 */
export function exigir(condicion: boolean, mensaje: string): asserts condicion {
  if (!condicion) throw new Error(mensaje);
}
