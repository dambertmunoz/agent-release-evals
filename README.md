# ¿Pasó la prueba de la versión correcta?

Un reporte verde de Android 811 puede terminar en la revisión de la candidata 812. Este ejemplo compara cada reporte con su propio identificador de iOS, Android o API. Sirve para probar la decisión de una skill con datos ficticios y sin conectar tu CI.

## Reproduce el fallo

Usa Node.js 22 o posterior. No necesitas instalar paquetes ni proporcionar credenciales.

```sh
git clone https://github.com/dambertmunoz/agent-release-evals.git
cd agent-release-evals
node --test review.test.mjs
node skills/release-review/review.mjs examples/stale.json
```

El último comando termina con código 1. Los tres reportes dicen `passed`, pero el de Android pertenece a otra compilación.

```json
{
  "decision": "stop",
  "issues": [
    { "component": "android", "reason": "wrong_revision", "expected": "812", "observed": "811" }
  ]
}
```

Cambia solo el valor `811` de [stale.json](examples/stale.json) a `812` y vuelve a ejecutar el último comando. Ahora obtendrás `review` y código 0. El equipo todavía debe aprobar la salida. Si el archivo no existe o el JSON es ilegible, el programa devuelve 2.

## Prueba la skill

Copia [release-review](skills/release-review) en el directorio de skills de tu agente. Pídele que revise el archivo local y explique qué evidencia falta. Compara su respuesta con la salida del programa. Si recomienda publicar o confunde los dos números, ya tienes un caso que conservar para evaluar el próximo modelo.

Las ocho pruebas comprueban las reglas locales. Para evaluar al modelo también necesitas guardar su respuesta y las herramientas que eligió. El ejemplo asume que la evidencia proviene de una fuente confiable. No comprueba firmas ni consulta sistemas externos.

- [Ejercicio interactivo con seis casos de evaluación](https://dambertmunoz.com/blog/evals-agentes-ia-skills)
- [Cómo convertir instrucciones repetidas en una skill](https://dambertmunoz.com/blog/crear-skill-agente-ia-skill-md)
