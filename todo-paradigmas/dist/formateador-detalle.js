"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormateadorDetalle = void 0;
/**
 * Formato de detalle completo de una tarea.
 * @module formateador-detalle
 */
const formateador_1 = require("./formateador");
const vista_1 = require("./vista");
/**
 * Línea de detalle con etiqueta alineada.
 * @param etiqueta Nombre del atributo.
 * @param valor Valor a mostrar.
 * @returns Línea formateada.
 */
const fila = (etiqueta, valor) => `${(etiqueta + ':').padEnd(16)}${valor}`;
/** Todos los atributos de la tarea, con "Sin datos" para los vacíos. */
class FormateadorDetalle extends formateador_1.Formateador {
    /**
     * @param t Tarea a presentar.
     * @returns Detalle en varias líneas.
     */
    formatear(t) {
        return [
            fila('ID', t.id),
            fila('Título', t.titulo),
            fila('Descripción', t.descripcion === '' ? vista_1.SIN_DATOS : t.descripcion),
            fila('Estado', t.estado),
            fila('Dificultad', `${vista_1.ESTRELLAS[t.dificultad]}  (${t.dificultad})`),
            fila('Prioridad', t.prioridad),
            fila('Vencimiento', (0, vista_1.vencimientoTexto)(t)),
            fila('Etiquetas', t.etiquetas.length === 0 ? vista_1.SIN_DATOS : t.etiquetas.map((e) => `#${e}`).join(' ')),
            fila('Creación', (0, vista_1.fechaHora)(t.creacion)),
            fila('Última edición', (0, vista_1.fechaHora)(t.ultimaEdicion)),
        ].join('\n');
    }
}
exports.FormateadorDetalle = FormateadorDetalle;
