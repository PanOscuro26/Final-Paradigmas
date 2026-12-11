"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.siguienteId = exports.estadisticas = exports.tareasVencidas = exports.tareasRelacionadas = exports.tareasAltaPrioridad = exports.buscarPorTitulo = exports.filtrarPorEstado = exports.ordenarPor = exports.vigentes = void 0;
/**
 * Consultas, ordenamientos y estadísticas (funcional).
 * Funciones puras: no modifican la lista recibida y devuelven resultados nuevos.
 * @module consultas
 */
const validaciones_1 = require("./validaciones");
const P = __importStar(require("./predicados"));
const utilidades_1 = require("./utilidades");
/**
 * Crea un comparador numérico a partir de un extractor.
 * @param extractor Valor numérico de cada tarea.
 * @returns Comparador.
 */
const comparar = (extractor) => (a, b) => {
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
const compararTitulos = (a, b) => a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' });
/** Comparadores disponibles, indexados por campo. */
const COMPARADORES = (0, utilidades_1.congelar)({
    titulo: compararTitulos,
    vencimiento: comparar((t) => (t.vencimiento === null ? Infinity : t.vencimiento.getTime())),
    creacion: comparar((t) => t.creacion.getTime()),
    dificultad: comparar((t) => validaciones_1.DIFICULTADES.indexOf(t.dificultad)),
});
/**
 * Porcentaje redondeado a un decimal. Devuelve 0 si el total es 0.
 * @param parte Cantidad de la parte.
 * @param total Cantidad total.
 * @returns Porcentaje.
 */
const porcentaje = (parte, total) => total === 0 ? 0 : Math.round((parte / total) * 1000) / 10;
/**
 * Quita las tareas eliminadas lógicamente.
 * @param tareas Tareas a filtrar.
 * @returns Tareas vigentes.
 */
const vigentes = (tareas) => tareas.filter(P.noEliminada);
exports.vigentes = vigentes;
/**
 * Crea un filtro a partir de un predicado.
 * @param predicado Condición a cumplir.
 * @returns Función que filtra.
 */
const filtrar = (predicado) => (tareas) => tareas.filter(predicado);
/**
 * Crea una función que devuelve una copia ordenada por el campo indicado.
 * @param campo Campo de orden.
 * @returns Función que ordena.
 */
const ordenarPor = (campo) => (tareas) => [...tareas].sort(COMPARADORES[campo]);
exports.ordenarPor = ordenarPor;
/**
 * Filtra tareas activas por estado.
 * @param estado Estado buscado.
 * @returns Función que filtra.
 */
const filtrarPorEstado = (estado) => filtrar(P.todas(P.noEliminada, P.tieneEstado(estado)));
exports.filtrarPorEstado = filtrarPorEstado;
/**
 * Filtra tareas activas cuyo título contiene el texto.
 * @param texto Texto buscado.
 * @returns Función que filtra.
 */
const buscarPorTitulo = (texto) => filtrar(P.todas(P.noEliminada, P.contieneTexto(texto)));
exports.buscarPorTitulo = buscarPorTitulo;
/**
 * Tareas activas de prioridad alta.
 * @param tareas Tareas a filtrar.
 * @returns Tareas de prioridad alta.
 */
exports.tareasAltaPrioridad = filtrar(P.todas(P.noEliminada, P.esAltaPrioridad));
/**
 * Tareas activas que comparten etiqueta con el origen.
 * @param origen Tarea de referencia.
 * @returns Función que filtra.
 */
const tareasRelacionadas = (origen) => filtrar(P.todas(P.noEliminada, P.esRelacionadaCon(origen)));
exports.tareasRelacionadas = tareasRelacionadas;
/**
 * Tareas activas vencidas a la fecha de referencia.
 * @param ahora Fecha de referencia.
 * @returns Función que filtra.
 */
const tareasVencidas = (ahora) => filtrar(P.todas(P.noEliminada, P.estaVencida(ahora)));
exports.tareasVencidas = tareasVencidas;
/**
 * Cantidad y porcentaje de tareas por cada valor de un campo.
 * @template V Tipo del valor.
 * @param extraer Valor de cada tarea.
 * @param valores Valores posibles, en orden de presentación.
 * @returns Función que calcula la distribución.
 */
const distribucion = (extraer, valores) => (tareas) => {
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
exports.estadisticas = (0, utilidades_1.pipe)(exports.vigentes, (activas) => (0, utilidades_1.congelar)({
    total: activas.length,
    porEstado: distribucion((t) => t.estado, validaciones_1.ESTADOS)(activas),
    porDificultad: distribucion((t) => t.dificultad, validaciones_1.DIFICULTADES)(activas),
}));
/**
 * Próximo id disponible: máximo actual más uno.
 * @param tareas Tareas existentes.
 * @returns Id siguiente.
 */
const siguienteId = (tareas) => tareas.reduce((max, t) => Math.max(max, t.id), 0) + 1;
exports.siguienteId = siguienteId;
