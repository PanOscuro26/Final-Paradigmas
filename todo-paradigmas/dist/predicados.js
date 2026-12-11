"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.todas = exports.esRelacionadaCon = exports.compartenEtiqueta = exports.contieneTexto = exports.estaVencida = exports.esAltaPrioridad = exports.tieneEstado = exports.estaAbierta = exports.noEliminada = void 0;
/**
 * Paradigma lógico: cada predicado expresa una sola idea y devuelve true o false.
 * todas() evalúa en orden y corta en el primer fallo, por eso las condiciones
 * más restrictivas (como noEliminada) van primero.
 * @module predicados
 */
const utilidades_1 = require("./utilidades");
const CERRADAS = ['Terminada', 'Cancelada'];
/**
 * La tarea no fue eliminada lógicamente.
 * @param t Tarea a evaluar.
 * @returns true si no está eliminada.
 */
const noEliminada = (t) => !t.eliminada;
exports.noEliminada = noEliminada;
/**
 * La tarea no está terminada ni cancelada.
 * @param t Tarea a evaluar.
 * @returns true si está abierta.
 */
const estaAbierta = (t) => !CERRADAS.includes(t.estado);
exports.estaAbierta = estaAbierta;
/**
 * La tarea tiene el estado indicado.
 * @param estado Estado buscado.
 * @returns Predicado.
 */
const tieneEstado = (estado) => (t) => t.estado === estado;
exports.tieneEstado = tieneEstado;
/**
 * La tarea tiene prioridad Alta.
 * @param t Tarea a evaluar.
 * @returns true si es de prioridad alta.
 */
const esAltaPrioridad = (t) => t.prioridad === 'Alta';
exports.esAltaPrioridad = esAltaPrioridad;
/**
 * La tarea venció antes del día de referencia y sigue abierta.
 * Hoy todavía no cuenta como vencido.
 * @param ahora Momento de referencia.
 * @returns Predicado.
 */
const estaVencida = (ahora) => {
    const hoy = (0, utilidades_1.inicioDelDia)(ahora);
    return (t) => t.vencimiento !== null && t.vencimiento < hoy && (0, exports.estaAbierta)(t);
};
exports.estaVencida = estaVencida;
/**
 * El título contiene el texto, sin distinguir mayúsculas ni espacios.
 * @param texto Texto buscado.
 * @returns Predicado.
 */
const contieneTexto = (texto) => {
    const buscado = (0, utilidades_1.normalizarTexto)(texto);
    return (t) => (0, utilidades_1.normalizarTexto)(t.titulo).includes(buscado);
};
exports.contieneTexto = contieneTexto;
/**
 * Comparte al menos una etiqueta con el origen.
 * @param origen Tarea de referencia.
 * @returns Predicado.
 */
const compartenEtiqueta = (origen) => (t) => t.etiquetas.some((e) => origen.etiquetas.includes(e));
exports.compartenEtiqueta = compartenEtiqueta;
/**
 * Es otra tarea y comparte etiqueta con el origen.
 * @param origen Tarea de referencia.
 * @returns Predicado.
 */
const esRelacionadaCon = (origen) => (t) => t.id !== origen.id && (0, exports.compartenEtiqueta)(origen)(t);
exports.esRelacionadaCon = esRelacionadaCon;
/**
 * Conjunción de predicados, evaluados en orden con cortocircuito.
 * @param predicados Predicados a combinar.
 * @returns Predicado que es verdadero si todos lo son.
 */
const todas = (...predicados) => (t) => predicados.every((p) => p(t));
exports.todas = todas;
