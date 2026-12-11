"use strict";
/**
 * Tipos y constantes compartidos por todo el dominio.
 * Los valores permitidos se declaran como arreglos `as const` y de ellos se derivan los tipos,
 * así no hay que mantener dos listas que puedan desincronizarse.
 * @module tipos
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.fallo = exports.exito = exports.PRIORIDADES = exports.DIFICULTADES = exports.ESTADOS = void 0;
/** Estados posibles de una tarea. */
exports.ESTADOS = ['Pendiente', 'En Curso', 'Terminada', 'Cancelada'];
/** Dificultades posibles de una tarea. */
exports.DIFICULTADES = ['Fácil', 'Medio', 'Difícil'];
/** Prioridades posibles de una tarea. */
exports.PRIORIDADES = ['Alta', 'Media', 'Baja'];
/**
 * Crea un resultado exitoso.
 * @template T
 * @param valor Valor validado.
 * @returns Resultado con ok en true.
 */
const exito = (valor) => ({ ok: true, valor });
exports.exito = exito;
/**
 * Crea un resultado fallido.
 * @param error Mensaje para el usuario.
 * @returns Resultado con ok en false.
 */
const fallo = (error) => ({ ok: false, error });
exports.fallo = fallo;
