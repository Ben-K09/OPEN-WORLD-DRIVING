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
- Drivable player vehicles with acceleration, steering, braking and wheel rotation
- Ambient AI traffic moving along the road grid
- Basic collision checks against buildings and other vehicles
- Third-person character with animated arms and legs while walking
- Enter/exit vehicle interaction
- HUD speedometer, district label, interaction prompts and minimap
- PBR-style materials, planar plaza reflection, bloom, atmospheric fog, light shafts and colour grading

## Notes
This is an evolving prototype. Vehicle physics and collision are intentionally lightweight, and the character uses procedural placeholder animation rather than a motion-captured animation rig. More systems can be layered in without changing the GitHub Pages deployment.
