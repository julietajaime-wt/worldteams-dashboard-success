# WorldTeams · Success Bonuses Dashboard

Dashboard de seguimiento de targets y variables del equipo de Customer Success.

## Stack
- React 18 + Vite
- Recharts
- Google Fonts (Space Grotesk + Manrope)

## Desarrollo local

```bash
npm install
npm run dev
```

## Deploy en Vercel

### Opción A — Vercel CLI
```bash
npm install -g vercel
vercel --prod
```

### Opción B — GitHub + Vercel (recomendado)

1. Subir este repo a GitHub
2. Ir a [vercel.com](https://vercel.com) → **Add New Project**
3. Importar el repo
4. Vercel detecta Vite automáticamente — no hace falta configurar nada
5. Click **Deploy**

El dashboard queda disponible en `https://[nombre-proyecto].vercel.app`

## Actualización mensual

Cada mes, editar en `src/App.jsx`:
- Agregar el mes nuevo en el array `MONTHS`
- Completar los datos de Reality en `carteraRevenue`, `carteraCierres`, `tollRevenue`, `hb2025Revenue`
- Hacer push a GitHub → Vercel redeploya automáticamente
