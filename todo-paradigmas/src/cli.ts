/**
 * Interfaz de consola. Cada menú es una función que recibe un Contexto
 * y devuelve el Contexto actualizado. Las reglas de negocio están en los demás módulos.
 * @module cli
 */
import * as readline from 'readline';
import * as path from 'path';
import * as V from './validaciones';
import * as C from './consultas';
import type { Criterio, CampoOrden } from './consultas';
import * as vista from './vista';
import { Tarea, type DatosTarea } from './tarea';
import { RepositorioTareas } from './repositorio-tareas';
import { congelar, despachar } from './utilidades';
import { FormateadorLinea } from './formateador-linea';
import { FormateadorDetalle } from './formateador-detalle';
import { FormateadorResumen } from './formateador-resumen';
import { CampoTitulo } from './campo-titulo';
import { CampoDescripcion } from './campo-descripcion';
import { CampoOpcion } from './campo-opcion';
import { CampoFecha } from './campo-fecha';
import type { CampoParseable } from './campo-edicion';
import type { Dificultad, Estado, Prioridad } from './tipos';

/** Función que pide una respuesta al usuario. */
export type Preguntar = (texto: string) => Promise<string>;

/** Estado de la sesión que recorren los menús. */
export interface Contexto {
  readonly preguntar: Preguntar;
  readonly repo: RepositorioTareas;
  readonly tareas: readonly Tarea[];
}

/** Datos que se piden en el formulario de alta. */
type Formulario = Pick<
  DatosTarea,
  'titulo' | 'descripcion' | 'estado' | 'dificultad' | 'prioridad' | 'etiquetas' | 'vencimiento'
>;

/** Error que indica que la entrada se cerró. */
class EntradaCerrada extends Error {
  constructor() {
    super('Entrada cerrada.');
    this.name = 'EntradaCerrada';
  }
}

const ARCHIVO = process.env.TAREAS_ARCHIVO ?? path.join(__dirname, '..', 'tareas.json');

/** Etiqueta mostrada -> campo interno para ordenar. */
const ORDENES: Readonly<Record<string, CampoOrden>> = congelar({
  'Alfabético': 'titulo',
  'Vencimiento': 'vencimiento',
  'Creación': 'creacion',
  'Dificultad': 'dificultad',
});

/** Filtros del menú "Ver mis tareas". */
const FILTROS_VER: Readonly<Record<string, { readonly nombre: string; readonly aplicar: Criterio }>> = congelar({
  '1': { nombre: 'Todas las tareas', aplicar: C.vigentes },
  '2': { nombre: 'Pendientes', aplicar: C.filtrarPorEstado('Pendiente') },
  '3': { nombre: 'En curso', aplicar: C.filtrarPorEstado('En Curso') },
  '4': { nombre: 'Terminadas', aplicar: C.filtrarPorEstado('Terminada') },
  '5': { nombre: 'Canceladas', aplicar: C.filtrarPorEstado('Cancelada') },
});

const MENU_PRINCIPAL: readonly string[] = congelar([
  '1) Ver mis tareas',
  '2) Buscar una tarea',
  '3) Agregar una tarea',
  '4) Consultas y estadísticas',
  '0) Salir',
]);

const MENU_VER: readonly string[] = congelar([
  '1) Todas',
  '2) Pendientes',
  '3) En curso',
  '4) Terminadas',
  '5) Canceladas',
  '0) Volver',
]);

/** Formateadores: cada uno responde a formatear() según su subclase. */
const LINEA = new FormateadorLinea();
const DETALLE = new FormateadorDetalle();
const RESUMEN = new FormateadorResumen();

/** Campos editables, uno por atributo. Cada uno sabe validar su tipo. */
const CAMPOS_EDICION = {
  titulo: new CampoTitulo(),
  descripcion: new CampoDescripcion(),
  estado: new CampoOpcion<Estado>(V.ESTADOS),
  dificultad: new CampoOpcion<Dificultad>(V.DIFICULTADES),
  vencimiento: new CampoFecha(),
} as const;

/**
 * Crea el lector de entrada. Usa el iterador asíncrono de readline, que no pierde
 * líneas que llegan juntas (por ejemplo, al redirigir la entrada).
 * @param input Fuente de entrada.
 * @returns Función para preguntar y función para cerrar.
 */
