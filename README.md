# FitFusion AI

FitFusion AI is a frontend-only React fashion app. It keeps uploaded photos and camera frames in the browser and uses MediaPipe Pose Landmarker with Canvas to position local 2D garment overlays. This is a visual preview, not photorealistic AI image generation.

## Features

- Live webcam preview with pose tracking and selectable local garment overlays
- Photo Studio with upload, preview, replace, remove, landmark display, and PNG download
- Twenty local catalogue photographs and matching transparent PNG overlay templates
- Camera selection and landmark visualization
- Colour sampling, size guidance, outfit recommendations, product search, filters, and favourites

## Run the website

Requirements: Node.js 18 or newer.

```powershell
npm install
npm run dev
```

Open the URL printed by Webpack Dev Server; it selects an available local port automatically. To request a specific port in PowerShell, set `PORT` before starting the server, for example `$env:PORT=5174; npm run dev`. Create a production build with:

```powershell
npm run build
```

The dev server is only for serving the frontend during development. There is no application backend, Python server, database, API key, or hosted image-generation service.

## Privacy and processing

Uploaded photos are held temporarily in browser memory using object URLs. They are not written to local storage and are not sent to a server. Webcam frames, pose detection, overlay composition, and PNG downloads are handled in the browser. Local storage is used only for non-sensitive preferences and favourites.

MediaPipe's WASM runtime and pose model are downloaded as static files from their public hosting locations when needed; user photos are not sent with those requests. Camera access requires a secure browser context (localhost is supported) and permission from the user.

## Product and overlay assets

Catalogue photographs are bundled locally from Unsplash source images. `src/assets/overlays/` contains transparent, stylized 2D garment templates. These templates are simplified shapes and do not reproduce the exact construction, texture, or fit of the product photographs. All assets are included locally in the frontend build.

## Limitations

- The 2D overlay follows detected pose landmarks, but it does not deform around the body or model fabric physics.
- Results depend on pose visibility, camera framing, lighting, and the garment template.
- This is not a photorealistic virtual try-on or a substitute for sizing advice.
- Size charts and recommendations are illustrative.
