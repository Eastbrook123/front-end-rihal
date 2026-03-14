# Rihal - Oman Tourism Planning Platform
https://front-end-rihal.vercel.app/en  LINK

A two-phase frontend platform for discovering Oman and planning intelligent, constraint-aware travel itineraries. Built for Oman Vision 2040 tourism diversification.

## Project Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app redirects to `/en` or `/ar` based on locale detection.

## Architecture Overview

```mermaid
flowchart TB
    subgraph ssr [Part 1 - SSR Marketing]
        Landing[Landing Page]
        Browse[Destination Browsing]
        Detail[Destination Details]
        Save[Save Interest]
    end
    
    subgraph csr [Part 2 - CSR Planner]
        Inputs[User Inputs Form]
        Scoring[Multi-Objective Scoring]
        RegionAlloc[Region Allocation]
        IntraRoute[Intra-Region Routing]
        Map[Map Visualization]
    end
    
    subgraph persistence [Browser Persistence]
        IDB[IndexedDB]
    end
    
    Landing --> Browse --> Detail --> Save
    Save --> IDB
    IDB --> Inputs
    Inputs --> Scoring --> RegionAlloc --> IntraRoute --> Map
```

## Rendering Strategy

| Route | Rendering | Rationale |
|-------|-----------|------------|
| `/[locale]` | SSR | Landing, SEO, fast first paint |
| `/[locale]/destinations` | SSR (data) + Client (filters) | Filter state in URL |
| `/[locale]/destinations/[id]` | SSG | Pre-render all destination pages |
| `/[locale]/planner` | CSR | Entire planner is client-only |

## State Management

- **Zustand** for saved interests (in-memory, synced to IndexedDB)
- **IndexedDB** (via `idb`) for persistence: saved interests, planner inputs, generated plan, cost breakdown
- No backend; all state is client-side or derived from static dataset

## Itinerary Generation Algorithm

### Multi-Objective Scoring Model

For each candidate location `i`:

```
score(i) = w_interest × Jaccard(categories_user, categories_i)
         + w_season  × SeasonFit(month, recommended_months_i)
         - w_crowd   × Normalize(crowd_level_i)
         - w_cost    × Normalize(ticket_cost_omr_i)
         - w_detour  × DetourPenalty(i, current_route)
         + w_diversity × DiversityGain(i, selected_set)
```

### Weight Selection Rationale

| Weight | Value | Rationale |
|--------|-------|------------|
| w_interest | 0.4 | User preference is primary; saved interests drive selection |
| w_season | 0.25 | Oman has strong seasonal patterns (Khareef, turtle nesting, heat) |
| w_crowd | 0.15 | Distribute tourists, avoid overcrowding |
| w_cost | 0.1 | Budget awareness without dominating |
| w_detour | 0.05 | Route efficiency; 2-opt handles most optimization |
| w_diversity | 0.05 | Encourage category variety |

All components are normalized to [0, 1] before weighting. The model is deterministic: identical inputs always produce identical outputs.

### Normalization Strategy

- **Crowd level** (1–5): `(x - 1) / 4` → [0, 1]
- **Ticket cost**: min-max across dataset
- **Detour**: `min(1, detourKm / 100)`
- **Season fit**: 1 if month in recommended, else 0
- **Jaccard**: `|intersection| / |union|` for category overlap

### Hierarchical Planning

**Phase A: Region Allocation**

- Allocate days across regions by season fit and diversity
- Constraints: ≥2 regions if trip ≥3 days; no region > ceil(days/2) days

**Phase B: Intra-Region Routing**

- For each region block, select stops by score
- Order with nearest-neighbor heuristic
- **2-opt local search** to reduce total travel distance (avoids greedy-only solutions)
- Enforce: max 250 km/day, 8 h visit time, stops/day (relaxed=3, balanced=4, packed=5)

### Route Quality: 2-Opt

We use **2-opt local search** for each day's route. It iteratively reverses route segments and keeps improvements that reduce total distance. Simple, effective for TSP-like routing, and deterministic.

## Budget

- **Fuel**: `total_km / 12 × 0.25 OMR` (12 km/L, 0.25 OMR/L)
- **Tickets**: sum of `ticket_cost_omr` per stop
- **Food**: 6 OMR × days
- **Hotel**: (low: 20 | medium: 45 | luxury: 90) OMR × (days - 1)

**Budget thresholds**: low 80, medium 150, luxury 300 OMR. Displayed for reference; over-budget swaps are not auto-applied in the current implementation.

## Performance Considerations

- Destinations loaded once and cached
- Map components lazy-loaded with `dynamic(..., { ssr: false })`
- IndexedDB for persistence without blocking render

## Known Limitations

- No external routing APIs; distances are Haversine (great-circle) only
- Budget over-threshold does not auto-swap attractions
- Rest gap (long stops need short stop between) is not strictly enforced in scheduling
- Map tiles require network (OpenStreetMap)

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- next-intl (i18n, Arabic RTL)
- react-leaflet + leaflet
- Zustand
- idb (IndexedDB)
