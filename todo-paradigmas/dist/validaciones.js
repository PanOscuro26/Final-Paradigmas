"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsearIdOCero = exports.parsearId = exports.parsearEnLista = exports.parsearOpcion = exports.parsearEtiquetas = exports.parsearFecha = exports.parsearDescripcion = exports.parsearTitulo = exports.PRIORIDADES = exports.DIFICULTADES = exports.ESTADOS = void 0;
/**
 * Validaciones de entrada. Todas las funciones son puras.
 * Cada parser recibe texto y devuelve un Resultado tipado.
 * @module validaciones
 */
const utilidades_1 = require("./utilidades");
const tipos_1 = require("./tipos");
Object.defineProperty(exports, "ESTADOS", { enumerable: true, get: function () { return tipos_1.ESTADOS; } });
Object.defineProperty(exports, "DIFICULTADES", { enumerable: true, get: function () { return tipos_1.DIFICULTADES; } });
Object.defineProperty(exports, "PRIORIDADES", { enumerable: true, get: function () { return tipos_1.PRIORIDADES; } });
const LIMITE_TITULO = 100;
const LIMITE_DESCRIPCION = 500;
const MASCARA_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
const MENSAJE_FECHA = 'Fecha inválida, usá el formato AAAA-MM-DD.';
/**
 * Valida un título: no vacío y hasta 100 caracteres.
 * @param texto Entrada del usuario.
 * @returns Título recortado o error.
 */
const parsearTitulo = (texto) => {
    const limpio = (0, utilidades_1.recortar)(texto);
    return (0, utilidades_1.validarCondicion)(limpio.length > 0 && limpio.length <= LIMITE_TITULO, limpio, `El título no puede estar vacío ni pasar de ${LIMITE_TITULO} caracteres.`);
};
exports.parsearTitulo = parsearTitulo;
/**
 * Valida una descripción: hasta 500 caracteres. Puede estar vacía.
 * @param texto Entrada del usuario.
 * @returns Descripción recortada o error.
 */
const parsearDescripcion = (texto) => {
    const limpio = (0, utilidades_1.recortar)(texto);
    return (0, utilidades_1.validarCondicion)(limpio.length <= LIMITE_DESCRIPCION, limpio, `La descripción no puede pasar de ${LIMITE_DESCRIPCION} caracteres.`);
};
exports.parsearDescripcion = parsearDescripcion;
/**
 * Indica si año, mes y día forman una fecha real (rechaza 2026-02-30).
 * @param anio Año completo.
 * @param mes Mes entre 1 y 12.
 * @param dia Día del mes.
 * @returns true si la fecha existe.
 */
const esFechaReal = (anio, mes, dia) => {
    const fecha = new Date(anio, mes - 1, dia);
    return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
};
/**
 * Valida una fecha AAAA-MM-DD. Texto vacío significa sin fecha (null).
 * @param texto Entrada del usuario.
 * @returns Fecha local, null, o error.
 */
const parsearFecha = (texto) => {
    const limpio = (0, utilidades_1.recortar)(texto);
    const partes = MASCARA_FECHA.exec(limpio);
    const [anio, mes, dia] = partes ? partes.slice(1).map(Number) : [0, 0, 0];
    return limpio === ''
        ? (0, tipos_1.exito)(null)
        : (0, utilidades_1.validarCondicion)(esFechaReal(anio, mes, dia), new Date(anio, mes - 1, dia), MENSAJE_FECHA);
};
exports.parsearFecha = parsearFecha;
/**
 * Separa etiquetas por coma, las normaliza en minúsculas y elimina duplicados.
 * @param texto Por ejemplo "Final, JS, final".
 * @returns Lista de etiquetas únicas.
 */
const parsearEtiquetas = (texto) => (0, tipos_1.exito)([...new Set(texto.split(',').map((e) => e.trim().toLowerCase()).filter((e) => e !== ''))]);
exports.parsearEtiquetas = parsearEtiquetas;
/**
 * Crea un parser que elige una opción por su número (desde 1).
 * @template T Tipo de las opciones.
 * @param opciones Opciones disponibles, en orden de presentación.
 * @param porDefecto Valor si el texto está vacío. Sin valor, Enter es inválido.
 * @returns Parser de la opción elegida.
 */
const parsearOpcion = (opciones, porDefecto) => (texto) => {
    const limpio = (0, utilidades_1.recortar)(texto);
    const elegida = opciones[Number(limpio) - 1];
    if (limpio === '' && porDefecto !== undefined)
        return (0, tipos_1.exito)(porDefecto);
    return elegida === undefined
        ? (0, tipos_1.fallo)(`Elegí un número entre 1 y ${opciones.length}.`)
        : (0, tipos_1.exito)(elegida);
};
exports.parsearOpcion = parsearOpcion;
/**
 * Crea un parser que acepta solo códigos de menú, sin distinguir mayúsculas.
 * @param validas Códigos válidos en minúsculas.
 * @param mensaje Mensaje si el código no es válido.
 * @returns Parser del código, en minúsculas.
 */
const parsearEnLista = (validas, mensaje = 'Opción inválida. Elegí una opción del menú.') => (texto) => {
    const limpio = (0, utilidades_1.recortar)(texto).toLowerCase();
    return (0, utilidades_1.validarCondicion)(validas.includes(limpio), limpio, mensaje);
};
exports.parsearEnLista = parsearEnLista;
/**
 * Crea un parser que acepta solo ids de tareas de la lista.
 * @param tareas Tareas válidas.
 * @returns Parser del id.
 */
const parsearId = (tareas) => (texto) => {
    const id = Number((0, utilidades_1.recortar)(texto));
    return (0, utilidades_1.validarCondicion)(tareas.some((t) => t.id === id), id, 'No existe una tarea activa con ese id.');
};
exports.parsearId = parsearId;
/**
 * Como parsearId, pero acepta 0 para volver.
 * @param tareas Tareas válidas.
 * @returns Parser del id o del 0.
 */
const parsearIdOCero = (tareas) => (texto) => (0, utilidades_1.recortar)(texto) === '0' ? (0, tipos_1.exito)(0) : (0, exports.parsearId)(tareas)(texto);
exports.parsearIdOCero = parsearIdOCero;
