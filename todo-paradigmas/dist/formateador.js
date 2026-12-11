"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Formateador = void 0;
/** Presentación de tareas. Abstracta: no se instancia directamente. */
class Formateador {
    /**
     * @throws {TypeError} Si se intenta instanciar la clase abstracta directamente.
     */
    constructor() {
        if (new.target === Formateador) {
            throw new TypeError('Formateador es abstracta: usá una subclase.');
        }
    }
    formatearLista(tareas, mensajeVacio = 'No hay tareas para mostrar.') {
        return tareas.length === 0 ? mensajeVacio : tareas.map((t) => this.formatear(t)).join('\n');
    }
}
exports.Formateador = Formateador;
