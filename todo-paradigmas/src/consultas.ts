/**
 * Consultas, ordenamientos y estadísticas (funcional).
 * Funciones puras: no modifican la lista recibida y devuelven resultados nuevos.
 * @module consultas
 */
import { ESTADOS, DIFICULTADES } from './validaciones';
import * as P from './predicados';
import { pipe, congelar } from './utilidades';
import type { Tarea } from './tarea';
import type { Dificultad, Distribucion, Estado } from './tipos';

/** Campos por los que se puede ordenar. */
export type CampoOrden = 'titulo' | 'vencimiento' | 'creacion' | 'dificultad';

/** Función que filtra y/u ordena un conjunto de tareas. */
export type Criterio = (tareas: readonly Tarea[]) => readonly Tarea[];

/** Comparador de dos tareas. Devuelve negativo, cero o positivo. */
type Comparador = (a: Tarea, b: Tarea) => number;

/** Resumen estadístico sobre tareas activas. */
export interface Estadisticas {
  readonly total: number;
  readonly porEstado: readonly Distribucion<Estado>[];
  readonly porDificultad: readonly Distribucion<Dificultad>[];
}

/**
 * Crea un comparador numérico a partir de un extractor.
 * @param extractor Valor numérico de cada tarea.
 * @returns Comparador.
 */
const comparar =
  (extractor: (t: Tarea) => number): Comparador =>
  (a, b) => {
    const x = extractor(a);
    const y = extractor(b);
    return x < y ? -1 : x > y ? 1 : 0;
  };

/**
 * Compara títulos en orden alfabético español, sin distinguir acentos ni mayúsculas.
 * @param a Primera tarea.
 * @param b Segunda tarea.
 * @returns Comparación de títulos.
 */
const compararTitulos: Comparador = (a, b) =>
  a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' });

/** Comparadores disponibles, indexados por campo. */
const COMPARADORES: Readonly<Record<CampoOrden, Comparador>> = congelar({
  titulo: compararTitulos,
  vencimiento: comparar((t) => (t.vencimiento === null ? Infinity : t.vencimiento.getTime())),
  creacion: comparar((t) => t.creacion.getTime()),
  dificultad: comparar((t) => DIFICULTADES.indexOf(t.dificultad)),
});

/**
 * Porcentaje redondeado a un decimal. Devuelve 0 si el total es 0.
 * @param parte Cantidad de la parte.
 * @param total Cantidad total.
 * @returns Porcentaje.
 */
const porcentaje = (parte: number, total: number): number =>
  total === 0 ? 0 : Math.round((parte / total) * 1000) / 10;

/**
 * Quita las tareas eliminadas lógicamente.
 * @param tareas Tareas a filtrar.
 * @returns Tareas vigentes.
 */
export const vigentes = (tareas: readonly Tarea[]): Tarea[] => tareas.filter(P.noEliminada);

/**
 * Crea un filtro a partir de un predicado.
 * @param predicado Condición a cumplir.
 * @returns Función que filtra.
 */
const filtrar =
  (predicado: P.Predicado) =>
  (tareas: readonly Tarea[]): Tarea[] =>
    tareas.filter(predicado);

/**
 * Crea una función que devuelve una copia ordenada por el campo indicado.
 * @param campo Campo de orden.
 * @returns Función que ordena.
 */
export const ordenarPor =
  (campo: CampoOrden) =>
  (tareas: readonly Tarea[]): Tarea[] =>
    [...tareas].sort(COMPARADORES[campo]);

/**
 * Filtra tareas activas por estado.
 * @param estado Estado buscado.
 * @returns Función que filtra.
 */
export const filtrarPorEstado = (estado: Estado): Criterio =>
  filtrar(P.todas(P.noEliminada, P.tieneEstado(estado)));

/**
 * Filtra tareas activas cuyo título contiene el texto.
 * @param texto Texto buscado.
 * @returns Función que filtra.
 */
export const buscarPorTitulo = (texto: string): Criterio =>
  filtrar(P.todas(P.noEliminada, P.contieneTexto(texto)));

/**
 * Tareas activas de prioridad alta.
 * @param tareas Tareas a filtrar.
 * @returns Tareas de prioridad alta.
 */
export const tareasAltaPrioridad: Criterio = filtrar(P.todas(P.noEliminada, P.esAltaPrioridad));

/**
 * Tareas activas que comparten etiqueta con el origen.
 * @param origen Tarea de referencia.
 * @returns Función que filtra.
 */
export const tareasRelacionadas = (origen: Tarea): Criterio =>
  filtrar(P.todas(P.noEliminada, P.esRelacionadaCon(origen)));

/**
 * Tareas activas vencidas a la fecha de referencia.
 * @param ahora Fecha de referencia.
 * @returns Función que filtra.
 */
export const tareasVencidas = (ahora: Date): Criterio =>
  filtrar(P.todas(P.noEliminada, P.estaVencida(ahora)));

/**
 * Cantidad y porcentaje de tareas por cada valor de un campo.
 * @template V Tipo del valor.
 * @param extraer Valor de cada tarea.
 * @param valores Valores posibles, en orden de presentación.
 * @returns Función que calcula la distribución.
 */
const distribucion =
  <V extends string>(extraer: (t: Tarea) => V, valores: readonly V[]) =>
  (tareas: readonly Tarea[]): Distribucion<V>[] => {
    const total = tareas.length;
    return valores.map((valor) => {
      const cantidad = tareas.filter((t) => extraer(t) === valor).length;
      return { valor, cantidad, porcentaje: porcentaje(cantidad, total) };
    });
  };

/**
 * Estadísticas sobre tareas activas. Se arma con pipe: primero filtra las vigentes
 * y después calcula el resumen.
 * @param tareas Tareas a resumir.
 * @returns Estadísticas.
 */
export const estadisticas = pipe(vigentes, (activas: Tarea[]): Estadisticas =>
  congelar({
    total: activas.length,
    porEstado: distribucion((t: Tarea) => t.estado, ESTADOS)(activas),
    porDificultad: distribucion((t: Tarea) => t.dificultad, DIFICULTADES)(activas),
  })
);

/**
 * Próximo id disponible: máximo actual más uno.
 * @param tareas Tareas existentes.
 * @returns Id siguiente.
 */
export const siguienteId = (tareas: readonly Tarea[]): number =>
  tareas.reduce((max, t) => Math.max(max, t.id), 0) + 1;
