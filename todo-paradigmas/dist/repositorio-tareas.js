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
exports.RepositorioTareas = void 0;
/**
 * Persistencia (OOP). Única clase que accede al sistema de archivos.
 * Escribe en un archivo temporal y luego lo renombra, para no dejar datos a medio escribir.
 * @module repositorio-tareas
 */
const fs = __importStar(require("fs"));
const tarea_1 = require("./tarea");
const utilidades_1 = require("./utilidades");
/** Campos que se guardan como texto y se reconstruyen como Date. */
const CAMPOS_FECHA = ['creacion', 'ultimaEdicion', 'vencimiento'];
/**
 * Reviver para JSON.parse: convierte las fechas guardadas como texto en Date.
 * @param clave Nombre del campo.
 * @param valor Valor leído del JSON.
 * @returns Date si el campo es de fecha; el valor original en otro caso.
 */
const revivir = (clave, valor) => CAMPOS_FECHA.includes(clave) && valor !== null ? new Date(valor) : valor;
/**
 * Lee y valida el contenido del archivo JSON.
 * @param ruta Ruta del archivo.
 * @returns Datos crudos de cada tarea.
 * @throws {Error} Si el JSON es inválido o no es una lista.
 */
const leerDatos = (ruta) => {
    let datos;
    try {
        datos = JSON.parse(fs.readFileSync(ruta, 'utf8'), revivir);
    }
    catch (error) {
        const detalle = error instanceof Error ? error.message : String(error);
        throw new Error(`No se pudo leer ${ruta}: ${detalle}`);
    }
    (0, utilidades_1.exigir)(Array.isArray(datos), `${ruta} no tiene el formato esperado (se esperaba una lista).`);
    return datos;
};
/** Guarda y carga tareas en un archivo JSON. */
class RepositorioTareas {
    #ruta;
    /**
     * @param ruta Archivo donde se guardan las tareas.
     */
    constructor(ruta) {
        this.#ruta = ruta;
    }
    /**
     * Lee las tareas del archivo. Si el archivo no existe, devuelve una lista vacía.
     * @returns Tareas leídas.
     * @throws {Error} Si el archivo existe pero está dañado.
     */
    cargar() {
        return fs.existsSync(this.#ruta)
            ? (0, utilidades_1.congelar)(leerDatos(this.#ruta).map((d) => new tarea_1.Tarea(d)))
            : (0, utilidades_1.congelar)([]);
    }
    /**
     * Guarda la lista completa. Escribe en un temporal y luego lo renombra.
     * @param tareas Lista completa a persistir.
     */
    guardar(tareas) {
        const json = JSON.stringify(tareas.map((t) => t.aJSON()), null, 2);
        const temporal = `${this.#ruta}.tmp`;
        fs.writeFileSync(temporal, json, 'utf8');
        fs.renameSync(temporal, this.#ruta);
    }
}
exports.RepositorioTareas = RepositorioTareas;
