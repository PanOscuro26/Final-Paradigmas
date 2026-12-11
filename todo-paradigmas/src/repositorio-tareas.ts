/**
 * Persistencia (OOP). Única clase que accede al sistema de archivos.
 * Escribe en un archivo temporal y luego lo renombra, para no dejar datos a medio escribir.
 * @module repositorio-tareas
 */
import * as fs from 'fs';
import { Tarea, type DatosTarea } from './tarea';
import { congelar, exigir } from './utilidades';

/** Campos que se guardan como texto y se reconstruyen como Date. */
const CAMPOS_FECHA: readonly string[] = ['creacion', 'ultimaEdicion', 'vencimiento'];

/**
 * Reviver para JSON.parse: convierte las fechas guardadas como texto en Date.
 * @param clave Nombre del campo.
 * @param valor Valor leído del JSON.
 * @returns Date si el campo es de fecha; el valor original en otro caso.
 */
const revivir = (clave: string, valor: unknown): unknown =>
  CAMPOS_FECHA.includes(clave) && valor !== null ? new Date(valor as string) : valor;

/**
 * Lee y valida el contenido del archivo JSON.
 * @param ruta Ruta del archivo.
 * @returns Datos crudos de cada tarea.
 * @throws {Error} Si el JSON es inválido o no es una lista.
 */
const leerDatos = (ruta: string): DatosTarea[] => {
  let datos: unknown;
  try {
    datos = JSON.parse(fs.readFileSync(ruta, 'utf8'), revivir);
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    throw new Error(`No se pudo leer ${ruta}: ${detalle}`);
  }
  exigir(Array.isArray(datos), `${ruta} no tiene el formato esperado (se esperaba una lista).`);
  return datos as DatosTarea[];
};

/** Guarda y carga tareas en un archivo JSON. */
export class RepositorioTareas {
  readonly #ruta: string;

  /**
   * @param ruta Archivo donde se guardan las tareas.
   */
  constructor(ruta: string) {
    this.#ruta = ruta;
  }

  /**
   * Lee las tareas del archivo. Si el archivo no existe, devuelve una lista vacía.
   * @returns Tareas leídas.
   * @throws {Error} Si el archivo existe pero está dañado.
   */
  cargar(): readonly Tarea[] {
    return fs.existsSync(this.#ruta)
      ? congelar(leerDatos(this.#ruta).map((d) => new Tarea(d)))
      : congelar([]);
  }

  /**
   * Guarda la lista completa. Escribe en un temporal y luego lo renombra.
   * @param tareas Lista completa a persistir.
   */
  guardar(tareas: readonly Tarea[]): void {
    const json = JSON.stringify(
      tareas.map((t) => t.aJSON()),
      null,
      2
    );
    const temporal = `${this.#ruta}.tmp`;
    fs.writeFileSync(temporal, json, 'utf8');
    fs.renameSync(temporal, this.#ruta);
  }
}
