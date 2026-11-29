# FitFusion AI

FitFusion AI is a responsive React and Vite fashion discovery application with browser-based camera try-on, uploaded-photo try-on, colour sampling, size guidance and rule-based outfit recommendations.

## Features

- Live camera and uploaded photo 2D garment overlays
- MediaPipe Pose Landmarker detection
- Camera selection and landmark visualization
- JPG, PNG and WebP photo validation
- Manual colour sampling and adjustable colour palettes
- Sample size charts with measurement matching
- Occasion-based outfit filtering and ranking
- Product catalogue search and filters
- Favourites and preferences stored locally

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Camera access requires HTTPS or `localhost`.

## Production build

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to Vercel or Netlify. The browser camera API will only work on HTTPS in production.

## Pose model

The application loads MediaPipe Pose Landmarker from Google-hosted model storage and loads the WebAssembly runtime from jsDelivr. It processes frames locally in the browser. A network connection is required the first time the model is loaded. MediaPipe Pose Landmarker is Apache 2.0 licensed.

## Add products

Edit `src/data/products.js`. Each product uses a unique ID and includes a name, category, image URL, overlay category, colours, sizes, occasions, brand and price.

Overlay images are generated locally as SVG garment silhouettes. Replace `garmentImage()` in `src/App.jsx` with licensed transparent PNG assets if you have them. Add assets under `public/clothes/`.

The Unsplash catalog photographs in this demonstration are remote third-party image assets. Replace them with your own licensed or properly permitted assets before commercial use.

## Size charts

Edit `src/data/products.js`. Add brand and category chart objects under `sizeCharts`. The built-in charts are clearly marked demonstration data, not verified real-brand charts.

## Privacy

Camera frames and uploaded photos stay in the browser and are not sent to a server by this application. Favourites and preferences are the only values stored in local storage. No photograph or body measurement is permanently stored.

## Known limitations

- This is a 2D overlay, not photorealistic 3D try-on.
- Garment deformation, back views and fabric movement are not simulated.
- Lighting, camera quality and skin colour sampling can affect estimates.
- Size recommendations are not guaranteed.
- The current outfit engine uses transparent JavaScript ranking rules, not a trained AI model.
