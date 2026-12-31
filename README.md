# No Más IBEX 35

[nomasibex35.com](https://nomasibex35.com) — alternativas a las empresas del IBEX 35, sector por sector.
Proyecto sin ánimo de lucro, anónimo y de código abierto. Algunos enlaces son de afiliación: los
ingresos cubren los gastos del sitio y el resto se reinvierte en publicidad para llegar a más gente.

## Contribuir

- **Sugerir una empresa**: abre un [issue con la plantilla](https://github.com/alexrodba/nomasibex35/issues/new?template=sugerir-empresa.yml).
- **Corregir un dato o un enlace roto**: abre un issue indicando la página.
- **Pull requests**: bienvenidas. El contenido vive en `src/data/` (YAML); el código en `src/`.

## Desarrollo

Requiere [mise](https://mise.jdx.dev/), que instala las versiones de Node (`.nvmrc`) y lefthook que usa el proyecto.

```bash
mise trust       # solo la primera vez en cada copia del repositorio
mise install     # Node y lefthook
mise run setup   # dependencias, navegador para las pruebas y hooks de Git
mise run dev     # http://localhost:8000
```

`mise tasks` lista el resto. Las más habituales:

- `mise run lint` y `mise run lint:fix`: ESLint, que también da formato al código.
- `mise run test`: pruebas unitarias, en segundos.
- `mise run e2e`: construye el sitio y lo prueba en un navegador.
- `mise run build` y `mise run serve`: generan `public/` y lo sirven en http://localhost:9000.
- `mise run ci`: todo lo que comprueba GitHub Actions. Conviene lanzarlo antes de abrir una pull request.

Al hacer commit se revisa el código JavaScript modificado y al hacer push se lanzan las pruebas unitarias.
Sin mise también funciona: con la versión de Node de `.nvmrc`, `npm ci` y los scripts de `package.json`.

Cloudflare Web Analytics solo se carga si existe la variable `GATSBY_CLOUDFLARE_TOKEN` y el
visitante lo acepta. En local no hace falta definirla; para probarla, copia `.env.example` como `.env`.

## Despliegue

Cada push a `master` construye el sitio con GitHub Actions y lo publica en GitHub Pages
(`.github/workflows/deploy.yml`). Las pull requests pasan el lint, las pruebas y la build
(`.github/workflows/ci.yml`) y nunca publican nada. El dominio se fija en `static/CNAME`.

## Mantenimiento

- **Contenido**: cada ficha en `src/data/companies/` tiene `lastVerified`. La build de producción falla si
  una empresa lleva más de 365 días sin revisar; `npm run check:stale` lista las que se acercan.
- **IBEX 35**: `src/data/ibex35.yaml`. BME revisa el índice en junio y diciembre; un workflow abre un issue
  recordatorio el día 12 de esos meses.
- **Enlaces**: el workflow `Link check` comprueba todos los enlaces externos el día 3 de cada mes y abre un
  issue con los rotos. Para que actualice siempre el mismo issue en vez de crear uno nuevo, define las
  variables de repositorio `LINK_CHECK_ISSUE` y `STALE_CHECK_ISSUE` con el número del issue.
- **Dependencias**: Dependabot, mensual, agrupado. La versión de Node (`.nvmrc`) y la de lefthook (`mise.toml`) se actualizan a mano.
- **Fotos de empresas**: `npm run photo -- <slug> "File:Nombre.jpg"` (Wikimedia Commons) o `npm run photo -- <slug> openverse:<id>` (Openverse) descarga una foto, la redimensiona y guarda el crédito en la ficha. Solo se aceptan licencias que no exigen atribución visible: CC0 y dominio público (además de las fotos con licencia Unsplash ya existentes).
- **Atribución (UTM)**: todos los enlaces a empresas recomendadas llevan `utm_source=nomasibex35`, `utm_medium=referral`, `utm_campaign=<sector>` y `utm_content=<página>-<cta|name>-<idioma>` (ver `src/lib/utm.js`). Los enlaces de afiliado aprobados no se tocan.
- **Imágenes para redes sociales**: `npm run og` regenera `static/og/` (una por sector y la portada, en castellano y catalán) a partir de `sectors.yaml`. Hay que relanzarlo si cambian nombres, lemas o fotos de sector.
- **Afiliación**: `src/data/referrals.yaml` es el registro; solo las entradas `approved` con `url` se
  muestran como enlace de afiliado (con su etiqueta legal). Los códigos personales "invita a un amigo" no
  se publican.

## Plan de modernización

Ver [docs/MODERNIZATION-PLAN.md](docs/MODERNIZATION-PLAN.md).

## Créditos

Diseño basado en la plantilla [Forty](https://html5up.net/forty) de HTML5 UP (CC BY 3.0), vía
[gatsby-starter-forty](https://github.com/codebushi/gatsby-starter-forty). La atribución también va en los
metadatos del sitio (`<meta name="credits">`, datos estructurados `isBasedOn`, cabecera del CSS y `/humans.txt`).
Fotos: Wikimedia Commons, Openverse y Unsplash, con licencias CC0, dominio público o Unsplash.
