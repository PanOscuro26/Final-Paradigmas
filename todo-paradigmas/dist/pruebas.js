"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Pruebas del proyecto. Ejecutar con: npm test (o node dist/pruebas.js).
 * Sin dependencias externas. Usa archivos temporales: no toca tareas.json.
 * @module pruebas
 */
const assert = __importStar(require("assert"));
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const V = __importStar(require("./validaciones"));
const C = __importStar(require("./consultas"));
const FormatoDetalle = __importStar(require("./formateador-detalle"));
const tarea_1 = require("./tarea");
const repositorio_tareas_1 = require("./repositorio-tareas");
const formateador_1 = require("./formateador");
const formateador_linea_1 = require("./formateador-linea");
const formateador_detalle_1 = require("./formateador-detalle");
const formateador_resumen_1 = require("./formateador-resumen");
const campo_edicion_1 = require("./campo-edicion");
const campo_titulo_1 = require("./campo-titulo");
const campo_descripcion_1 = require("./campo-descripcion");
const campo_opcion_1 = require("./campo-opcion");
const campo_fecha_1 = require("./campo-fecha");
const ahora = new Date(2026, 11, 2, 12, 0);
/**
 * Crea una tarea de prueba con la fecha de creación fija.
 * @param datos Atributos de la tarea.
 * @returns Tarea nueva.
 */
const crear = (datos) => new tarea_1.Tarea({ creacion: ahora, ...datos });
/**
 * Obtiene el valor de un resultado exitoso y falla si no lo es.
 * @template T Tipo del valor.
 * @param r Resultado a leer.
 * @returns Valor exitoso.
 */
const valorDe = (r) => {
    if (!r.ok)
        throw new Error(`Se esperaba éxito y llegó: ${r.error}`);
    return r.valor;
};
const pruebas = [];
/**
 * Registra una prueba.
 * @param nombre Descripción de la prueba.
 * @param fn Cuerpo de la prueba.
 */
