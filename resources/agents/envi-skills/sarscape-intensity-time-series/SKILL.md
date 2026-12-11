---
name: sarscape-intensity-time-series
description: Requires SARscape. Process a set of SAR images from raw import into SARscape-compatible format, optionally restricted to an area of interest, to prepare intensity time series data for analysis. Use when a user wants to process a time series of SAR images.
metadata:
  tags: ENVI SAR
---
# OVERVIEW

This workflow processes a set of SAR images through a sequence of steps, starting from raw data import and preparing them for further analysis.
Its main purpose is to convert multiple SAR products into a SARscape-compatible format and, if needed, restrict the processing to a defined Area of Interest (AOI). 

---

# REQUIREMENTS

First create the folders mentioned below then proceed. 

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data:**
* Multiple SAR images (e.g., Sentinel-1, COSMO-SkyMed, or other supported sensors)
* Input parameter files (e.g., manifest.safe, .xml, .ntf, SLC)

**Constraints:**
* Supported formats must match SARscape import capabilities

**Optional Data:**
* Area of Interest (AOI) file (.shp, .kml, .kmz)
* Orbit file for orbit refinement

**Outputs:**
* SARscape-formatted dataset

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

**Filtering**
Aligning two or more images so that each pixel corresponds to the same ground location in all images.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.  

**Multitemporal Features**   
Generate statistical features from time-series SAR intensity images to capture temporal patterns and improve structure detection, segmentation, and classification.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 9).
If the images are already imported and in ground range (_gr) you must ask if the user wants to do the multilooking, if the answer is no then skip step 2 and 3. 

## Step 1: Data Ingestion

This tool imports and choose preferences by running **SARscapeDataIngestion**, avoiding repeated operations and accelerating the workflow. It also allows the required reference DEM to be imported or downloaded in advance.

The original SAR slant-range data is displayed in lat-lon geometry using pseudo-geocoding based on the image corner positions. This is intended for visualization only and does not provide precise image geolocation. If Sentinel 1 or Saocom image is used, a .zip is allowed as input, otherwise the folder must be unzipped before the import. 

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
- Create a folder in the output folder called 'coregistration' to put the resulting files
- Coregistered SAR dataset  

**Notes:**
- Aligns multiple SAR images to a common geometry   

----

## Step 5: Speckle Filtering

Depending on the number of images in input, applies either De Grandi speckle filtering to reduce noise in the SAR images by running **SARsDespeckleDeGrandiTimeBase** if the images are 3 or more, otherwise  **SARsWF_ToolsGenericFilterListSingleImage**  of choice of the user.

**Input:**
- Multilooked SAR image

**Extension:**
- _gr, _pwr, _rsp

**Output:**
- Create a folder in the output folder called 'filter' to put the resulting files
- Filtered SAR image

**Notes:**
- Improves image quality for detection tasks
- If any methods with "gamma" in their name are used, the the user needs the GAMMA module for sarscape. Otherwise processing will fail.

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

## Step 7: Geocoding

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

## Step 8: Multitemporal Features

Derives multitemporal features based on first-order statistics. Depending on the target product, these features enable the detection and extraction of structures or temporal changes by running **SARsBasicFeMultiTemporalFeatures** .

**Input:**
- Filtered SAR image pr geocoded sar image

**Extension:**
- _fil, _rsp, _geo

**Output:**
- Create a folder in the output folder called 'multitemporal_features' to put the resulting files
- Depending on the statistics chosen by the user, there are multiples outputs: _spanD, _spanR, _cov, _mea, _med, _max, _max_Date, _min, _min_Date, _muSigma, _grad, _maxD, _maxD_Date, _maxI, _maxI_Date, _maxR, _minR, _std, _CovMin_grad_rgb.tif

---

## Step 9: UPLOAD ON ENVI

Upload:
- _geo final image