const crearLector = (input: NodeJS.ReadableStream): { preguntar: Preguntar; cerrar: () => void } => {
  const rl = readline.createInterface({ input, terminal: false });
  const lineas = rl[Symbol.asyncIterator]();
  return {
    preguntar: async (texto: string): Promise<string> => {
      process.stdout.write(texto);
      const { value, done } = await lineas.next();
      if (done) throw new EntradaCerrada();
      return value;
    },
    cerrar: () => rl.close(),
  };
};

/**
 * Pregunta hasta obtener una respuesta válida. Informa el error de cada intento.
 * @template T Tipo del valor validado.
 * @param preguntar Función de entrada.
 * @param texto Pregunta a mostrar.
 * @param parser Validación de la respuesta.
 * @returns Valor validado.
 */
const pedirValido = async <T>(
  preguntar: Preguntar,
  texto: string,
  parser: (respuesta: string) => { ok: true; valor: T } | { ok: false; error: string }
): Promise<T> => {
  const resultado = parser(await preguntar(texto));
  return resultado.ok
    ? resultado.valor
    : (console.log(resultado.error), pedirValido(preguntar, texto, parser));
};

/**
 * Quita los campos sin cambio (undefined). Conserva null, que significa borrar.
 * @template T Forma de los cambios.
 * @param entradas Valores recogidos de los campos.
 * @returns Solo los campos con cambio.
 */
const armarCambios = <T extends object>(entradas: T): Partial<T> =>
  Object.fromEntries(Object.entries(entradas).filter(([, valor]) => valor !== undefined)) as Partial<T>;

/**
 * Guarda la lista y devuelve el contexto actualizado.
 * @param ctx Contexto actual.
 * @param tareas Lista nueva.
 * @returns Contexto con la lista nueva.
 */
const guardar = (ctx: Contexto, tareas: readonly Tarea[]): Contexto => {
  ctx.repo.guardar(tareas);
  return { ...ctx, tareas };
};

/**
 * Busca una tarea por id. Lanza error si no existe, porque la validación previa
 * garantiza que el id es correcto.
 * @param tareas Tareas donde buscar.
 * @param id Id buscado.
 * @returns Tarea encontrada.
 * @throws {Error} Si no existe.
 */
const buscarTarea = (tareas: readonly Tarea[], id: number): Tarea => {
  const encontrada = tareas.find((t) => t.id === id);
  if (encontrada === undefined) throw new Error(`No existe la tarea ${id}.`);
  return encontrada;
};

/**
 * Pide los datos de una tarea nueva, campo por campo.
 * @param preguntar Función de entrada.
 * @returns Datos validados.
 */
const pedirDatosTarea = async (preguntar: Preguntar): Promise<Formulario> => ({
  titulo: await pedirValido(preguntar, 'Título (máx 100): ', V.parsearTitulo),
  descripcion: await pedirValido(preguntar, 'Descripción (opcional, máx 500): ', V.parsearDescripcion),
  estado: await pedirValido(
    preguntar,
    `Estado ${vista.formatearOpciones(V.ESTADOS)} [Enter = Pendiente]: `,
    V.parsearOpcion(V.ESTADOS, 'Pendiente')
  ),
  dificultad: await pedirValido(
    preguntar,
    `Dificultad ${vista.formatearOpciones(V.DIFICULTADES)} [Enter = Fácil]: `,
    V.parsearOpcion(V.DIFICULTADES, 'Fácil')
  ),
  prioridad: await pedirValido(
    preguntar,
    `Prioridad ${vista.formatearOpciones(V.PRIORIDADES)} [Enter = Media]: `,
    V.parsearOpcion<Prioridad>(V.PRIORIDADES, 'Media')
  ),
  etiquetas: await pedirValido(preguntar, 'Etiquetas separadas por coma (opcional): ', V.parsearEtiquetas),
  vencimiento: await pedirValido(preguntar, 'Vencimiento AAAA-MM-DD (opcional): ', V.parsearFecha),
});

/**
 * Muestra una lista y permite abrir el detalle de una tarea.
 * @param ctx Contexto actual.
 * @param titulo Encabezado del listado.
 * @param criterio Filtra y ordena las tareas a mostrar.
 * @param mensajeVacio Texto si la lista queda vacía.
 * @returns Contexto actualizado.
 */
