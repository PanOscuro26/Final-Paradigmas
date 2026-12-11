# Ejercicio Único: fundamentación de decisiones (TypeScript)

## Cómo se ejecuta

```
npm install            # instala TypeScript y los tipos de Node
npm run build          # compila src/ a dist/ en modo estricto
npm start              # ejecuta la lista de tareas (dist/cli.js)
npm test               # compila y corre las 28 pruebas
```

Sin `npm install` también funciona el programa compilado, porque `dist/` ya viene generado: `node dist/cli.js`.

## Uso de TypeScript

El proyecto está escrito en TypeScript con el modo `strict` activado (`tsconfig.json`). Cada tipo se usa para algo concreto:

- **Uniones literales derivadas de arreglos `as const`.** `Estado`, `Dificultad` y `Prioridad` se derivan de las listas de valores (`ESTADOS`, `DIFICULTADES`, `PRIORIDADES`). Así no hay dos listas que puedan desincronizarse, y un estado mal escrito es un error de compilación.
- **Unión discriminada `Resultado<T>`.** Las validaciones devuelven `{ ok: true, valor } | { ok: false, error }`. El compilador obliga a comprobar `ok` antes de leer `valor`.
- **Genéricos.** `CampoEdicion<T>`, `CampoOpcion<T extends string>`, `despachar<A, R>`, `pedirValido<T>`, `distribucion<V>` y `Distribucion<V>` funcionan con cualquier tipo sin repetir código.
- **Interfaces.** `CampoParseable<T>` define el contrato que cumplen todos los campos editables. `Contexto` define el estado que recorren los menús. `Estadisticas`, `Exito<T>` y `Fallo` describen la forma de los datos.
- **Clases abstractas con `abstract`.** `Formateador` y `CampoEdicion<T>` no se pueden instanciar, y una subclase que no implementa el método abstracto no compila. Esto lo verifican las pruebas con `@ts-expect-error`: si el compilador dejara de rechazar esos usos, la prueba fallaría.
- **Sobreescritura explícita con `override`.** `noImplicitOverride` obliga a marcar cada método que sobreescribe otro.
- **Sobrecarga de métodos.** `Formateador.formatearLista` tiene dos firmas (con y sin `mensajeVacio`), que es sobrecarga real. Antes, con JavaScript, no era posible.
- **Campos privados con `#` y de solo lectura con `readonly`.** `Tarea` y `RepositorioTareas` ocultan sus atributos. Las etiquetas son `readonly string[]`, así que intentar modificarlas no compila.
- **Tipos solo de compilación.** Se usa `import type` para las dependencias que no existen en tiempo de ejecución, y `asserts condicion` en `exigir`, para que el compilador entienda que tras la comprobación la condición se cumple.
- **Sin `enum`.** Se usan uniones de literales en lugar de `enum`: son más simples, no generan código adicional y no se comportan de forma distinta según la compilación.
- **Sin parámetros con modificador (`private x` en el constructor).** Se declaran los campos de forma explícita, para que el código sea más claro en la exposición.

## Paradigmas

| Paradigma | Dónde | Qué se aplica |
|---|---|---|
| Estructurado | `cli.ts`, `vista.ts`, `validaciones.ts` | Módulos con una responsabilidad. JSDoc en todas las funciones y clases. Presentación separada de la lógica de negocio. Validación de todas las entradas. |
| Orientado a objetos | `tarea.ts`, `repositorio-tareas.ts`, `formateador*.ts`, `campo*.ts` | Entidad `Tarea` inmutable. Repositorio como única clase con acceso a archivos. Clases abstractas y herencia, polimorfismo, método plantilla, sobreescritura y sobrecarga. Un archivo por clase. |
| Funcional | `utilidades.ts`, `consultas.ts`, `vista.ts`, `validaciones.ts` | Funciones puras de orden superior. `pipe` y `compose` tipados. Sin bucles: `map`, `filter`, `reduce` y `sort`. Inmutabilidad con `Readonly` y `Object.freeze`. |
| Lógico | `predicados.ts` | Un predicado por idea. `todas()` evalúa en orden y corta al primer fallo, por eso `noEliminada` va primero. |

## Orientación a objetos en detalle

