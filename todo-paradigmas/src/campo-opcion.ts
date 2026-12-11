/**
 * Campo de edición con opciones numeradas (estado o dificultad).
 * @module campo-opcion
 */
import { CampoEdicion } from './campo-edicion';
import * as V from './validaciones';
import type { Resultado } from './tipos';

/**
 * Campo que elige una opción por número. Genérico: T es el conjunto de valores válidos.
 * @template T Tipo de las opciones.
 */
export class CampoOpcion<T extends string> extends CampoEdicion<T> {
  private readonly opciones: readonly T[];

  /**
   * @param opciones Opciones válidas, en orden de presentación.
   */
  constructor(opciones: readonly T[]) {
    super();
    this.opciones = opciones;
  }

  /**
   * @param texto Número de la opción.
   * @returns Opción elegida o error.
   */
  protected override validar(texto: string): Resultado<T> {
    return V.parsearOpcion(this.opciones)(texto);
  }
}
