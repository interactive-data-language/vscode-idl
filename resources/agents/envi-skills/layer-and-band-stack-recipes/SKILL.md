---
name: layer-and-band-stack-recipes
description: Combine or co-grid multiple rasters onto a common grid (dimensions, pixel size, coordinate system) by stacking same-resolution bands, stacking mixed-resolution or mixed-CRS rasters, or aligning rasters while keeping them separate. Use when a user needs to stack bands or layers, or to combine data like optical, DEM, and SAR.
metadata:
  tags: ENVI
---

## OVERVIEW

Combine or align multiple rasters onto a common grid (dimensions, pixel size, coordinate system). Three scenarios:

- **Same-resolution stacking** — e.g. Red + NIR from one sensor — into a single raster.
- **Mixed-resolution/mixed-CRS stacking** — e.g. Sentinel-2 10m + 20m bands, or DEM + SAR + optical for a cost surface — into a single raster.
- **Co-gridding only** — align rasters to the same grid but keep them SEPARATE, for downstream tasks that each only need one original (e.g. optical for vegetation analysis, DEM for slope analysis, but same grid).

## REQUIREMENTS

**Required Data**:

- Two or more rasters to combine into one multi-band output

**CRITICAL Decision Point 1**: Do all input rasters already share identical dimensions (rows/columns), pixel size, and coordinate system?

- **YES** → use **BuildBandStack** directly (no regridding needed, fastest path)
- **NO** → regridding is required before/while stacking (see WORKFLOW below)

**CRITICAL Decision Point 2**: Does downstream analysis actually need the inputs merged into ONE multi-band raster, or do you just need each raster aligned to the same grid (cols, rows, pixel size) while staying as SEPARATE rasters?

- **Merge into one raster** — e.g. combining optical bands from different resolution groups into a single spectral image → stack the outputs (Step 2A/2B/2C below).
- **Keep as separate, co-gridded rasters** — e.g. regridding optical + DEM to the same AOI where each dataset has separate analysis, but you want alignment in output products

## KEY CONCEPTS

**BuildBandStack vs BuildLayerStack**: `BuildBandStack` requires inputs to already share rows/columns — it does NOT reproject or resample. `BuildLayerStack` accepts rasters of different dimensions, pixel sizes, and coordinate systems, reprojecting/resampling them onto one common grid as part of the task. Prefer `BuildLayerStack` whenever inputs differ in resolution or projection — it replaces a manual "resample each raster, then stack" recipe with a single call.

**Grid Definition**: A `GridDefinition` describes the pixel size, extent, and coordinate system that outputs get conformed to. Three ways to build one (first raster in the list sets CRS/pixel size unless overridden):

- **CalculateGridDefinitionFromRasterIntersection** — grid from the shared overlap of 2+ rasters. Use when the output should be clipped to the common AOI (e.g. DEM + SAR + optical).
- **CalculateGridDefinitionFromRasterUnion** — grid spanning the full combined extent of all rasters. Use when no coverage should be lost (e.g. mosaicking partially-overlapping rasters).
- **BuildGridDefinitionFromRaster** — grid from ONE reference raster. Use to force everything onto a specific raster's resolution (e.g. 20m bands onto the 10m grid).

If no `grid_definition` is supplied to `BuildLayerStack`, it defaults to the grid of the first input raster.

**Manual per-raster regrid path**: `RegridRaster` reprojects/resamples exactly ONE raster onto a supplied `GridDefinition`. Chaining a grid-definition task → `RegridRaster` per input → `BuildBandStack` reproduces what `BuildLayerStack` does in one step, but gives per-raster control (e.g. Nearest Neighbor for a classification mask, Cubic Convolution for continuous reflectance). It's also the only path for Decision Point 2's "keep separate" case: run `RegridRaster` per input and stop there — no `BuildBandStack`/`BuildLayerStack` call — to get separate, co-gridded rasters.

**Why stacking isn't always the goal**: `BuildLayerStack`/`BuildBandStack` both produce ONE combined raster. Pulling an original dataset back out later requires `ENVISubsetRaster`/**SubsetRaster** on the stack. If a downstream step only ever needs one original raster, skip stacking and use the manual regrid-only path (Step 2D) instead.

**Resampling methods**: Nearest Neighbor (default, safest for classified/categorical data), Bilinear, Cubic Convolution (best for continuous data like reflectance/DEM when smoothness matters).

## WORKFLOW

### Step 1: Check dimension/grid compatibility

Query each input raster (rows, columns, pixel size, coordinate system) to decide which path below applies. For multi-dataset containers (e.g. Sentinel-2 SAFE metadata.xml), query each `dataset_index` group separately — 10m and 20m band groups are different grids even though they come from the same file.

### Step 2A (same-dims inputs): Run BuildBandStack directly

Run **BuildBandStack** with `input_rasters` set to all bands/rasters to combine. Set `order_bands_by_wavelength = true` when combining spectral bands from different groups so the output is sorted by wavelength.

**Notes:**

- Fails immediately with "different dimensions" if any input's rows/columns don't match — this confirms Step 1 was needed and Path 2B/2C/2D should be used instead.

### Step 2B (RECOMMENDED for mixed-dims/CRS inputs that should MERGE): Run BuildLayerStack

Use only if Decision Point 2 says "merge". Run **BuildLayerStack** with `input_rasters` set to all rasters to combine (any dimensions/pixel sizes/CRS allowed) — this is the single-call replacement for manual resample-then-stack.

- **Optional**: supply `grid_definition` (see KEY CONCEPTS above for which grid-definition task to use); if omitted, the first input raster's grid is used.
- Set `resampling` per data type (default Nearest Neighbor).
- Set `order_bands_by_wavelength = true` only when stacking spectral bands together; leave `false` when mixing in non-spectral layers (DEM, SAR, masks).

### Step 2C (MANUAL, MERGED OUTPUT — only when per-raster control is needed)

Skip unless Step 2B lacks enough control AND the output must still merge into one raster.

1. Build a `grid_definition` (see KEY CONCEPTS above).
2. Run **RegridRaster** once per input raster with that shared `grid_definition`, choosing `resampling` per raster's data type (e.g. Nearest Neighbor for masks, Bilinear/Cubic Convolution for continuous data).
3. Run **BuildBandStack** on the regridded outputs (now guaranteed to share dimensions).

### Step 2D (MANUAL, SEPARATE OUTPUTS — Decision Point 2 says "keep separate")

Use when downstream steps each need only ONE original raster, but all rasters must still share a common grid. Example: co-gridding optical (for NDVI/classification) and DEM (for slope/terrain) to the same AOI without merging — avoids an unnecessary `ENVISubsetRaster`/**SubsetRaster** step later.

1. Build one shared `grid_definition` (see KEY CONCEPTS above).
2. Run **RegridRaster** once per input raster with that `grid_definition` (choose `resampling` per raster's data type).
3. **STOP HERE** — do not call `BuildBandStack`/`BuildLayerStack`. Feed each regridded raster directly into its own downstream task (e.g. DEM regrid → `TopographicModeling`, optical regrid → an NDVI/spectral index task). All outputs already share rows/columns/pixel size/coordinate system.
