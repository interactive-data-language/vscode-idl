---
name: sarscape-intensity-single-image
description: Requires SARscape. Import raw SAR products into SARscape-compatible format and optionally restrict processing to an area of interest, processing each image on its own with no temporal information. Use to prepare or process single SAR images for downstream operations.
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer. The SARscape GAMMA module is needed only when gamma-named methods are used.
metadata:
  tags: SAR
---

# OVERVIEW

This workflow enables executing a sequence of SAR processing steps, starting from SAR data import and preparing the data for downstream operations.
The main goal is to convert raw SAR products into SARscape-compatible format and optionally restrict processing to a specific area of interest. It does not i
nvolve any temporal information, the processing is done singularly in each image.

---

# REQUIREMENTS

First create the folders mentioned below then proceed.

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data:**
One SAR image data (e.g., Sentinel-1, COSMO-SkyMed, or other supported sensors)
Input parameter files (e.g., manifest.safe, .xml, .ntf, SLC)

**Constraints:**
Supported formats must match SARscape import capabilities

**Optional Data:**
Area of Interest (AOI) file (.shp, .kml, .kmz)
Orbit file for orbit refinement

**Outputs:**
SARscape-formatted dataset

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multilooking suggestion**  
Suggest how many looks to apply to have squared pixels.

**Multilooking**  
Reduce speckle and adapt spatial resolution.

**Filtering**
Aligning two or more images so that each pixel corresponds to the same ground location in all images.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 6).  
If the image is already imported and in ground range (\_gr) you must ask if the user wants to do the multilooking, if the answer is no then skip step 2 and 3.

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

- Imported SAR images

**Extension:**

- \_slc, \_slc_list, \_gr, \_gslc

**Output:**

- Keep the parameters in memory for the next step
- Suggested looks parameters

**Notes:**

- Determines appropriate number of looks for further processing

---

## Step 3: Multilooking

Apply multilooking to reduce noise and improve radiometric quality by running **SARsBasicMultilooking** .

**Input:**

- SAR images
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

Applies speckle filtering to reduce noise in the SAR images by running **SARsWF_ToolsGenericFilterListSingleImage** .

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

## Step 5: Geocoding and Radiometric Calibration

Georeference the SAR images to a map coordinate system by running **SARsBasicGeocoding** .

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

## Step 6: UPLOAD ON ENVI

Upload:

- \_geo final image
