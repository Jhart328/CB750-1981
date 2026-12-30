# CB750 Garage — 1981 Honda CB750K
An independent, mobile-friendly visual workshop for exploring the 1981 Honda CB750K and finding source-linked repair guidance.

[Open the garage](https://jhart328.github.io/CB750-1981/)

## What is included
- An original, reference-built exterior mesh with independently selectable component groups, orbit, pan, zoom, isolation and exploded views.
- Educational starter-clutch and engine cutaway views.
- Searchable repair checklists, tool lists, original parts diagrams and Honda service-manual links.
- Optional export of the assembled exterior as a GLB for visual inspection in 3D editors.

This is **not factory CAD**, a verified disassembly animation, or a fabrication model. Approximate geometry, bolt positions and component spacing must not be used for repair dimensions, torque, timing, clearances or removal order. Confirm whether the motorcycle is K, C or F trim and consult Honda documentation before servicing.

## Sources
- [Honda 1981 K/C/F service manual supplement](https://www.cb750c.com/publicdocs/CB750_Manual/Honda1979thru83CB750ServiceManualChapter251981Addendum.pdf) — reference specifications.
- [Honda Chapter 8: clutch and starter clutch](https://www.cb750c.com/publicdocs/CB750_Manual/Honda1979thru83CB750ServiceManualChapter08Clutch.pdf#page=12) — mechanical starter-clutch service.
- [Honda Chapter 18: electric starter](https://www.cb750c.com/publicdocs/CB750_Manual/Honda1979thru83CB750ServiceManualChapter18ElectricStarter.pdf) — electrical tests.
- [1981 K starter assembly fiche](https://www.boltonmotorcycles.com/partFinder/fiche/honda/1981/cb750k/starting-motor) — part identification.
- [1981 CB750K example photographs](https://bringatrailer.com/listing/1981-honda-cb750k-6/) — visual reference only; no third-party photographs or mesh files incorporated.

## Development
Static HTML/CSS and Three.js (v0.160.1; MIT license) loaded from jsDelivr. Run `python -m http.server 8000` in the project directory and open http://localhost:8000. The original exterior geometry is in `realistic-bike.js`; the explorer and cutaways are in `index.html`. The repair library is `repairs.html` and step-by-step checklists are `workshop.html`.
