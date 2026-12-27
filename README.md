# OPEN WORLD — Drive & Explore

A browser-based 3D open-world driving prototype built with Three.js.

## Play locally
Run the project through a local web server (for example, VS Code Live Server). The page imports Three.js modules from jsDelivr, so an internet connection is required.

## Publish with GitHub Pages
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then Save.
4. Wait for GitHub Pages to publish the site.

## Controls
- **WASD** — walk / drive
- **Shift** — sprint on foot
- **E** — enter or exit a nearby car
- **Space** — handbrake
- **Mouse** — look around (click the game to capture the mouse)

## Current features
- Procedurally generated city blocks, roads, trees, streetlights and window details
- Instanced city geometry to reduce draw calls
- Five original fictional vehicle designs: Raven R coupe, Metro S sedan, Atlas X SUV, Zip compact and Veloce GT
- Metallic clear-coat paint with a generated studio environment map for stronger reflections
- More vehicle details: sloped glass, side windows, doors, mirrors, grille, bumpers, alloy wheels, cabin seats, spoilers and roof rails
- Drivable player vehicles with acceleration, steering, braking and wheel rotation
- Ambient AI traffic moving along the road grid
- Basic collision checks against buildings and other vehicles
- Third-person character with a visible face, hair and animated arms and legs
- 42 pedestrians with varied skin tones, hairstyles, faces, clothing and accessories
- Distinct pedestrian routines: commuters, strollers, curious walkers, joggers, daydreamers, social walkers and workers
- Pedestrians pause, change direction, avoid traffic and other pedestrians, and react when the player or a moving car approaches
- Enter/exit vehicle interaction
- HUD speedometer, district label, interaction prompts and minimap
- PBR-style materials, planar plaza reflection, bloom, atmospheric fog, light shafts and colour grading

## Notes
This is an evolving prototype. Vehicle physics and collision are intentionally lightweight. Vehicle designs are original fictional shapes rather than exact copies of real manufacturers. Pedestrian personalities are ambient behaviours, not conversational AI. Character animation is procedural rather than motion-captured. More systems can be layered in without changing the GitHub Pages deployment.
