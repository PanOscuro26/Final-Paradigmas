"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormateadorLinea = void 0;
/**
 * Formato de una línea por tarea, para listados.
 * @module formateador-linea
 */
const formateador_1 = require("./formateador");
const vista_1 = require("./vista");
/** Una línea con id, título, estado, dificultad en estrellas y vencimiento. */
class FormateadorLinea extends formateador_1.Formateador {
    /**
     * @param t Tarea a presentar.
     * @returns Línea de la tarea.
     */
    formatear(t) {
        return `[${t.id}] ${t.titulo} | ${t.estado} | ${vista_1.ESTRELLAS[t.dificultad]} | vence: ${(0, vista_1.vencimientoTexto)(t)}`;
    }
}
exports.FormateadorLinea = FormateadorLinea;
