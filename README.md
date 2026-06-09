# Minterest

Minterest is a small Vite + React prototype that experiments with making a Pinterest-style feed more diverse. It silently samples two batches of pins, uses the first batch to choose seed pins, then surfaces pins from the second batch that are most dissimilar to those seeds.

The app can run against the Pinterest API with an access token, or in demo mode with bundled mock data.

## Features

- Builds a 20-pin diverse feed from two hidden 100-pin samples.
- Selects seed pins from positions 20, 40, 60, 80, and 100 to avoid only using the very top-ranked items.
- Uses cosine similarity over lightweight text vectors to find pins from different content neighbourhoods.
- Includes demo data so the algorithm can be tried without Pinterest credentials.
- Supports an optional local proxy for Pinterest API CORS issues.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, then either paste a Pinterest access token or click **Try demo**.

## Scripts

```bash
npm run dev      # start the Vite dev server
npm run build    # create a production build
npm run preview  # preview the production build locally
npm run proxy    # start the optional Pinterest API proxy
```

## Pinterest Access Token

To use live Pinterest data:

1. Create an app at [developers.pinterest.com](https://developers.pinterest.com/).
2. Generate an access token with `boards:read` and `pins:read` scopes.
3. Paste the token into the app and click **Build feed**.

Tokens are only entered in the browser UI. Do not commit real tokens to the repository.

## Optional CORS Proxy

If browser requests to the Pinterest API are blocked by CORS, run the local proxy in a separate terminal.

```bash
npm install express http-proxy-middleware
npm run proxy
```

Create a `.env` file:

```bash
VITE_API_BASE=http://localhost:3001
```

Restart `npm run dev` after changing environment variables.

## How The Algorithm Works

1. Fetch batch A silently.
2. Pick seeds at evenly spaced positions, normally 20, 40, 60, 80, and 100.
3. Fetch batch B silently.
4. Score each batch B pin against each seed using cosine similarity.
5. For each seed, choose the least similar pins.
6. Deduplicate the results and display up to 20 pins.

This is intended to pull the final feed away from a single overrepresented topic while still using content that appeared in the sampled recommendation set.

## Project Structure

```text
src/
  App.jsx                 # main UI and feed generation flow
  components/PinGrid.jsx  # pin card grid
  lib/algorithm.js        # seed selection and diversity algorithm
  lib/pinterest.js        # Pinterest API and mock data fetching
  lib/vectorise.js        # lightweight text vector generation
  lib/mockData.js         # demo pins
server/
  proxy.js                # optional Pinterest API CORS proxy
```

## Notes

The current vectorisation is intentionally lightweight for a browser prototype. For better semantic matching, replace `src/lib/vectorise.js` with a real embedding provider and update `cosineSim` in `src/lib/algorithm.js` if the vector format changes.
