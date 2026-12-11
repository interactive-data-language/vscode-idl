---
name: sarscape-moving-target-visualization
description: Requires SARscape. Create an RGB visualization of moving targets using Moving Target Detection (MTD) with sub-aperture decomposition. The output is for visualization only, use the sarscape-inverse-sar-moving-target skill for real detection.
metadata:
  tags: ENVI SAR
---
# OVERVIEW

Creates a RGB visualization of moving targets, it uses Moving Target Detection (MTD) .
Objects moving in azimuth direction appear as unfocused lines in high-resolution SAR SLC images.
The workflow highlights moving targets using sub-aperture decomposition, but the output is only for visualization. If you want to do a real detection use inverse sar. 

---

# REQUIREMENTS

First create the folders mentioned below then proceed. 

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data:**
- SAR SLC image  

**Optional Data:**
- Area of Interest (shapefile or KML)  
- Land mask shapefile  

**Outputs:**
- RGB composite highlighting moving targets  
- Sub-aperture intensity images (_pwr)  
- Detection shapefile  
- Refocused targets  

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multilooking suggestion**  
Suggest how many looks to apply to have squared pixels.

**Moving Target Detection (MTD)**  
Detect moving targets through spectral splitting and RGB composition.

**Generic Filtering**  
Applies a filter to the image to decrease the impact of speckle. 

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step. 

**Build Temporal Cube** 
Create a temporal RGB visualization of the geocoded outputs, to better see changes over time. This is an ENVI task, not sarscape. 

**Upload results**  
Upload results on ENVI
---

# WORKFLOW

Execute preprocessing steps (1 to 7).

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
- Imported SAR image

**Extension:**
- _slc, _slc_list, _gr, _gslc

**Output:**
- Keep the parameters in memory for the next step 
- Suggested looks parameters

**Notes:**
- Determines appropriate number of looks for further processing

---

## Step 3: Moving Target Detection (MTD)

Detect moving targets using **SARsMovingTargetDetection** .

**Input:**
- SLC image (_slc)

**Output:**
- Create a folder in the output folder called `mtd` to put the resulting files  
- RGB composite (_mtd_cube_rgb)  
- Sub-aperture images (_pwr)

**Notes:**
- Data is split into n sub-apertures 
- Each sub-aperture is converted to intensity  
- RGB composite highlights motion:
  - Moving targets → colored streaks  
  - Static targets → grey  

---

### Step 4: Speckle Filtering
Applies De Grandi speckle filtering to reduce noise in the SAR images by running **SARsDespeckleDeGrandiTimeBase** . 

**Input:**
- Multilooked SAR image

**Extension:**
- _gr, _pwr, _rsp

**Output:**
- Create a folder in the output folder called 'filter' to put the resulting files
- Filtered SAR image

**Notes:**
- Improves image quality for detection tasks

---

## Step 5: Geocoding and Radiometric Calibration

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

## Step 6: Generate Cube

Generate a temporal cube using **BuildTemporalCube** . 

**Input:**
- Geocoded SAR images, inserted from in order from 0,1,2 

**Extension:**
- _geo

**Output:**
- Create a folder in the output folder called 'cubes' to put the resulting files
- An rgb geocoded sar image

---

## Step 7: UPLOAD ON ENVI

- Upload:
  - _mtd_rgb.tif
  - _mtd_cube 

---

## NOTES

- Works best with isolated moving targets  
- Clutter reduces detection performance  
- Requires sufficient pixel size  
- Reliability Index is key to filter false positives  
- MTD highlights motion but does not refocus  

