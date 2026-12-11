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
exports.CampoOpcion = void 0;
/**
 * Campo de edición con opciones numeradas (estado o dificultad).
 * @module campo-opcion
 */
const campo_edicion_1 = require("./campo-edicion");
const V = __importStar(require("./validaciones"));
/**
 * Campo que elige una opción por número. Genérico: T es el conjunto de valores válidos.
 * @template T Tipo de las opciones.
 */
class CampoOpcion extends campo_edicion_1.CampoEdicion {
    opciones;
    /**
     * @param opciones Opciones válidas, en orden de presentación.
     */
    constructor(opciones) {
        super();
        this.opciones = opciones;
    }
    /**
     * @param texto Número de la opción.
     * @returns Opción elegida o error.
     */
    validar(texto) {
        return V.parsearOpcion(this.opciones)(texto);
    }
}
exports.CampoOpcion = CampoOpcion;
