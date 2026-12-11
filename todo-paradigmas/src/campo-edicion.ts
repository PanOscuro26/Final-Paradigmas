/**
 * Campo editable de una tarea. Enter (texto vacío) no modifica el campo.
 * @module campo-edicion
 */
import { type Resultado, exito } from './tipos';

/**
 * Interfaz: cualquier campo que sepa interpretar una respuesta del usuario.
 * El tipo T es el valor que produce; undefined significa "no modificar".
 */
export interface CampoParseable<T> {
  /**
   * @param texto Respuesta del usuario.
   * @returns Valor interpretado, undefined para no modificar, o error.
   */
  parsear(texto: string): Resultado<T | undefined>;
}

/**
 * Clase abstracta de campo editable. parsear() es el método plantilla:
 * el texto vacío no modifica el campo, y cualquier otro se valida con validar().
 * @template T Tipo del valor del campo.
 */
export abstract class CampoEdicion<T> implements CampoParseable<T> {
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
  parsear(texto: string): Resultado<T | undefined> {
    return texto === '' ? exito(undefined) : this.validar(texto);
  }

  /**
   * Valida un texto no vacío. Cada subclase define sus reglas.
   * @param texto Texto no vacío.
   * @returns Resultado de la validación.
   */
  protected abstract validar(texto: string): Resultado<T>;
}