- **Clases abstractas.** `Formateador` define `formatear()` como abstracto y `formatearLista()` como método plantilla. `CampoEdicion<T>` define `validar()` como abstracto y `parsear()` como plantilla: el texto vacío no modifica el campo, y cualquier otro se valida con la subclase.
- **Herencia.** Tres subclases de `Formateador` (`FormateadorLinea`, `FormateadorDetalle`, `FormateadorResumen`) y cuatro de `CampoEdicion` (`CampoTitulo`, `CampoDescripcion`, `CampoFecha`, `CampoOpcion`).
- **Polimorfismo.** Todas las subclases de `Formateador` responden a `formatear(tarea)` de forma distinta. Una prueba verifica que las tres salidas son diferentes.
- **Encapsulamiento.** Los atributos de `Tarea` son privados (`#datos`) y se leen con getters. Los cambios devuelven una tarea nueva.
- **Responsabilidad única.** `Tarea` modela la entidad. `RepositorioTareas` solo guarda y carga. Cada formateador y cada campo hacen una sola cosa.

## Decisiones de diseño

- **Inmutabilidad frente a OOP con estado.** La entidad no cambia. `actualizar` y `eliminar` devuelven una tarea nueva, y la lista se reemplaza en cada operación.
- **Efectos secundarios.** Leer el teclado y escribir el archivo son impuros por naturaleza. Esa impureza se concentra en `cli.ts` y `repositorio-tareas.ts`.
- **Eliminación lógica (soft delete).** La tarea queda con `eliminada: true`. Se conserva el historial, se puede recuperar y es compatible con la inmutabilidad.
- **Persistencia segura.** El archivo se escribe en un temporal y luego se renombra. Un JSON dañado produce un error claro y no se sobrescribe.
- **Fechas en hora local.** Una fecha `AAAA-MM-DD` se interpreta a medianoche local. Interpretarla en UTC mostraría un día antes en Argentina.
- **Vencida.** Una tarea está vencida cuando su día de vencimiento ya pasó y no está terminada ni cancelada. El día de vencimiento todavía no cuenta.
- **Prioridad.** La tabla de atributos solo tenía dificultad, pero la consulta de "prioridad alta" necesita un campo propio: `prioridad` (Alta, Media, Baja).
- **Tareas relacionadas.** Son las que comparten al menos una etiqueta.
- **Menús sin `switch`.** Cada opción se asocia a una función en un mapa tipado (`ACCIONES_PRINCIPAL`, `ACCIONES_DETALLE`, `CONSULTAS`), con `despachar`.

## Medición de la proporción de funciones puras

La medición es aproximada: un script cuenta funciones con expresiones regulares sobre `src/` y no un analizador de TypeScript. Encontró 97 funciones (funciones de nivel superior, métodos de clase y getters), de las cuales 21 son impuras: las de entrada y salida de `cli.ts` y las de acceso al archivo de `repositorio-tareas.ts`. Eso da alrededor del 78 % de puras, por encima del 70 % que pide la consigna. Las funciones anónimas y las auxiliares internas no se cuentan.

## Condicionales

Quedan pocas sentencias `if`. La lógica condicional se resuelve con helpers reutilizables (`validarCondicion`, `despachar`), con ternarios y con polimorfismo. Las que quedan están en validaciones de entrada donde un `if` que lanza un error es más claro que una alternativa sin condicional.

## Pruebas

`npm test` compila y ejecuta 28 pruebas sin dependencias externas:

- Validaciones y parsers, incluidas las fechas que no existen (como 2026-02-30).
- Inmutabilidad de la entidad y de sus etiquetas.
- Ordenamiento alfabético con acentos, por vencimiento y por creación.
- Consultas de vencidas, relacionadas y prioridad alta.
- Estadísticas, incluido el caso sin tareas.
- Persistencia con fechas reales.
- Herencia, polimorfismo, sobrecarga y sobreescritura.
- Restricciones de compilación: las clases abstractas y las subclases incompletas se rechazan al compilar.
- Un flujo completo por consola con entrada simulada, que incluye alta, búsqueda, edición, eliminación y opción inválida.

## Limitaciones conocidas

- La medición de funciones puras es aproximada, como se explicó arriba.
- Las pruebas usan entrada simulada. Conviene correr `npm start` una vez escribiendo a mano para revisar la experiencia en la terminal.
- Los menús se repiten con recursión asíncrona. En una sesión muy larga se acumulan promesas, pero el uso normal no se ve afectado.
