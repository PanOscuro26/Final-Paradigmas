"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CampoEdicion = void 0;
/**
 * Campo editable de una tarea. Enter (texto vacío) no modifica el campo.
 * @module campo-edicion
 */
const tipos_1 = require("./tipos");
/**
 * Clase abstracta de campo editable. parsear() es el método plantilla:
 * el texto vacío no modifica el campo, y cualquier otro se valida con validar().
 * @template T Tipo del valor del campo.
 */
class CampoEdicion {
    /**
     * @throws {TypeError} Si se intenta instanciar la clase abstracta directamente.
     */
    constructor() {
        if (new.target === CampoEdicion) {
            throw new TypeError('CampoEdicion es abstracta: usá una subclase.');
        }
    }
    /**
     * Interpreta la respuesta del usuario.
     * @param texto Respuesta del usuario.
     * @returns Valor, undefined si no hay cambio, o error.
     */
    parsear(texto) {
        return texto === '' ? (0, tipos_1.exito)(undefined) : this.validar(texto);
    }
}
exports.CampoEdicion = CampoEdicion;
