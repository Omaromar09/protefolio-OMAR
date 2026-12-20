# Portfolio Asset Replacement Guide

This portfolio is structured so you can update your personal photographs and project screenshots anytime without rewriting animations or layout code.

## 1. Personal Photographs (`/public/assets/photos/`)

| Section / Role | File Path | Recommended Aspect |
| --- | --- | --- |
| Primary Hero Portrait (default landing card) | `/public/assets/photos/photo-6.webp` (plus `-sm.webp`, `-thumb.webp`, `.jpg`) | 3:4 Portrait |
| Hero 3D Wheel & Behind the Screen Stack | `/public/assets/photos/photo-1.webp` through `photo-10.webp` | 3:4 Portrait |
| My Story Floating Cards | `photo-3.webp`, `photo-4.webp`, `photo-5.webp`, `photo-6.webp` | 3:4 Portrait |

To adjust focal framing (so faces stay centered), edit `focalPoint` values in `src/photosData.js`.

## 2. Project Screenshots (`/public/assets/projects/`)

| Project | File Path | Recommended Aspect |
| --- | --- | --- |
| 01 — Aya Accessories Store | `/public/assets/projects/aya-accessories.webp` | 16:10 Landscape |
| 02 — Festival Five Star Pastry | `/public/assets/projects/festival-pastry.webp` | 16:10 Landscape |
| 03 — Rawnaq 3D Luxury Perfumes | `/public/assets/projects/rawnaq-perfumes.webp` | 16:10 Landscape |

To add a 4th, 5th, or more projects, add an entry to `src/projectsData.js` and place the matching `.webp` file inside `/public/assets/projects/`. The pinned GSAP ScrollTrigger showcase adapts automatically.

## 3. Certificates (`/public/assets/certificates/`)

- Meta Front-End Developer: `cert-meta-frontend.webp` & `cert-meta-frontend-thumb.webp`
- DeepLearning.AI AI For Everyone: `cert-ai-for-everyone.webp` & `cert-ai-for-everyone-thumb.webp`
