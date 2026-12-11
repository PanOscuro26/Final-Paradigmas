"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormateadorResumen = void 0;
/**
 * Formato compacto: solo id y título. Se usa en listas de referencia.
 * @module formateador-resumen
 */
const formateador_1 = require("./formateador");
/** Formato compacto "[id] título". */
class FormateadorResumen extends formateador_1.Formateador {
    /**
     * @param t Tarea a presentar.
     * @returns Línea compacta.
     */
    formatear(t) {
        return `[${t.id}] ${t.titulo}`;
    }
}
exports.FormateadorResumen = FormateadorResumen;