const listado = async (
  ctx: Contexto,
  titulo: string,
  criterio: Criterio,
  mensajeVacio: string
): Promise<Contexto> => {
  const lista = criterio(ctx.tareas);
  console.log(`\n-- ${titulo} (${lista.length}) --`);
  console.log(LINEA.formatearLista(lista, mensajeVacio));
  return lista.length === 0 ? ctx : seleccionarDetalle(ctx, titulo, criterio, mensajeVacio, lista);
};

/**
 * Pide el id de una tarea de la lista. 0 vuelve al listado anterior.
 * @param ctx Contexto actual.
 * @param titulo Encabezado del listado.
 * @param criterio Criterio del listado.
 * @param mensajeVacio Texto si la lista queda vacía.
 * @param lista Tareas mostradas.
 * @returns Contexto actualizado.
 */
const seleccionarDetalle = async (
  ctx: Contexto,
  titulo: string,
  criterio: Criterio,
  mensajeVacio: string,
  lista: readonly Tarea[]
): Promise<Contexto> => {
  const id = await pedirValido(
    ctx.preguntar,
    'Id para ver el detalle (0 = volver): ',
    V.parsearIdOCero(lista)
  );
  return id === 0 ? ctx : listado(await menuDetalle(ctx, id), titulo, criterio, mensajeVacio);
};

/**
 * Muestra el detalle de una tarea y ejecuta la acción elegida (E, D o 0).
 * @param ctx Contexto actual.
 * @param id Id de la tarea.
 * @returns Contexto actualizado.
 */
const menuDetalle = async (ctx: Contexto, id: number): Promise<Contexto> => {
  console.log(DETALLE.formatear(buscarTarea(ctx.tareas, id)));
  const eleccion = await pedirValido(
    ctx.preguntar,
    'E = editar, D = eliminar, 0 = volver: ',
    V.parsearEnLista(['e', 'd', '0'])
  );
  return despachar(ACCIONES_DETALLE, eleccion, ctx, id);
};

/**
 * Pide confirmación y elimina lógicamente la tarea si se confirma.
 * @param ctx Contexto actual.
 * @param id Id de la tarea.
 * @returns Contexto actualizado.
 */
const confirmarEliminacion = async (ctx: Contexto, id: number): Promise<Contexto> => {
  const respuesta = await pedirValido(
    ctx.preguntar,
    '¿Eliminar esta tarea? (s/n): ',
    V.parsearEnLista(['s', 'n'])
  );
  return respuesta === 'n' ? ctx : eliminarTarea(ctx, id);
};

/**
 * Marca la tarea como eliminada y guarda.
 * @param ctx Contexto actual.
 * @param id Id de la tarea.
 * @returns Contexto actualizado.
 */
const eliminarTarea = (ctx: Contexto, id: number): Contexto => {
  const ahora = new Date();
  console.log('Tarea eliminada.');
  return guardar(ctx, ctx.tareas.map((t) => (t.id === id ? t.eliminar(ahora) : t)));
};

/**
 * Edita los campos de una tarea. Enter no modifica; un espacio borra descripción o vencimiento.
 * @param ctx Contexto actual.
 * @param id Id de la tarea.
 * @returns Contexto con el detalle actualizado.
 */
const menuEditar = async (ctx: Contexto, id: number): Promise<Contexto> => {
  const actual = buscarTarea(ctx.tareas, id);
  console.log('Enter = no modificar. Un espacio = borrar descripción o vencimiento.');
  const pedirCampo = <T>(texto: string, campo: CampoParseable<T>): Promise<T | undefined> =>
    pedirValido(ctx.preguntar, texto, (respuesta) => campo.parsear(respuesta));
  const cambios: Partial<DatosTarea> = armarCambios({
    titulo: await pedirCampo(`Título [${actual.titulo}]: `, CAMPOS_EDICION.titulo),
    descripcion: await pedirCampo('Descripción: ', CAMPOS_EDICION.descripcion),
    estado: await pedirCampo(
      `Estado ${vista.formatearOpciones(V.ESTADOS)} [actual: ${actual.estado}]: `,
      CAMPOS_EDICION.estado
    ),
    dificultad: await pedirCampo(
      `Dificultad ${vista.formatearOpciones(V.DIFICULTADES)} [actual: ${actual.dificultad}]: `,
      CAMPOS_EDICION.dificultad
    ),
    vencimiento: await pedirCampo(
      `Vencimiento AAAA-MM-DD [actual: ${vista.vencimientoTexto(actual)}]: `,
      CAMPOS_EDICION.vencimiento
    ),
  });
  const ahora = new Date();
  const nuevoCtx = guardar(ctx, ctx.tareas.map((t) => (t.id === id ? t.actualizar(cambios, ahora) : t)));
  console.log('Tarea guardada.');
  return menuDetalle(nuevoCtx, id);
};

