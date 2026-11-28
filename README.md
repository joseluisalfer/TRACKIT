# TRACKIT

Gestor de suscripciones y pagos recurrentes. React + TypeScript + Vite + Tailwind + Recharts + React Router. Datos en LocalStorage (capa `SubscriptionRepository` lista para Supabase). PWA instalable.

## Desarrollo
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # lógica de fechas y finanzas
npm run build      # typecheck + build de producción + Service Worker
npm run preview    # sirve dist/ (aquí funciona la PWA; en dev no)
```

## Iconos
Fuente: `assets/icon.svg`. Para regenerar los PNG: `node scripts/generate-icons.mjs`.

## Desplegar en Netlify
1. Sube el repositorio a GitHub → Netlify → *Add new site → Import from Git*.
2. `netlify.toml` ya define build (`npm run build`), carpeta (`dist`), redirección SPA para React Router y cabeceras (el Service Worker y el manifest **no** se cachean; `/assets/*` sí, de forma inmutable).
3. Requiere HTTPS (Netlify lo da por defecto): sin HTTPS no hay Service Worker ni instalación.

## Instalar en iPhone
Abre la URL en **Safari** → Compartir → **Añadir a pantalla de inicio**. (En iOS solo Safari instala PWA.)

## Publicar una versión nueva
Sube `version` en `package.json` y despliega. Al abrir la app instalada, aparece el aviso «Hay una versión nueva» con el botón *Actualizar*; los datos del usuario no se tocan. La app comprueba al volver a primer plano y cada hora.
