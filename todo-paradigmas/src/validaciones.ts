/**
 * Validaciones de entrada. Todas las funciones son puras.
 * Cada parser recibe texto y devuelve un Resultado tipado.
 * @module validaciones
 */
import { recortar, validarCondicion } from './utilidades';
import { type Resultado, exito, fallo, ESTADOS, DIFICULTADES, PRIORIDADES } from './tipos';
import type { Tarea } from './tarea';

export { ESTADOS, DIFICULTADES, PRIORIDADES };

const LIMITE_TITULO = 100;
const LIMITE_DESCRIPCION = 500;
const MASCARA_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
const MENSAJE_FECHA = 'Fecha inválida, usá el formato AAAA-MM-DD.';

/**
 * Valida un título: no vacío y hasta 100 caracteres.
 * @param texto Entrada del usuario.
 * @returns Título recortado o error.
 */
export const parsearTitulo = (texto: string): Resultado<string> => {
  const limpio = recortar(texto);
  return validarCondicion(
    limpio.length > 0 && limpio.length <= LIMITE_TITULO,
    limpio,
    `El título no puede estar vacío ni pasar de ${LIMITE_TITULO} caracteres.`
  );
};

/**
 * Valida una descripción: hasta 500 caracteres. Puede estar vacía.
 * @param texto Entrada del usuario.
 * @returns Descripción recortada o error.
 */
export const parsearDescripcion = (texto: string): Resultado<string> => {
  const limpio = recortar(texto);
  return validarCondicion(
    limpio.length <= LIMITE_DESCRIPCION,
    limpio,
    `La descripción no puede pasar de ${LIMITE_DESCRIPCION} caracteres.`
  );
};

/**
 * Indica si año, mes y día forman una fecha real (rechaza 2026-02-30).
 * @param anio Año completo.
 * @param mes Mes entre 1 y 12.
 * @param dia Día del mes.
 * @returns true si la fecha existe.
 */
const esFechaReal = (anio: number, mes: number, dia: number): boolean => {
  const fecha = new Date(anio, mes - 1, dia);
  return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
};

/**
 * Valida una fecha AAAA-MM-DD. Texto vacío significa sin fecha (null).
 * @param texto Entrada del usuario.
 * @returns Fecha local, null, o error.
 */
export const parsearFecha = (texto: string): Resultado<Date | null> => {
  const limpio = recortar(texto);
  const partes = MASCARA_FECHA.exec(limpio);
  const [anio, mes, dia] = partes ? partes.slice(1).map(Number) : [0, 0, 0];
  return limpio === ''
    ? exito(null)
    : validarCondicion(esFechaReal(anio, mes, dia), new Date(anio, mes - 1, dia), MENSAJE_FECHA);
};

/**
 * Separa etiquetas por coma, las normaliza en minúsculas y elimina duplicados.
 * @param texto Por ejemplo "Final, JS, final".
 * @returns Lista de etiquetas únicas.
 */
export const parsearEtiquetas = (texto: string): Resultado<string[]> =>
  exito([...new Set(texto.split(',').map((e) => e.trim().toLowerCase()).filter((e) => e !== ''))]);

/**
 * Crea un parser que elige una opción por su número (desde 1).
 * @template T Tipo de las opciones.
 * @param opciones Opciones disponibles, en orden de presentación.
 * @param porDefecto Valor si el texto está vacío. Sin valor, Enter es inválido.
 * @returns Parser de la opción elegida.
 */
export const parsearOpcion =
  <T extends string>(opciones: readonly T[], porDefecto?: T) =>
  (texto: string): Resultado<T> => {
    const limpio = recortar(texto);
    const elegida = opciones[Number(limpio) - 1];
    if (limpio === '' && porDefecto !== undefined) return exito(porDefecto);
    return elegida === undefined
      ? fallo(`Elegí un número entre 1 y ${opciones.length}.`)
      : exito(elegida);
  };

/**
 * Crea un parser que acepta solo códigos de menú, sin distinguir mayúsculas.
 * @param validas Códigos válidos en minúsculas.
 * @param mensaje Mensaje si el código no es válido.
 * @returns Parser del código, en minúsculas.
 */
export const parsearEnLista =
  (validas: readonly string[], mensaje = 'Opción inválida. Elegí una opción del menú.') =>
  (texto: string): Resultado<string> => {
    const limpio = recortar(texto).toLowerCase();
    return validarCondicion(validas.includes(limpio), limpio, mensaje);
  };

/**
 * Crea un parser que acepta solo ids de tareas de la lista.
 * @param tareas Tareas válidas.
 * @returns Parser del id.
 */
export const parsearId =
  (tareas: readonly Tarea[]) =>
  (texto: string): Resultado<number> => {
    const id = Number(recortar(texto));
    return validarCondicion(
      tareas.some((t) => t.id === id),
      id,
      'No existe una tarea activa con ese id.'
    );
  };

/**
 * Como parsearId, pero acepta 0 para volver.
 * @param tareas Tareas válidas.
 * @returns Parser del id o del 0.
 */
export const parsearIdOCero =
  (tareas: readonly Tarea[]) =>
  (texto: string): Resultado<number> =>
    recortar(texto) === '0' ? exito(0) : parsearId(tareas)(texto);
