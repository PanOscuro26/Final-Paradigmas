/**
 * Campo de edición del vencimiento.
 * @module campo-fecha
 */
import { CampoEdicion } from './campo-edicion';
import * as V from './validaciones';
import { recortar } from './utilidades';
import { type Resultado, exito } from './tipos';

/** Vencimiento AAAA-MM-DD. Un espacio lo borra (null). */
export class CampoFecha extends CampoEdicion<Date | null> {
  /**
   * @param texto Texto no vacío.
   * @returns Fecha validada, o null si era solo espacios.
   */
  protected override validar(texto: string): Resultado<Date | null> {
    return recortar(texto) === '' ? exito(null) : V.parsearFecha(texto);
  }
}
