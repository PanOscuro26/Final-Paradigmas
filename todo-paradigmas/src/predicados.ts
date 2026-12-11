/**
 * Paradigma lógico: cada predicado expresa una sola idea y devuelve true o false.
 * todas() evalúa en orden y corta en el primer fallo, por eso las condiciones
 * más restrictivas (como noEliminada) van primero.
 * @module predicados
 */
import { normalizarTexto, inicioDelDia } from './utilidades';
import type { Tarea } from './tarea';
import type { Estado } from './tipos';

/** Predicado sobre una tarea. */
export type Predicado = (t: Tarea) => boolean;

const CERRADAS: readonly Estado[] = ['Terminada', 'Cancelada'];

/**
 * La tarea no fue eliminada lógicamente.
 * @param t Tarea a evaluar.
 * @returns true si no está eliminada.
 */
export const noEliminada: Predicado = (t) => !t.eliminada;

/**
 * La tarea no está terminada ni cancelada.
 * @param t Tarea a evaluar.
 * @returns true si está abierta.
 */
export const estaAbierta: Predicado = (t) => !CERRADAS.includes(t.estado);

/**
 * La tarea tiene el estado indicado.
 * @param estado Estado buscado.
 * @returns Predicado.
 */
export const tieneEstado = (estado: Estado): Predicado => (t) => t.estado === estado;

/**
 * La tarea tiene prioridad Alta.
 * @param t Tarea a evaluar.
 * @returns true si es de prioridad alta.
 */
export const esAltaPrioridad: Predicado = (t) => t.prioridad === 'Alta';

/**
 * La tarea venció antes del día de referencia y sigue abierta.
 * Hoy todavía no cuenta como vencido.
 * @param ahora Momento de referencia.
 * @returns Predicado.
 */
export const estaVencida = (ahora: Date): Predicado => {
  const hoy = inicioDelDia(ahora);
  return (t) => t.vencimiento !== null && t.vencimiento < hoy && estaAbierta(t);
};

/**
 * El título contiene el texto, sin distinguir mayúsculas ni espacios.
 * @param texto Texto buscado.
 * @returns Predicado.
 */
export const contieneTexto = (texto: string): Predicado => {
  const buscado = normalizarTexto(texto);
  return (t) => normalizarTexto(t.titulo).includes(buscado);
};

/**
 * Comparte al menos una etiqueta con el origen.
 * @param origen Tarea de referencia.
 * @returns Predicado.
 */
export const compartenEtiqueta =
  (origen: Tarea): Predicado =>
  (t) =>
    t.etiquetas.some((e) => origen.etiquetas.includes(e));

/**
 * Es otra tarea y comparte etiqueta con el origen.
 * @param origen Tarea de referencia.
 * @returns Predicado.
 */
export const esRelacionadaCon =
  (origen: Tarea): Predicado =>
  (t) =>
    t.id !== origen.id && compartenEtiqueta(origen)(t);

/**
 * Conjunción de predicados, evaluados en orden con cortocircuito.
 * @param predicados Predicados a combinar.
 * @returns Predicado que es verdadero si todos lo son.
 */
export const todas =
  (...predicados: Predicado[]): Predicado =>
  (t) =>
    predicados.every((p) => p(t));
