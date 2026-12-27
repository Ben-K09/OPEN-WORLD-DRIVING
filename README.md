# OPEN WORLD — Drive & Explore

A browser-based 3D open-world driving prototype built with Three.js.

## Play locally
Because this project uses JavaScript modules, run it through a local web server (not by opening the HTML file directly). For example, use VS Code Live Server.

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

## Graphics in this prototype
- Procedurally generated city blocks and repeated objects rendered with instanced meshes
- Standard/physical PBR materials for buildings, road, vehicle paint, glass and metal
- A planar render-target reflection in the central plaza
- Unreal Bloom for emissive lights
- Atmospheric fog and soft volumetric-style light shafts
- A custom colour-grading pass

This is an initial playable foundation. More advanced character animation, vehicle collision/handling, traffic, missions, audio and expanded world streaming can be added in later versions.