/**
 * Pide el orden y muestra las tareas del filtro elegido.
 * @param ctx Contexto actual.
 * @param eleccion Opción del menú "Ver mis tareas".
 * @returns Contexto actualizado.
 */
const listarSegunFiltro = async (ctx: Contexto, eleccion: string): Promise<Contexto> => {
  const orden = await pedirValido(
    ctx.preguntar,
    `Ordenar por ${vista.formatearOpciones(Object.keys(ORDENES))} [Enter = Alfabético]: `,
    V.parsearOpcion(Object.keys(ORDENES), 'Alfabético')
  );
  const { nombre, aplicar } = FILTROS_VER[eleccion];
  return listado(
    ctx,
    nombre,
    (tareas) => C.ordenarPor(ORDENES[orden])(aplicar(tareas)),
    'No hay tareas para esta condición.'
  );
};

/**
 * Menú "Ver mis tareas". Se repite hasta elegir 0.
 * @param ctx Contexto actual.
 * @returns Contexto actualizado.
 */
const menuVerTareas = async (ctx: Contexto): Promise<Contexto> => {
  console.log(vista.formatearMenu('VER MIS TAREAS', MENU_VER));
  const eleccion = await pedirValido(ctx.preguntar, 'Opción: ', V.parsearEnLista(['0', '1', '2', '3', '4', '5']));
  return eleccion === '0' ? ctx : menuVerTareas(await listarSegunFiltro(ctx, eleccion));
};

/**
 * Busca tareas por título y muestra los resultados.
 * @param ctx Contexto actual.
 * @returns Contexto actualizado.
 */
const menuBuscar = async (ctx: Contexto): Promise<Contexto> => {
  const texto = (await ctx.preguntar('Texto a buscar en los títulos (vacío = volver): ')).trim();
  return texto === ''
    ? ctx
    : listado(
        ctx,
        `Resultados para "${texto}"`,
        (tareas) => C.ordenarPor('titulo')(C.buscarPorTitulo(texto)(tareas)),
        `No se encontraron tareas con "${texto}".`
      );
};

/**
 * Agrega una tarea con id, creación y última edición automáticos.
 * @param ctx Contexto actual.
 * @returns Contexto con la tarea agregada.
 */
const accionAgregar = async (ctx: Contexto): Promise<Contexto> => {
  const datos = await pedirDatosTarea(ctx.preguntar);
  const ahora = new Date();
  const nueva = new Tarea({
    ...datos,
    id: C.siguienteId(ctx.tareas),
    creacion: ahora,
    ultimaEdicion: ahora,
  });
  console.log('Tarea guardada.');
  return guardar(ctx, [...ctx.tareas, nueva]);
};

/**
 * Lista las tareas que comparten etiqueta con una tarea de referencia.
 * @param ctx Contexto actual.
 * @returns Contexto actualizado.
 */
const ejecutarRelacionadas = async (ctx: Contexto): Promise<Contexto> => {
  const activas = C.vigentes(ctx.tareas);
  console.log(RESUMEN.formatearLista(activas));
  const id = await pedirValido(ctx.preguntar, 'Id de la tarea de referencia: ', V.parsearId(activas));
  return listado(
    ctx,
    `Relacionadas con la tarea ${id}`,
    (tareas) => {
      const origen = tareas.find((t) => t.id === id);
      return origen === undefined ? [] : C.ordenarPor('titulo')(C.tareasRelacionadas(origen)(tareas));
    },
    'No hay tareas relacionadas (comparten una etiqueta).'
  );
};

/**
 * Adapta un criterio para ordenar el resultado por título.
 * @param criterio Filtro base.
 * @returns Criterio con orden alfabético.
 */
const porTitulo =
  (criterio: Criterio): Criterio =>
  (tareas) =>
    C.ordenarPor('titulo')(criterio(tareas));

/** Consultas del menú "Consultas y estadísticas". */
const CONSULTAS: Readonly<
  Record<string, { readonly nombre: string; readonly ejecutar: (ctx: Contexto) => Promise<Contexto> }>
