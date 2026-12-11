"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tarea = void 0;
/**
 * Tarea del dominio. Sus atributos son privados y solo se leen mediante getters.
 * Los cambios se hacen con métodos que devuelven una tarea nueva.
 */
class Tarea {
    #datos;
    /**
     * Crea una tarea completando los valores por defecto.
     * @param datos Atributos de la tarea.
     */
    constructor(datos) {
        this.#datos = Object.freeze({
            id: datos.id,
            titulo: datos.titulo,
            descripcion: datos.descripcion ?? '',
            estado: datos.estado ?? 'Pendiente',
            dificultad: datos.dificultad ?? 'Fácil',
            prioridad: datos.prioridad ?? 'Media',
            etiquetas: Object.freeze([...(datos.etiquetas ?? [])]),
            creacion: datos.creacion,
            ultimaEdicion: datos.ultimaEdicion ?? datos.creacion,
            vencimiento: datos.vencimiento ?? null,
            eliminada: datos.eliminada ?? false,
        });
    }
    /** Identificador único. */
    get id() {
        return this.#datos.id;
    }
    /** Título. */
    get titulo() {
        return this.#datos.titulo;
    }
    /** Descripción. Cadena vacía si no tiene. */
    get descripcion() {
        return this.#datos.descripcion;
    }
    /** Estado actual. */
    get estado() {
        return this.#datos.estado;
    }
    /** Dificultad. */
    get dificultad() {
        return this.#datos.dificultad;
    }
    /** Prioridad. */
    get prioridad() {
        return this.#datos.prioridad;
    }
    /** Etiquetas, en solo lectura. */
    get etiquetas() {
        return this.#datos.etiquetas;
    }
    /** Fecha de creación. */
    get creacion() {
        return this.#datos.creacion;
    }
    /** Fecha de la última edición. */
    get ultimaEdicion() {
        return this.#datos.ultimaEdicion;
    }
    /** Fecha de vencimiento, o null si no tiene. */
    get vencimiento() {
        return this.#datos.vencimiento;
    }
    /** true si la tarea fue eliminada lógicamente. */
    get eliminada() {
        return this.#datos.eliminada;
    }
    /**
     * Devuelve una copia con los cambios aplicados. La original no se modifica.
     * @param cambios Campos a reemplazar.
     * @param ahora Momento de la edición, para "Última edición".
     * @returns Nueva tarea con los cambios.
     */
    actualizar(cambios, ahora) {
        return new Tarea({ ...this.#datos, ...cambios, ultimaEdicion: ahora });
    }
    /**
     * Eliminación lógica: devuelve una copia marcada como eliminada.
     * @param ahora Momento de la eliminación.
     * @returns Nueva tarea marcada como eliminada.
     */
    eliminar(ahora) {
        return this.actualizar({ eliminada: true }, ahora);
    }
    /**
     * Representación plana, lista para guardar en JSON.
     * @returns Atributos completos.
     */
    aJSON() {
        return { ...this.#datos };
    }
}
exports.Tarea = Tarea;
