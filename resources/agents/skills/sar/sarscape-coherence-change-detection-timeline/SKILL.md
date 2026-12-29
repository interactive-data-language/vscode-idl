---
name: sarscape-coherence-change-detection-timeline
description: Requires SARscape. Generate geocoded coherence maps from a sequence of co-polarized SAR acquisitions using timeline-based coherence change detection (CCD), plus an RGB composite of the first three coherence maps. Use to analyze temporal surface changes over multiple SAR acquisitions.
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer.
metadata:
  tags: SAR
---

# OVERVIEW

This tool generates geocoded coherence maps from a sequence of copolarized SAR acquisitions using a timeline-based coherence change detection (CCD) approach. Coherence is computed between consecutive image pairs (e.g., acquisition 1–2, 2–3, etc.) within a single workflow, enabling the analysis of temporal surface changes over multiple acquisitions.

The workflow also produces an RGB color composite from the first three coherence maps to facilitate visual interpretation of temporal coherence variations. If only three SLC images are provided, the first coherence map is assigned to the red channel, while the second coherence map is assigned to both the green and blue channels.

The workflow supports SAR data import and subsampling when required. If the input data have already been imported or subsampled, these processing steps are automatically skipped.

Only copolarized (VV or HH) SAR data are supported.

---

# REQUIREMENTS

First create the folders mentioned below then proceed.

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data**

- N SAR images, N must at least be 3

**Constraints**

- Same sensor
- Same acquisition mode
- Same polarization
- Same spatial resolution
- Same geocoding reference system

**Optional Data**

- AOI shapefile (.shp)
- DEM

**Outputs**

- \_cc: N-1 coherences
- \_cc_geo: N-1 geocoded coherence
- \_cc_geo_meta: RGB image with the first 3 geocoded coherences or 2 repeated if N=2
- \_cc_geo_series.series: video with N-1 geocoded coherence
- .tif: the .tif version of \_cc_geo_meta

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multitemporal Coherence**  
Computes multitemporal coherence from multiple SAR acquisitions to support change detection, segmentation, and classification applications.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.

**Color Composite Generation**
It creates an RGB image from coregistered or geocoded data.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 5). For each step before running it say which default parameters will be used and if the user wants to change any of them a tthe beginning of the process, id the user click yes then continue and not ask again.

## Step 1: Data Ingestion

This tool imports and choose preferences by running **SARscapeDataIngestion**, avoiding repeated operations and accelerating the workflow. It also allows the required reference DEM to be imported or downloaded in advance.

The original SAR slant-range data is displayed in lat-lon geometry using pseudo-geocoding based on the image corner positions. This is intended for visualization only and does not provide precise image geolocation. If Sentinel 1 or Saocom image is used, a .zip is allowed as input, otherwise the folder must be unzipped before the import.

**Input:**

- SAR images

**Extension:**

- .sml, .safe, .xml, .N1, .h5, .ntf, .nitf, etc.
- .zip only if Sentinel 1 or Saocom

**Output:**

- Create a folder in the output folder called 'import' to put the resulting files
- Imported SAR dataset

**Notes:**

- Input must come from a single sensor
- Optional AOI can be used to reduce processing (.shp, .kml, .kmz) must be inserted in Spatial Subset parameter
- Ask the user which setting to use for DEM Option showing visually all the possibilities. If Use Input DEM is choosen then ask the path of the DEM to the user and insert it in Input DEM parameter. If the user chooses No Use DEM continue.

---

## Step 2: Multitemporal Coherence

Derives multitemporal SAR features from interferometric image pairs by computing coherence across multiple acquisitions. The resulting features can be used to detect temporal changes and structures by running **SARsBasicFeMultiCoherence** .

**Input:**

- Imported SAR images

**Extension:**

- \_slc, \_slc_list, \_gr, \_gslc, \_pwr, \_rsp, \_geo, \_nift, \_dem

**Output:**

- Create a folder in the output folder called 'multitemporal_coherence' to put the resulting files
- N - 1 \_cc coherences of the N initial SAR images
- A \_cc_geo_meta file with the first 3 geocoded coherences if N > 3, or if N = 3 the red channel will be assigned to the first geocoded coherence, green and blue channel will both be assigned to the second geocoded coherence.
- A \_cc_geo.series of the N - 1 geocoded coherences

**Notes**

- generate_pwr_ts must be set to 'false'

---

## Step 3: Geocoding

Geocode all Coherences by running **SARsBasicGeocoding** .

**Input:**

- Coherences
- DEM

**Extension**

- \_cc

**Output**

- Create a folder in the output folder called `geocoding` to put the resulting files
- Geocoded the coherences images (\_cc_geo)
- \_cc_geo_meta: RGB image with the first 3 geocoded coherences or 2 repeated if N = 2
- \_cc_geo_series.series: video with N - 1 geocoded coherence

**Notes**

- Use the same DEM and parameters for all images.
- Geocode the N - 1 coherence

## Step 4: Color composite Estimation

Creates an RGB image from coregistered or geocoded data, with customizable scale and exponent parameters to adjust color balance and contrast.
After an initial run, temporary color channels can be reused to quickly refine the RGB composite without reprocessing the original data by running **SARsToolsGenerateColorComposite** .

**Input**

- Multilooked, filtered SAR image

**Extension**

- \_cc_geo of the first 3 geocoded coherences if N > 3, if N = 3 the red channel will be assigned to the first geocoded coherence, green and blue channel will both be assigned to the second geocoded coherence.

**Output**

- Create a folder in the output folder called `color_composite` to put the resulting files

**Notes**

- operation must be set to 'standard_RGB'

---

## Step 5: UPLOAD ON ENVI

Upload :

- \_cc_geo_meta: RGB image with the first 3 geocoded coherences or 2 repeated if N = 2
- \_cc_geo_series.series: video with N - 1 geocoded coherence
- .tif: the .tif version of \_cc_geo_meta

---
