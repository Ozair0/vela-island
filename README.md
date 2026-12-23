# Vela Island — Three homes on Mahé

[Explore the island](https://vela-island.vercel.app/) · Seychelles

[![Vela Island’s balcony overlooking tropical villas and the Indian Ocean](./preview.webp)](https://vela-island.vercel.app/)

A villa finder built around a single view from a balcony. Scroll past the railing to reveal the homes on the hillside. On smaller screens, the villa controls pan across the panorama so you can explore beyond the initial crop.

## From ridge to reef

1. Open a marker to inspect **North Point**, **Coconut Ridge** or **Lagoon House**. Each home is also available under **Island homes**.
2. Swipe through the pool terrace, garden suite and canopy views. The gallery also accepts arrow keys when focused.
3. Save a villa to compare later, then draft an in-person or virtual visit request.

## Behind the view

The opening uses a layered image and SVG silhouette. Scroll position drives the foreground, headline and distant villas at different speeds. When replacing the balcony image, check the outline in `index.html` and the mobile pan limits in `app.js`. The gallery captions live in the `views` array.

The site uses responsive CSS and plain JavaScript. Touch scrolling stays native. The system reduced-motion setting skips camera travel and leaves the villa cards and manual gallery available.

## Run locally

Open `index.html` directly or run `python -m http.server 8000` from the repository root and visit [localhost](http://localhost:8000/). All assets ship with the project.

The fictional villas use AI-generated images. Favorites use browser storage and requests download as drafts. No booking service is connected. Desktop wheel smoothing uses [Lenis](./assets/lenis-license.txt) under MIT. [Inter](./assets/inter.txt) is bundled with its font license.
