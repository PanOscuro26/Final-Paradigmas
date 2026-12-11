"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.despachar = exports.validarCondicion = exports.inicioDelDia = exports.normalizarTexto = exports.minusculas = exports.recortar = exports.congelar = exports.compose = exports.pipe = void 0;
exports.exigir = exigir;
/**
 * Utilidades funcionales base y helpers generales. Todas las funciones son puras.
 * @module utilidades
 */
const tipos_1 = require("./tipos");
/**
 * Compone dos funciones de izquierda a derecha: pipe(f, g)(x) = g(f(x)).
 * @template A, B, C Tipos de entrada, intermedio y salida.
 * @param f Primera función.
 * @param g Segunda función.
 * @returns Función que aplica f y luego g.
 */
const pipe = (f, g) => (a) => g(f(a));
exports.pipe = pipe;
/**
 * Compone dos funciones de derecha a izquierda: compose(f, g)(x) = f(g(x)).
 * @template A, B, C Tipos de entrada, intermedio y salida.
 * @param f Función exterior.
 * @param g Función interior.
 * @returns Función que aplica g y luego f.
 */
const compose = (f, g) => (a) => f(g(a));
exports.compose = compose;
/**
 * Congela un valor para impedir modificaciones.
 * @template T
 * @param x Valor a congelar.
 * @returns El mismo valor, en modo de solo lectura.
 */
const congelar = (x) => Object.freeze(x);
exports.congelar = congelar;
/**
 * Quita espacios al inicio y al final.
 * @param texto Texto de entrada.
 * @returns Texto sin espacios laterales.
 */
const recortar = (texto) => texto.trim();
exports.recortar = recortar;
/**
 * Pasa un texto a minúsculas.
 * @param texto Texto de entrada.
 * @returns Texto en minúsculas.
 */
const minusculas = (texto) => texto.toLowerCase();
exports.minusculas = minusculas;
/**
 * Recorta y pasa a minúsculas, para comparar textos sin distinguir formato.
 * @param texto Texto de entrada.
 * @returns Texto normalizado.
 */
exports.normalizarTexto = (0, exports.compose)(exports.minusculas, exports.recortar);
/**
 * Medianoche local del día de la fecha recibida.
 * @param fecha Fecha de referencia.
 * @returns Inicio del día en hora local.
 */
const inicioDelDia = (fecha) => new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
exports.inicioDelDia = inicioDelDia;
/**
 * Devuelve un resultado exitoso o fallido según una condición.
 * Centraliza la lógica de validación en un solo lugar.
 * @template T
 * @param condicion Si es true, el resultado es exitoso.
 * @param valor Valor del resultado exitoso.
 * @param error Mensaje si la condición no se cumple.
 * @returns Resultado de la validación.
 */
const validarCondicion = (condicion, valor, error) => condicion ? (0, tipos_1.exito)(valor) : (0, tipos_1.fallo)(error);
exports.validarCondicion = validarCondicion;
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
const despachar = (acciones, clave, ...args) => acciones[clave](...args);
exports.despachar = despachar;
/**
 * Lanza un error si la condición no se cumple. Tras la llamada, TypeScript
 * da por cierta la condición.
 * @param condicion Condición que debe cumplirse.
 * @param mensaje Mensaje del error.
 * @throws {Error} Si la condición es falsa.
 */
function exigir(condicion, mensaje) {
    if (!condicion)
        throw new Error(mensaje);
}
