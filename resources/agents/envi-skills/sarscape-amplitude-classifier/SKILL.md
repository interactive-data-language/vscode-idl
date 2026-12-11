---
name: sarscape-amplitude-classifier
description: Requires SARscape. Classify amplitude changes between two SAR images by running looks computation, multilooking, coregistration, speckle filtering, geocoding and radiometric calibration, then a color composite, ratio, and classification. Use when a user wants a change detection classification map from SAR backscatter amplitude.
metadata:
  tags: ENVI SAR
---
# OVERVIEW

Perform interferometric processing using two SAR images to extract phase-based information.  
The workflow requires two SAR acquisitions with strict geometric and acquisition constraints and computes products based on phase coherence and interferometry.

---

# REQUIREMENTS

First create the folders mentioned below then proceed. 

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data:**
- Two SAR images (SLC or Ground Range)

**Constraints:**
- Same sensor
- Same geometry (Ascending/Ascending or Descending/Descending)
- Same incidence angle
- Co-polarized data (VV or HH)

- Ground footprint overlap ≥ 80%
- Incidence and heading difference < 1°
- Baseline and Doppler constraints satisfied

Make this constraints evident to the user!

**Optional Data:**
- DEM
- Area of Interest (shapefile or KML)

**Outputs:**
- Coregistered SAR images
- Output classified map

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multilooking suggestion**  
Suggest how many looks to apply to have squared pixels.

**Multilooking**  
Reduce speckle and adapt spatial resolution.

**Coregistration**
Aligning two or more images so that each pixel corresponds to the same ground location in all images.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.

**Ratio**  
Creates an image with the ratio between the two inserted to highlight the changes.

**Classification**  
Measure of similarity between two SAR signals.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 10). 
If the images are already imported and in ground range (_gr) you must ask if the user wants to do the multilooking, if the answer is no then skip step 2 and 3. For each step before running it say which default parameters will be used and if the user wants to change any of them a tthe beginning of the process, id the user click yes then continue and not ask again.

## Step 1: Data Ingestion

This tool imports and choose preferences by running **SARscapeDataIngestion**, avoiding repeated operations and accelerating the workflow. It also allows the required reference DEM to be imported or downloaded in advance.

The original SAR slant-range data is displayed in lat-lon geometry using pseudo-geocoding based on the image corner positions. This is intended for visualization only and does not provide precise image geolocation. If Sentinel 1 or Saocom image is used, a *.zip is allowed as input, otherwise the folder must be unzipped before the import. 

**Input:**
- SAR images

**Extension:**
- .sml, .safe, .xml, .N1, .h5, .ntf, .nitf, etc. 
- .zip  only if Sentinel 1 or Saocom 

**Output:**
- Create a folder in the output folder called 'import' to put the resulting files 
- Imported SAR dataset

**Notes:**
- Input must come from a single sensor  
- Optional AOI can be used to reduce processing  (.shp, .kml, .kmz) must be inserted in Spatial Subset parameter
- Ask the user which setting to use for DEM Option showing visually all the possibilities. If Use Input DEM is choosen then ask the path of the DEM to the user and insert it in Input DEM parameter. If the user chooses No Use DEM continue.

---

## Step 2: Looks Computation

Prepare SAR data by estimating optimal looks by running **SARscapeSuggestLooks** .

**Input:**
- Imported SAR images

**Extension:**
- _slc, _slc_list, _gr, _gslc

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
- _slc, _slc_list, _gr, _gslc

**Output:**
- Create a folder in the output folder called 'multilook' to put the resulting files
- Multilooked SAR image

**Notes:**
- Reduces speckle and image resolution

---

## Step 4: Coregistration

Coregister images by running **SARsBasicCoregistration** .

**Input:**
- Pre event SAR image
- Post event SAR image

**Extension:**
- _slc, _gr, _geo

**Output:**
- Create a folder in the output folder called `coregistration` to put the resulting files
- Coregistered SAR dataset '_rsp'

**Notes:**
- Aligns multiple SAR images to a common geometry

---

## Step 5: Speckle Filtering

Apply speckle filtering to reduce noise in the SAR images by running **SARsDespeckleDeGrandiTimeBase**.

**Input:**
- Coregistered SAR images

**Extension:**
- _gr, _pwr, _rsp

**Output:**
- Create a folder in the output folder called `filter` to put the resulting files
- Filtered SAR images

**Notes:**
- Improves image quality for change detection tasks

---

## Step 6: Geocoding and Radiometric Calibration

Georeference the SAR images to a map coordinate system by running **SARsBasicGeocoding** .

**Input:**
- Filtered SAR image

**Extension:**
- _pwr, _gr, _slc, _fil, _rsp, _fint, _cc, _gslc

**Output:**
- Create a folder in the output folder called 'geocoding' to put the resulting files
- Geocoded SAR image

**Notes:**
- Required for spatial analysis and mapping
- Skip if already geocoded

---

## Step 7: Color composite

Generate an RGB image **SARsToolsGenerateColorComposite** using the first image for Red channel and the second for Green and Blue ones.

**Input:**
- Geocoded images

**Extension:**
- _geo

**Output:**
- Create a folder in the output folder called `rgb_composite` to put the resulting files
- RGB image _acd_basemap.tif

---

## Step 8: Ratio

Generate a ratio image by running **SARsWF_RATIO** .

**Input:**
- Filtered, multilooked or geocoded SAR image

**Extension:**
- _pwr, _fil, _rsp, _geo

**Output:**
- Create a folder in the output folder called `ratio` to put the resulting files
- ratio between the two imges _ratio.dat

---

## Step 9: Classification

Generate a identifies changes based on the amplitude of two SAR images by running **SARscapeWF_Amplitude_Change_Detection_classification** .

**Input:**
- Ratio image

**Extension:**
- _ratio.dat

**Output:**
- Create a folder in the output folder called `classification` to put the resulting files
- Classification map of changes.

---

## Step 10: UPLOAD ON ENVI

Upload:
- RGB image _acd_basemap.tif
- ratio between the two imges _ratio.dat
- out_acd_basemap.tif
- out_change_detection_map.dat

---

## NOTES

- Accurate coregistration is critical
- Coherence depends on temporal and spatial differences
- Poor overlap or large baseline degrades results
- DEM improves geometric correction
