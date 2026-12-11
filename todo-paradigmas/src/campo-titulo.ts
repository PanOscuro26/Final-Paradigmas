/**
 * Campo de edición del título.
 * @module campo-titulo
 */
import { CampoEdicion } from './campo-edicion';
import * as V from './validaciones';
import type { Resultado } from './tipos';

/** Título de 1 a 100 caracteres. */
export class CampoTitulo extends CampoEdicion<string> {
  /**
   * @param texto Texto no vacío.
   * @returns Título validado.
   */
  protected override validar(texto: string): Resultado<string> {
    return V.parsearTitulo(texto);
  }
}
