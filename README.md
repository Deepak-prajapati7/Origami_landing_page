# INNER PEACE — Interactive Origami Landing Page

An atmospheric, editorial 3D landing page built with **React**, **TypeScript**, **Three.js**, and **Vite**. Designed around calm visual storytelling, it pairs minimalist serif typography with a real-time WebGL shader stage featuring depth-displaced origami artwork, volumetric light rays, floating bokeh particles, and smooth theme transitions.

## Features

- **Real-Time WebGL Origami Stage (`OrigamiCanvas`)**
  - Custom GLSL vertex & fragment shaders for luminance-based 3D relief displacement and subtle cursor-reactive paper flex/sheen.
  - Additive volumetric diagonal light-ray backdrop shader that responds to pointer movement.
  - Dual-layer atmospheric particle system (320 foreground dust motes with cursor swirl + 180 background mist/bokeh particles).
  - Smooth ~5.2s cinematic entrance reveal and cross-faded transitions between themes.
- **Interactive Camera & Pointer Controls**
  - **Hover / Move Pointer:** Subtle parallax tilt, dynamic paper fold sheen, and dust mote swirl.
  - **Click & Drag:** Tilt the origami stage freely with damped inertia.
  - **Scroll Wheel:** Zoom in/out within bounded camera distances.
  - **Double-Click / Idle:** Smoothly returns to the resting composition.
- **Three Curated Visual Themes**
  - `01` **Obsidian** — Monochrome slate & silver light rays
  - `02` **Emerald** — Deep forest jade & mint highlights
  - `03` **Amber** — Warm bronze & golden atmospheric rays
  - Switchable via the numbered index (`01`–`03`), previous/next arrow controls, macro thumbnail card, CTA button, or `ArrowLeft` / `ArrowRight` keyboard keys.
- **Editorial Typography & Layout**
  - Combines `Cinzel`, `Cormorant Garamond`, and `Plus Jakarta Sans` with delicate SVG hairline arcs and responsive CSS custom properties driven by the active theme.

## Tech Stack

- **Framework:** React 19, TypeScript
- **3D / WebGL:** Three.js (`THREE.ShaderMaterial`, `THREE.Points`, ACES Filmic tone mapping)
- **Icons:** Lucide React
- **Build Tool:** Vite 6

## Project Structure

```text
.
├── package.json                       # Root workspace scripts delegating to origami-app
└── origami-app/
    ├── index.html                     # Entry HTML & Google Fonts (Cinzel, Cormorant Garamond, Plus Jakarta Sans)
    ├── package.json                   # App dependencies & Vite/TypeScript scripts
    ├── public/
    │   └── themes/                    # Theme artwork (obsidian.jpg, emerald.jpg, amber.jpg)
    └── src/
        ├── App.tsx                    # Editorial UI layout, navigation, and theme state
        ├── main.tsx                   # React entry point
        ├── index.css                  # Editorial layout, typography, and theme styling
        ├── components/
        │   ├── OrigamiCanvas.tsx      # Three.js WebGL shader stage, particles & pointer controls
        │   └── OrigamiLoader.tsx      # 3D CSS paper-folding loader component
        ├── themes/
        │   └── origamiThemes.ts       # Theme palettes, lighting uniforms, and model stage configs
        └── origami/                   # Procedural crease-hinge geometry & washi material modules
            ├── creaseRig.ts
            ├── paperMaterial.ts
            └── models/
                ├── silhouetteRig.ts
                ├── craneRig.ts
                ├── lotusRig.ts
                └── butterflyRig.ts
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### Installation & Development

Install dependencies inside `origami-app` and start the development server from the repository root:

```bash
npm --prefix origami-app install
npm run dev
```

Or run directly inside `origami-app/`:

```bash
cd origami-app
npm install
npm run dev
```

### Build & Preview

```bash
npm run build
npm run preview
```

## Controls Reference

| Interaction | Action |
| --- | --- |
| **Mouse Move** | Parallax tilt, fold highlight, and particle swirl |
| **Left-Click + Drag** | Tilt and inspect the 3D relief plane |
| **Mouse Wheel** | Zoom in / out |
| **Double-Click** | Reset camera zoom and tilt |
| **Left / Right Arrow Keys** | Cycle between Obsidian, Emerald, and Amber themes |
