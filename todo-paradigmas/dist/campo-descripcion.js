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
exports.CampoDescripcion = void 0;
/**
 * Campo de edición de la descripción.
 * @module campo-descripcion
 */
const campo_edicion_1 = require("./campo-edicion");
const V = __importStar(require("./validaciones"));
const utilidades_1 = require("./utilidades");
const tipos_1 = require("./tipos");
/** Descripción de hasta 500 caracteres. Un espacio la borra. */
class CampoDescripcion extends campo_edicion_1.CampoEdicion {
    /**
     * @param texto Texto no vacío.
     * @returns Descripción validada, o cadena vacía si era solo espacios.
     */
    validar(texto) {
        return (0, utilidades_1.recortar)(texto) === '' ? (0, tipos_1.exito)('') : V.parsearDescripcion(texto);
    }
}
exports.CampoDescripcion = CampoDescripcion;
