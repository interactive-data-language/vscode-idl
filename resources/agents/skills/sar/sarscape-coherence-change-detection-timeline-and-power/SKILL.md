---
name: sarscape-coherence-change-detection-timeline-and-power
description: 'Requires SARscape. Run a full coherence change detection (CCD) timeline in one iteration: optional SAR import and subsampling, multitemporal coherence between consecutive acquisitions, geocoding of coherence and backscatter, and an RGB composite from the first three coherence maps. Use when a user wants both coherence and backscatter products from a SAR time series.'
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer.
metadata:
  tags: SAR
---

# OVERVIEW

This workflow performs a full CCD (Coherence Change Detection) timeline processing chain in a single iteration, including optional SAR data import and subsampling, computation of multitemporal coherence between consecutive acquisitions, geocoding of coherence and backscatter products, and generation of a final RGB color composite using the first three coherence maps to highlight temporal changes in the scene.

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
- \_pwr: N power images
- \_pwr_geo:N power geocoded images
- \_cc_geo_meta: RGB image with the first 3 geocoded coherences or 2 repeated if N=2
- \_cc_geo_series.series: video with N-1 geocoded coherence
- .tif: the .tif version of cc_geo_meta
- \_pwr_geo_meta: file with the first 3 geocoded power images
- \_pwr_geo_series.series: of the N geocoded power images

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

Execute preprocessing steps (1 to 6). For each step before running it say which default parameters will be used and if the user wants to change any of them a tthe beginning of the process, id the user click yes then continue and not ask again.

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
- N initial images in \_pwr

**Notes**

- generate_pwr_ts must be set to 'true'

---

## Step 3: Geocoding

Geocode all Coherences by running **SARsBasicGeocoding** .

**Input:**

- Coherences
- DEM

**Extension**

- \_cc
- \_pwr

**Output**

- Create a folder in the output folder called `geocoding` to put the resulting files
- Geocoded the coherences images (\_cc_geo)
- Geocoded the power images (\_pwr_geo)
- A \_cc_geo_meta file with the first 3 geocoded coherences if N > 3, or if N = 3 the red channel will be assigned to the first geocoded coherence, green and blue channel will both be assigned to the second geocoded coherence.
- A \_cc_geo_series.series of the N - 1 geocoded coherences
- A \_pwr_geo_meta file with the first 3 geocoded power images
- A \_pwr_geo_series.series of the N geocoded power images

**Notes**

- Use the same DEM and parameters for all images.
- Geocode the N - 1 coherence
- Geocode the initial N SAR images
  -The outputs should be four, do not mix \_cc_geo and \_pwr_geo to create the series.series and \_meta. You have to provide one series.series for \_cc_geo and one for \_pwr_geo and you have to provide one \_meta for \_cc_geo and one for \_pwr_geo.

## Step 4: Color composite Estimation

Creates an RGB image from coregistered or geocoded data, with customizable scale and exponent parameters to adjust color balance and contrast.
After an initial run, temporary color channels can be reused to quickly refine the RGB composite without reprocessing the original data by running **SARsToolsGenerateColorComposite** .

**Input**

- Geocoded images

**Extension**

- \_cc_geo of the first 3 geocoded coherences if N > 3, if N = 3 the red channel will be assigned to the first geocoded coherence, green and blue channel will both be assigned to the second geocoded coherence.

**Output**

- Create a folder in the output folder called `color_composite` to put the resulting files
- \_cc_geo.tif

**Notes**

- operation must be set to 'standard_RGB'

---

## Step 5: UPLOAD ON ENVI

Upload if present:

- \_cc_geo_meta: RGB image with the first 3 geocoded coherences or 2 repeated if N = 2
- \_cc_geo_series.series: video with N - 1 geocoded coherence
- .tif: the .tif version of cc_geo_meta
- \_pwr_geo_meta: RGB image with the first 3 power geocoded images
- \_pwr_geo_series.series: video with N power geocoded images

---
