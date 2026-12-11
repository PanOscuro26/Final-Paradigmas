/**
 * Campo de edición de la descripción.
 * @module campo-descripcion
 */
import { CampoEdicion } from './campo-edicion';
import * as V from './validaciones';
import { recortar } from './utilidades';
import { type Resultado, exito } from './tipos';

/** Descripción de hasta 500 caracteres. Un espacio la borra. */
export class CampoDescripcion extends CampoEdicion<string> {
  /**
   * @param texto Texto no vacío.
   * @returns Descripción validada, o cadena vacía si era solo espacios.
   */
  protected override validar(texto: string): Resultado<string> {
    return recortar(texto) === '' ? exito('') : V.parsearDescripcion(texto);
  }
}
