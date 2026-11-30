<div align="center">

<img src="public/pwa-192x192.png" alt="Icono de TRACKIT" width="96" height="96" />

# TRACKIT

**Todas tus suscripciones y pagos recurrentes, en un solo sitio.**

Una aplicación web progresiva (PWA) para saber cuánto gastas, cuándo se cobra cada servicio, cuánto ingresas y cuál es tu beneficio. Con perfiles, cuenta en la nube y avisos de cobro.

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalable-047857)
![Licencia](https://img.shields.io/badge/licencia-MIT-lightgrey)

<img src="docs/screenshots/desktop-resumen.png" alt="Resumen de TRACKIT en escritorio" width="860" />

</div>

---

## ¿De qué trata?

Netflix, Spotify, el gimnasio, el almacenamiento en la nube, el software… Los pagos recurrentes se acumulan sin que nos demos cuenta. **TRACKIT** reúne todos esos servicios en una sola aplicación y responde a las preguntas que importan:

- ¿Cuánto gasto al mes y al año en suscripciones?
- ¿Cuándo es el próximo cobro y cuánto será?
- ¿Qué servicios son los más caros y en qué categorías se va el dinero?
- ¿Cuál será mi gasto previsto en los próximos meses?
- ¿Cuánto me queda cada mes (o cada año) después de pagarlo todo?

Funciona sin cuenta ni servidor: los datos se guardan en el propio dispositivo y la app se instala en el móvil y se usa sin conexión. Si quieres, creas una cuenta y tus datos viajan contigo entre dispositivos.

## Capturas

<div align="center">
<img src="docs/screenshots/mobile-resumen.png" alt="Resumen en móvil" width="190" />
<img src="docs/screenshots/mobile-suscripciones.png" alt="Lista de suscripciones" width="190" />
<img src="docs/screenshots/mobile-ingresos.png" alt="Ingresos" width="190" />
<img src="docs/screenshots/mobile-calendario.png" alt="Calendario de pagos" width="190" />
<img src="docs/screenshots/mobile-estadisticas.png" alt="Estadísticas" width="190" />
<img src="docs/screenshots/mobile-resumen-oscuro.png" alt="Modo oscuro" width="190" />
</div>

> Las capturas usan datos de ejemplo introducidos a mano para la documentación: la app arranca vacía y no incluye datos de demostración.

## Funcionalidades

| Sección | Qué permite |
| --- | --- |
| **Resumen** | Gasto mensual y anual, suscripciones activas, próximo pago, total de los próximos 30 días, **balance de ingresos − gastos (mensual o anual, a elección)**, gráficos por mes y por categoría, y las suscripciones que más pesan. |
| **Suscripciones** | Alta, edición y borrado (con confirmación); pausar, reactivar o marcar como cancelada; búsqueda, filtros por categoría y estado, y orden por precio o próximo cobro. Admite **ciclos personalizados** («cada 3 meses», «cada 10 semanas») y un **número limitado de pagos** (cuotas que terminan). Los filtros viven en la URL. |
| **Ingresos** | Nómina y otros ingresos recurrentes con el mismo motor de ciclos. Alimentan el balance y las estadísticas. |
| **Próximos pagos** | Lista cronológica a 90 días con días restantes, y calendario mensual con indicadores en los días con cobro. |
| **Estadísticas** | Evolución mensual prevista, ingresos frente a gastos por mes, comparación entre dos meses, distribución por categoría, coste mensual equivalente por servicio y registro de suscripciones. |
| **Configuración** | Tema **Sistema** (por defecto, sigue el modo claro/oscuro del dispositivo), claro u oscuro, **idioma (español por defecto, o inglés)**, moneda, **perfiles**, **categorías propias**, **avisos de cobro**, **cuenta y sincronización** y eliminar datos. |

### Perfiles

Separan los gastos por contexto (por ejemplo, *Casa* y *Pueblo*). El selector de la cabecera cambia de perfil o muestra *Todos los perfiles* juntos; el balance y las gráficas se calculan sobre lo que estés viendo.

### Categorías propias

Además de las integradas (streaming, música, software…), puedes crear categorías con nombre y color. Al borrar una, sus suscripciones pasan a *Otros*.

Frecuencias soportadas: semanal, mensual, trimestral, semestral y anual. Categorías: streaming, música, software, gaming, productividad, almacenamiento, fitness y otros.

## Lógica de negocio

Los cálculos están centralizados en `src/utils/` y cubiertos por tests (`npm test`; 25 tests), sin lógica financiera dentro de los componentes.

- **Equivalencias:** cada importe se convierte a coste mensual y anual. 30 € trimestrales son 10 €/mes y 120 €/año; 5 € semanales, unos 21,67 €/mes y 260 €/año (52 semanas entre 12 meses).
- **Solo cuentan las activas:** las pausadas y canceladas no suman a gastos ni a cobros futuros.
- **Fechas sin sorpresas:** las fechas son cadenas `AAAA-MM-DD` y se calculan en UTC, así que no hay desfases por zona horaria ni por cambios de hora.
- **Fin de mes y años bisiestos:** una suscripción cobrada el día 31 se cobra el 28 (o 29) en febrero y vuelve al 31 en marzo, porque cada cobro se calcula desde el día original, sin acumular deriva.
- **Cobros futuros:** si la fecha guardada ya pasó, se avanza según el ciclo hasta el siguiente cobro.
- **Ciclos personalizados:** cada N semanas, meses o años. Un ciclo con número de pagos termina solo y deja de contar en los totales cuando se agota.
- **Balance:** ingresos − gastos, ambos convertidos a su equivalente mensual (×12 para el anual) y solo con elementos activos.

## Tecnologías

React · TypeScript (modo estricto) · Vite · Tailwind CSS · React Router · Recharts · Lucide · vite-plugin-pwa (Workbox) · Supabase (opcional) · Vitest

## Arquitectura

```text
src/
├── components/   Piezas reutilizables (UI base, formulario, aviso de actualización)
├── context/      Estado global de la aplicación (suscripciones, ajustes, avisos)
├── data/         Constantes (categorías, frecuencias, colores)
├── hooks/        `useI18n`: idioma activo, traducción y formateadores
├── i18n/         Diccionarios es/en (tipados) y función de traducción
├── layouts/      Estructura general y navegación (lateral en escritorio, inferior en móvil)
├── pages/        Resumen, Suscripciones, Próximos pagos, Estadísticas, Configuración
├── services/     Repositorio local, sincronización con Supabase y avisos
├── types/        Tipos de dominio
└── utils/        Fechas, finanzas y formato (con tests)
```

Los datos viven en un único documento (`perfiles + suscripciones + ingresos + categorías`) detrás de la interfaz `DataRepository`; hoy lo implementa LocalStorage, con migración automática desde versiones anteriores. La nube se sincroniza aparte (`services/cloud.ts`) y la política de conflictos es una función pura y testeada (`decideSync`). El proyecto es 100 % web y comparte código con una futura app móvil mediante Capacitor.

## Idiomas

La interfaz está disponible en **español** (por defecto) e **inglés**, y se cambia desde *Configuración*. La elección se guarda en el dispositivo.

- Los textos viven en `src/i18n/es.ts` y `src/i18n/en.ts`. El inglés está tipado contra el español, así que una clave sin traducir no compila.
- Fechas, meses e importes usan `Intl` según el idioma activo (`1.300,58 €` / `€1,300.58`).
- Los plurales y los parámetros se resuelven en `translate()`, y los tests comprueban que ambos idiomas tengan las mismas claves y parámetros.
- Añadir un idioma: crea `src/i18n/<id>.ts` con todas las claves, regístralo en `src/i18n/index.ts` y aparecerá en el selector.

## Diseño y accesibilidad

- Identidad propia: acento verde esmeralda, tipografía Hanken Grotesk y monogramas por categoría en lugar de iconos de marca.
- Modo claro y oscuro, con la preferencia guardada.
- Primero móvil: barra de navegación inferior de 5 pestañas (los ajustes, en la cabecera), formularios como hoja inferior y márgenes de área segura de iOS (`env(safe-area-inset-*)`). En la app instalada se reserva siempre un margen mínimo bajo la barra para que el indicador de inicio no tape los iconos.
- Accesibilidad: HTML semántico, etiquetas en todos los controles, foco visible, navegación por teclado, mensajes con `aria-live`, respeto de `prefers-reduced-motion` y enlace para saltar al contenido.
- Formularios con validación en línea que lleva el foco al primer error.

## PWA

- Instalable en Android y en iOS (Safari → Compartir → *Añadir a pantalla de inicio*), en modo `standalone`.
- Funciona sin conexión gracias al Service Worker.
- Avisos de próximo cobro con la Notifications API (al abrir la app, ver «Avisos»).
- Actualizaciones controladas: al haber una versión nueva aparece un aviso con el botón *Actualizar*, y los datos del usuario no se tocan. La app comprueba si hay versión nueva al volver a primer plano y cada hora.

## Cuenta y sincronización

Con Supabase configurado, la primera pantalla es de **acceso**: *Iniciar sesión*, *Crear cuenta* o *Recuperar contraseña*. Una vez dentro, la sesión se recuerda y la app abre directamente. Sin Supabase configurado, la app no pide cuenta y guarda todo solo en el dispositivo.

La app **no incluye datos de ejemplo**: una cuenta nueva empieza vacía.

### Configurar Supabase (gratis)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. **SQL Editor →** ejecuta [`supabase/schema.sql`](supabase/schema.sql). Crea la tabla `trackit_data` con seguridad por filas: cada usuario solo accede a lo suyo.
3. **Project Settings → API:** copia la *Project URL* y la clave *anon / publishable*, y ponlas en `.env.local` (parte de [`.env.example`](.env.example)):
   ```bash
   VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-publica
   ```
4. **Authentication → URL Configuration:** pon como *Site URL* la dirección de tu web (por ejemplo la de Netlify) y añade en *Redirect URLs* esa misma dirección y `http://localhost:5173`. Los enlaces de los correos de confirmación y de recuperación de contraseña vuelven a esas direcciones.
5. **Authentication → Sign In / Providers → Email:** con *Confirm email* activado (lo habitual), tras registrarse hay que abrir el enlace del correo. El correo integrado de Supabase tiene un límite bajo de envíos por hora; para probar puedes desactivar la confirmación o configurar un SMTP propio.
6. En **Netlify**, añade las mismas dos variables en *Site configuration → Environment variables* y vuelve a desplegar: se incorporan al compilar y `.env.local` no se sube.

> `.env.local` está en `.gitignore`. Si subes el proyecto a GitHub arrastrando archivos desde el navegador, **no incluyas `.env.local`**. La clave publicable no es secreta por diseño, pero no tiene por qué estar en el repositorio. Nunca uses la clave *service_role*.

### Cómo se sincroniza

- Cada cambio se sube a los pocos segundos y, al volver a la app, se comprueba si hay algo más reciente (gana la última escritura del documento completo).
- Al iniciar sesión en un dispositivo nuevo se descargan tus datos antes de mostrar nada.
- **Cambio de cuenta seguro:** los datos guardados en un dispositivo pertenecen a una cuenta. Al cerrar sesión se retiran del dispositivo (siguen en la nube) y, si entra otra cuenta, nunca ve ni sube los datos de la anterior.
- **Primer enlace:** si en un dispositivo ya había datos sin cuenta y la cuenta ya tenía datos en la nube, se **fusionan** (unión por identificador) en vez de sobrescribir.
- El tema, el idioma y el perfil activo son propios de cada dispositivo.

## Avisos de próximo cobro

Actívalos en *Configuración*, con 0, 1, 2, 3 o 7 días de antelación. Se muestran **al abrir la app** o volver a ella (y cada 30 minutos mientras está abierta), una sola vez por cobro, e incluyen los cobros de todos los perfiles. En iPhone requieren la app instalada (iOS 16.4 o superior).

Recibirlos con la app cerrada exige notificaciones *push* desde un servidor (claves VAPID y una función programada), que esta versión no incluye: ver la hoja de ruta.

## Empezar

Requisitos: Node.js 20.19 o superior (o 22.12 o superior).

```bash
git clone https://github.com/TU_USUARIO/trackit.git
cd trackit
npm install
npm run dev
```

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `http://localhost:5173` |
| `npm test` | Tests de fechas y finanzas, ciclos personalizados, balance, sincronización, avisos, migración y traducciones |
| `npm run build` | Comprobación de tipos y build de producción (incluye el Service Worker) |
| `npm run preview` | Sirve el build; la PWA y el modo sin conexión solo funcionan aquí, no en `dev` |

Para regenerar los iconos desde `assets/icon.svg`: `node scripts/generate-icons.mjs`.

## Despliegue en Netlify

El repositorio incluye `netlify.toml` y `public/_redirects`:

1. En Netlify: *Add new site → Import from Git* y elige este repositorio.
2. Netlify toma la configuración del archivo: `npm run build` y carpeta `dist`.
3. Las redirecciones permiten que React Router funcione al recargar cualquier ruta, y las cabeceras evitan cachear el Service Worker y el manifest.

Para publicar una versión nueva, sube `version` en `package.json` y despliega.

## Hoja de ruta

- [ ] Empaquetado como app nativa con Capacitor
- [ ] Notificaciones *push* con la app cerrada (Web Push + función programada en Supabase)
- [ ] Ingresos puntuales (no recurrentes)
- [ ] Resolver conflictos de sincronización por elemento en vez de por documento
- [ ] Inicio de sesión con Google / Apple
- [ ] Exportar e importar datos (CSV / JSON)
- [ ] Más idiomas (francés, alemán…)
- [ ] Conversión entre monedas
- [ ] Histórico real de gasto a partir de los cobros pasados

## Licencia

Distribuido bajo licencia MIT. Consulta el archivo [LICENSE](LICENSE).