const prueba = (nombre, fn) => {
    pruebas.push({ nombre, fn });
};
prueba('parsearTitulo rechaza vacío y títulos de más de 100 caracteres', () => {
    assert.equal(V.parsearTitulo('   ').ok, false);
    assert.equal(V.parsearTitulo('x'.repeat(101)).ok, false);
    assert.deepEqual(V.parsearTitulo('  Hola  '), { ok: true, valor: 'Hola' });
});
prueba('parsearOpcion usa el valor por defecto con Enter y rechaza fuera de rango', () => {
    assert.equal(valorDe(V.parsearOpcion(V.ESTADOS, 'Pendiente')('')), 'Pendiente');
    assert.equal(V.parsearOpcion(V.ESTADOS)('9').ok, false);
    assert.equal(valorDe(V.parsearOpcion(V.ESTADOS)('2')), 'En Curso');
});
prueba('parsearFecha valida fechas reales en formato AAAA-MM-DD', () => {
    assert.equal(valorDe(V.parsearFecha('')), null);
    assert.equal(V.parsearFecha('2026-02-30').ok, false);
    assert.equal(V.parsearFecha('05/12/2026').ok, false);
    const fecha = valorDe(V.parsearFecha('2026-12-05'));
    assert.ok(fecha instanceof Date);
    assert.equal(fecha.getDate(), 5);
    assert.equal(fecha.getMonth(), 11);
});
prueba('parsearEnLista ignora mayúsculas y rechaza opciones fuera del menú', () => {
    assert.equal(valorDe(V.parsearEnLista(['e', '0'])(' E ')), 'e');
    assert.equal(V.parsearEnLista(['e', '0'])('x').ok, false);
});
prueba('parsearIdOCero acepta 0 para volver', () => {
    const tareas = [crear({ id: 1, titulo: 'a' })];
    assert.equal(valorDe(V.parsearIdOCero(tareas)('0')), 0);
    assert.equal(valorDe(V.parsearIdOCero(tareas)('1')), 1);
    assert.equal(V.parsearIdOCero(tareas)('7').ok, false);
});
prueba('campos de edición: Enter no modifica, espacio borra, valor nuevo se acepta', () => {
    assert.equal(valorDe(new campo_titulo_1.CampoTitulo().parsear('')), undefined);
    assert.equal(valorDe(new campo_descripcion_1.CampoDescripcion().parsear('')), undefined);
    assert.equal(valorDe(new campo_descripcion_1.CampoDescripcion().parsear('   ')), '');
    assert.equal(valorDe(new campo_descripcion_1.CampoDescripcion().parsear('hola')), 'hola');
    assert.equal(valorDe(new campo_fecha_1.CampoFecha().parsear('   ')), null);
    assert.equal(valorDe(new campo_opcion_1.CampoOpcion(V.ESTADOS).parsear('')), undefined);
    assert.equal(valorDe(new campo_opcion_1.CampoOpcion(V.ESTADOS).parsear('3')), 'Terminada');
});
prueba('las clases abstractas no se pueden instanciar (en compilación y en ejecución)', () => {
    // @ts-expect-error Formateador es abstracta: TypeScript rechaza este uso al compilar
    assert.throws(() => new formateador_1.Formateador(), TypeError);
    // @ts-expect-error CampoEdicion es abstracta: TypeScript rechaza este uso al compilar
    assert.throws(() => new campo_edicion_1.CampoEdicion(), TypeError);
});
prueba('herencia: cada subclase es un Formateador', () => {
    const formateadores = [new formateador_linea_1.FormateadorLinea(), new formateador_detalle_1.FormateadorDetalle(), new formateador_resumen_1.FormateadorResumen()];
    assert.ok(formateadores.every((f) => f instanceof formateador_1.Formateador));
});
prueba('polimorfismo: el mismo mensaje formatear() produce salidas distintas por subclase', () => {
    const t = crear({ id: 1, titulo: 'Estudiar', dificultad: 'Difícil' });
    const formateadores = [new formateador_linea_1.FormateadorLinea(), new formateador_detalle_1.FormateadorDetalle(), new formateador_resumen_1.FormateadorResumen()];
    const salidas = formateadores.map((f) => f.formatear(t));
    assert.equal(new Set(salidas).size, 3);
    assert.match(salidas[0], /★★★/);
    assert.equal(salidas[2], '[1] Estudiar');
});
prueba('sobreescritura obligatoria: una subclase sin formatear() no compila y falla si se ejecuta', () => {
    // @ts-expect-error falta implementar formatear(): TypeScript lo exige al compilar
    class Incompleto extends formateador_1.Formateador {
    }
    assert.throws(() => new Incompleto().formatearLista([crear({ id: 1, titulo: 'a' })]), TypeError);
});
prueba('sobrecarga: formatearLista acepta uno o dos argumentos', () => {
    const lista = [crear({ id: 1, titulo: 'a' }), crear({ id: 2, titulo: 'b' })];
    const resumen = new formateador_resumen_1.FormateadorResumen();
    assert.equal(resumen.formatearLista(lista), '[1] a\n[2] b');
    assert.equal(resumen.formatearLista([], 'vacío'), 'vacío');
    assert.equal(resumen.formatearLista([]), 'No hay tareas para mostrar.');
});
prueba('parsearEtiquetas normaliza y elimina duplicados', () => {
    assert.deepEqual(valorDe(V.parsearEtiquetas(' A, b, a,')), ['a', 'b']);
});
prueba('actualizar y eliminar devuelven copias sin modificar la original', () => {
    const original = crear({ id: 1, titulo: 'a' });
    const cambiada = original.actualizar({ titulo: 'b' }, ahora);
    const borrada = original.eliminar(ahora);
    assert.equal(original.titulo, 'a');
    assert.equal(cambiada.titulo, 'b');
    assert.equal(original.eliminada, false);
    assert.equal(borrada.eliminada, true);
});
prueba('las etiquetas de una tarea son de solo lectura', () => {
    const t = crear({ id: 1, titulo: 'a', etiquetas: ['x'] });
    // @ts-expect-error las etiquetas son readonly: TypeScript impide modificarlas
    assert.throws(() => t.etiquetas.push('y'));
});
prueba('orden alfabético en español ignora acentos y mayúsculas', () => {
    const tareas = [
        crear({ id: 2, titulo: 'Zeta' }),
        crear({ id: 1, titulo: 'Árbol' }),
        crear({ id: 3, titulo: 'beta' }),
    ];
    assert.deepEqual(C.ordenarPor('titulo')(tareas).map((t) => t.id), [1, 3, 2]);
});
prueba('orden por vencimiento (sin fecha va al final)', () => {
    const tareas = [
        crear({ id: 1, titulo: 'a', vencimiento: new Date(2027, 0, 1) }),
        crear({ id: 2, titulo: 'b' }),
        crear({ id: 3, titulo: 'c', vencimiento: new Date(2026, 5, 1) }),
    ];
    assert.deepEqual(C.ordenarPor('vencimiento')(tareas).map((t) => t.id), [3, 1, 2]);
});
prueba('vencida = el día de vencimiento ya pasó (hoy todavía no vence)', () => {
    const tareas = [
        crear({ id: 1, titulo: 'ayer', vencimiento: new Date(2026, 11, 1) }),
        crear({ id: 2, titulo: 'hoy', vencimiento: new Date(2026, 11, 2) }),
        crear({ id: 3, titulo: 'mañana', vencimiento: new Date(2026, 11, 3) }),
    ];
    assert.deepEqual(C.tareasVencidas(ahora)(tareas).map((t) => t.id), [1]);
});
prueba('vencidas excluyen terminadas, canceladas y eliminadas', () => {
    const ayer = new Date(2026, 11, 1);
    const tareas = [
        crear({ id: 1, titulo: 'a', vencimiento: ayer }),
        crear({ id: 2, titulo: 'b', vencimiento: ayer, estado: 'Terminada' }),
        crear({ id: 3, titulo: 'c', vencimiento: ayer, estado: 'Cancelada' }),
        crear({ id: 4, titulo: 'd', vencimiento: ayer }).eliminar(ahora),
    ];
    assert.deepEqual(C.tareasVencidas(ahora)(tareas).map((t) => t.id), [1]);
});
prueba('tareas relacionadas comparten etiqueta y no incluyen la propia', () => {
    const origen = crear({ id: 1, titulo: 'a', etiquetas: ['final'] });
    const tareas = [
        origen,
        crear({ id: 2, titulo: 'b', etiquetas: ['final', 'js'] }),
        crear({ id: 3, titulo: 'c', etiquetas: ['otra'] }),
    ];
    assert.deepEqual(C.tareasRelacionadas(origen)(tareas).map((t) => t.id), [2]);
});
prueba('prioridad alta excluye eliminadas', () => {
    const tareas = [
        crear({ id: 1, titulo: 'a', prioridad: 'Alta' }),
        crear({ id: 2, titulo: 'b', prioridad: 'Alta' }).eliminar(ahora),
        crear({ id: 3, titulo: 'c', prioridad: 'Baja' }),
    ];
    assert.deepEqual(C.tareasAltaPrioridad(tareas).map((t) => t.id), [1]);
});
prueba('estadísticas: total y porcentajes, sin contar eliminadas', () => {
    const tareas = [
        crear({ id: 1, titulo: 'a', estado: 'Pendiente', dificultad: 'Fácil' }),
        crear({ id: 2, titulo: 'b', estado: 'Terminada', dificultad: 'Difícil' }),
        crear({ id: 3, titulo: 'c' }).eliminar(ahora),
    ];
    const e = C.estadisticas(tareas);
    assert.equal(e.total, 2);
    assert.equal(e.porEstado.find((f) => f.valor === 'Pendiente')?.porcentaje, 50);
    assert.equal(e.porDificultad.find((f) => f.valor === 'Difícil')?.cantidad, 1);
});
prueba('estadísticas sin tareas no dividen por cero', () => {
    const e = C.estadisticas([]);
    assert.equal(e.total, 0);
    assert.equal(e.porEstado[0].porcentaje, 0);
});
prueba('buscar por título ignora mayúsculas y espacios', () => {
    const tareas = [crear({ id: 1, titulo: 'Alfajor' }), crear({ id: 2, titulo: 'Beta' })];
    assert.deepEqual(C.buscarPorTitulo('  ALF ')(tareas).map((t) => t.id), [1]);
});
prueba('siguienteId es el máximo + 1', () => {
    assert.equal(C.siguienteId([]), 1);
    assert.equal(C.siguienteId([crear({ id: 7, titulo: 'a' })]), 8);
});
prueba('el detalle muestra "Sin datos" y estrellas según la dificultad', () => {
    const texto = new FormatoDetalle.FormateadorDetalle().formatear(crear({ id: 1, titulo: 'x', dificultad: 'Medio' }));
    assert.match(texto, /Sin datos/);
    assert.match(texto, /★★☆/);
});
prueba('el repositorio devuelve lista vacía si no hay archivo', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-'));
    try {
        assert.equal(new repositorio_tareas_1.RepositorioTareas(path.join(dir, 'no.json')).cargar().length, 0);
    }
    finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
prueba('el repositorio guarda y vuelve a leer con fechas reales', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-'));
    try {
        const repo = new repositorio_tareas_1.RepositorioTareas(path.join(dir, 't.json'));
        const vence = new Date(2026, 11, 5);
        repo.guardar([crear({ id: 1, titulo: 'a', vencimiento: vence, etiquetas: ['x'] })]);
        const [leida] = repo.cargar();
        assert.equal(leida.titulo, 'a');
        assert.ok(leida.vencimiento instanceof Date);
        assert.equal(leida.vencimiento.getTime(), vence.getTime());
        assert.deepEqual([...leida.etiquetas], ['x']);
    }
    finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
prueba('flujo completo por consola: menús, búsqueda, edición, eliminación y opción inválida', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-'));
    const archivo = path.join(dir, 'tareas.json');
    const entrada = [
        '9',
        '3', 'Estudiar', '', '1', '1', '1', 'final, js', '2020-01-01',
        '3', 'Comprar', '', '', '', '', '', '',
        '1', '1', '', '0', '0',
        '4', '1', '0',
        '2', 'estud', '1', 'e', '', ' ', '', '3', ' ', '0', '0',
        '1', '1', '', '2', 'd', 's', '0', '0', '0',
    ].join('\n') + '\n';
    try {
        const res = (0, child_process_1.spawnSync)(process.execPath, [path.join(__dirname, 'cli.js')], {
            input: entrada,
            env: { ...process.env, TAREAS_ARCHIVO: archivo },
            encoding: 'utf8',
        });
        assert.equal(res.status, 0, res.stderr);
        assert.match(res.stdout, /Opción inválida/);
        assert.match(res.stdout, /Total de tareas: 2/);
        assert.match(res.stdout, /Tarea guardada\./);
        assert.match(res.stdout, /Tarea eliminada\./);
        assert.match(res.stdout, /Chau!/);
        const guardadas = JSON.parse(fs.readFileSync(archivo, 'utf8'));
        const estudiar = guardadas.find((t) => t.id === 1);
        assert.equal(guardadas.length, 2);
        assert.equal(guardadas.find((t) => t.id === 2)?.eliminada, true);
        assert.equal(estudiar?.titulo, 'Estudiar');
        assert.equal(estudiar?.dificultad, 'Difícil');
        assert.equal(estudiar?.vencimiento, null);
        assert.equal(estudiar?.descripcion, '');
    }
    finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
});
let fallos = 0;
for (const { nombre, fn } of pruebas) {
    try {
        fn();
        console.log(`✔ ${nombre}`);
    }
    catch (error) {
        fallos++;
        const mensaje = error instanceof Error ? error.message : String(error);
        console.log(`✘ ${nombre}\n    ${mensaje.split('\n')[0]}`);
    }
}
console.log(fallos === 0
    ? `\nTodas las pruebas pasaron (${pruebas.length}).`
    : `\n${fallos} de ${pruebas.length} pruebas fallaron.`);
process.exitCode = fallos === 0 ? 0 : 1;
