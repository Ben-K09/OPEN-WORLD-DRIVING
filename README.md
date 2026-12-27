# OPEN WORLD — Drive & Explore

A browser-based 3D open-world driving prototype built with Three.js.

## Technology
- **TypeScript** for the game runtime
- **Three.js** for 3D rendering
- **Vite** for development and production builds
- CSS for the HUD and interface

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local URL printed by Vite.

To create a production build, run `npm run build`. The output is written to `dist/`.

## Publish with GitHub Pages
The repository now includes a GitHub Actions workflow at `.github/workflows/deploy.yml` that builds the TypeScript project and deploys the `dist/` folder.
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Open the **Actions** tab and check the **Build and deploy game** workflow.

## Controls
- **WASD** — walk / drive
- **Shift** — sprint on foot
- **E** — enter or exit a nearby car
- **Space** — jump on foot / handbrake while driving
- **N** — start the next city activity
- **T** — cycle day / night / rain
- **Mouse** — look around (click the game to capture the mouse)

## Current features
- Procedurally generated city blocks, roads, trees, streetlights and window details
- Distinct landmarks: a fuel stop, landscaped pocket park and industrial yard
- Mission system with delivery routes, city checkpoint runs and a parking challenge
- Checkpoint markers, mission progress, completion notifications and in-game cash rewards
- Cycle between daylight, night lighting and rainy weather; rain particles and wet-look road materials
- Animated traffic signal lights at selected intersections
- Instanced city geometry to reduce draw calls
- Five original fictional vehicle designs: Raven R coupe, Metro S sedan, Atlas X SUV, Zip compact and Veloce GT
- Metallic clear-coat paint with a generated studio environment map for stronger reflections
- More vehicle details: sloped glass, side windows, doors, mirrors, grille, bumpers, alloy wheels, cabin seats, spoilers and roof rails
- Drivable player vehicles with acceleration, steering, braking, handbrake and wheel rotation
- Lightweight suspension movement and vehicle collision response
- Ambient AI traffic moving along the road grid
- Basic collision checks against buildings and other vehicles
- Redesigned third-person player with more natural torso, shoulders, pelvis, neck, head, upper/lower limbs, hands and shoes
- Procedural asphalt texture with grain, branching cracks and weathered surface detail
- Textured concrete pavement slabs with visible seams around city blocks
- Third-person character with a visible face, hair and animated arms and legs
- 42 pedestrians with varied skin tones, hairstyles, faces, clothing and accessories
- Distinct pedestrian routines: commuters, strollers, curious walkers, joggers, daydreamers, social walkers and workers
- Pedestrians pause, change direction, avoid traffic and other pedestrians, and react when the player or a moving car approaches
- Enter/exit vehicle interaction
- HUD speedometer, district label, interaction prompts and minimap
- PBR-style materials, planar plaza reflection, bloom, atmospheric fog, light shafts and colour grading

## Notes
This is an evolving prototype. Vehicle physics, traffic signals and collision are intentionally lightweight. Weather and time-of-day are manually cycled rather than running on a real-time clock. Vehicle designs are original fictional shapes rather than exact copies of real manufacturers. Pedestrian personalities are ambient behaviours, not conversational AI. Character animation is procedural rather than motion-captured. More systems can be layered in without changing the GitHub Pages deployment.