> = congelar({
  '1': {
    nombre: 'Estadísticas',
    ejecutar: async (ctx: Contexto): Promise<Contexto> => {
      console.log(vista.formatearEstadisticas(C.estadisticas(ctx.tareas)));
      return ctx;
    },
  },
  '2': {
    nombre: 'Tareas de prioridad alta',
    ejecutar: (ctx: Contexto) =>
      listado(ctx, 'Prioridad alta', porTitulo(C.tareasAltaPrioridad), 'No hay tareas de prioridad alta.'),
  },
  '3': {
    nombre: 'Tareas vencidas',
    ejecutar: (ctx: Contexto) =>
      listado(
        ctx,
        'Vencidas',
        (tareas) => C.ordenarPor('vencimiento')(C.tareasVencidas(new Date())(tareas)),
        'No hay tareas vencidas.'
      ),
  },
  '4': {
    nombre: 'Tareas relacionadas a una tarea',
    ejecutar: (ctx: Contexto) => ejecutarRelacionadas(ctx),
  },
});

const MENU_CONSULTAS: readonly string[] = congelar([
  ...Object.entries(CONSULTAS).map(([clave, { nombre }]) => `${clave}) ${nombre}`),
  '0) Volver',
]);

/**
 * Menú "Consultas y estadísticas". Se repite hasta elegir 0.
 * @param ctx Contexto actual.
 * @returns Contexto actualizado.
 */
const menuConsultas = async (ctx: Contexto): Promise<Contexto> => {
  console.log(vista.formatearMenu('CONSULTAS', MENU_CONSULTAS));
  const eleccion = await pedirValido(ctx.preguntar, 'Opción: ', V.parsearEnLista(['0', ...Object.keys(CONSULTAS)]));
  return eleccion === '0' ? ctx : menuConsultas(await CONSULTAS[eleccion].ejecutar(ctx));
};

/** Acciones del menú de detalle, indexadas por tecla. */
const ACCIONES_DETALLE: Readonly<Record<string, (ctx: Contexto, id: number) => Promise<Contexto>>> = congelar({
  e: (ctx: Contexto, id: number) => menuEditar(ctx, id),
  d: (ctx: Contexto, id: number) => confirmarEliminacion(ctx, id),
  '0': (ctx: Contexto) => Promise.resolve(ctx),
});

/** Acciones del menú principal, indexadas por opción. */
const ACCIONES_PRINCIPAL: Readonly<Record<string, (ctx: Contexto) => Promise<Contexto>>> = congelar({
  '1': menuVerTareas,
  '2': menuBuscar,
  '3': accionAgregar,
  '4': menuConsultas,
});

/**
 * Menú principal. Se repite hasta elegir 0.
 * @param ctx Contexto actual.
 * @returns Contexto final.
 */
const menuPrincipal = async (ctx: Contexto): Promise<Contexto> => {
  console.log(vista.formatearMenu('TAREAS', MENU_PRINCIPAL));
  const eleccion = await pedirValido(ctx.preguntar, 'Opción: ', V.parsearEnLista(['0', '1', '2', '3', '4']));
  return eleccion === '0' ? ctx : menuPrincipal(await despachar(ACCIONES_PRINCIPAL, eleccion, ctx));
};

/**
 * Mensaje a mostrar al terminar por un error.
 * @param error Error capturado.
 * @returns Texto para el usuario.
 */
const mensajeDeError = (error: unknown): string =>
  error instanceof EntradaCerrada
    ? '\nEntrada cerrada. Lo guardado hasta ahora se conserva.'
    : `Error: ${error instanceof Error ? error.message : String(error)}`;

/**
 * Punto de entrada: abre el archivo, ejecuta el menú principal y cierra la entrada.
 * @returns Promesa que se resuelve al terminar la sesión.
 */
const main = async (): Promise<void> => {
  const lector = crearLector(process.stdin);
  try {
    const repo = new RepositorioTareas(ARCHIVO);
    await menuPrincipal({ preguntar: lector.preguntar, repo, tareas: repo.cargar() });
    console.log('Chau!');
  } catch (error) {
    const esCierre = error instanceof EntradaCerrada;
    (esCierre ? console.log : console.error)(mensajeDeError(error));
    process.exitCode = esCierre ? 0 : 1;
  } finally {
    lector.cerrar();
  }
};

void main();
