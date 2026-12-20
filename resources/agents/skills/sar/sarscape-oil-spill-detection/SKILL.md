---
name: sarscape-oil-spill-detection
description: Requires SARscape. Classify oil spills in SAR imagery, separating oil spill areas from permanent water surfaces, and produce classified raster outputs. Use when a user wants to detect oil spills.
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer. The SARscape GAMMA module is needed only when gamma-named methods are used.
metadata:
  tags: SAR
---

# OVERVIEW

Classify oil spills in SAR imagery by identifying oil spill areas and permanent water surfaces.  
The workflow processes SAR data through preprocessing steps and produces classified raster outputs.

---

# REQUIREMENTS

First create the folders mentioned below then proceed.

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data:**

- SAR image (SLC or geocoded)

**Optional Data:**

- Area of Interest (shapefile or KML)
- DEM for geocoding
- Land mask shapefile

**Outputs:**

- Oil spill classification raster
- Filtered classification raster

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multilooking suggestion**  
Suggest how many looks to apply to have squared pixels.

**Multilooking**  
Reduce speckle and adjust spatial resolution.

**Generic Filtering**  
Applies a filter to the image to decrease the impact of speckle.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.

**Oil Spill Detection**  
Oil spills appear as low backscatter regions compared to surrounding water.

**Thresholding**  
Histogram-based thresholds separate oil spills from water.

**Post-processing**  
Filtering removes isolated pixels and improves classification quality.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 7).  
If the image is already imported and in ground range (\_gr) you must ask if the user wants to do the multilooking, if the answer is no then skip step 2 and 3.

---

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

## Step 2: Looks Computation

Prepare SAR data by estimating optimal looks by running **SARscapeSuggestLooks** .

**Input:**

- Imported SAR image

**Extension:**

- \_slc, \_slc_list, \_gr, \_gslc, \_pwr, manifest.safe

**Output:**

- Keep the parameters in memory for the next step
- Suggested looks parameters

**Notes:**

- Determines appropriate number of looks for further processing

---

## Step 3: Multilooking

Apply multilooking to reduce noise and improve radiometric quality by running **SARsBasicMultilooking** .

**Input:**

- SAR image
- Looks parameters

**Extension:**

- \_slc, \_slc_list, \_gr, \_gslc

**Output:**

- Create a folder in the output folder called 'multilook' to put the resulting files
- Multilooked SAR image

**Notes:**

- Reduces speckle and image resolution

---

## Step 4: Speckle Filtering

Applies speckle filtering to reduce noise in the SAR image by running **SARsWF_ToolsGenericFilterListSingleImage** .

**Input:**

- Multilooked SAR image

**Extension:**

- \_gr, \_pwr, \_geo, \_rsp

**Output:**

- Create a folder in the output folder called 'filter' to put the resulting files
- Filtered SAR image

**Notes:**

- Improves image quality for detection tasks
- If any methods with "gamma" in their name are used, the the user needs the GAMMA module for sarscape. Otherwise processing will fail.

---

## Step 5: Geocoding and Radiometric Calibration

Georeference the SAR image to a map coordinate system by running **SARsBasicGeocoding** .

**Input:**

- Filtered SAR image

**Extension:**

- \_pwr, \_gr, \_slc, \_fil, \_rsp, \_fint, \_cc, \_gslc

**Output:**

- Create a folder in the output folder called 'geocoding' to put the resulting files
- Geocoded SAR image

**Notes:**

- Required for spatial analysis and mapping
- Skip if already geocoded

---

## Step 6: Oil Spill Classification

Classify oil spill by running **SARsBasicFeOilSpillClassification** .

**Input:**

- Geocoded SAR image

**Extension:**

- \_geo

**Output:**

- Create a folder in the output folder called 'oilclassification' to put the resulting files
- `_class` → oil spill classification raster
- `_class_filtr` → filtered classification raster

**Notes:**

- Detects oil spill and water areas
- Requires geocoded input

---

## Step 7: UPLOAD ON ENVI

Upload :

- the \_geo file and the outputs

---

## NOTES

- Input SAR image must be geocoded before classification
- Land mask is optional (default OpenStreetMap mask used if not provided)
- DEM improves geocoding accuracy
- Filtering and multilooking improve classification quality and are mandatory if the image is not geocoded
- Exact parameter tuning depends on sensor and acquisition conditions
