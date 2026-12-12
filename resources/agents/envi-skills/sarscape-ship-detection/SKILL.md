---
name: sarscape-ship-detection
description: Requires SARscape. Detect ships in SAR imagery, optionally match them with AIS (Automatic Identification System) data, and generate geospatial outputs. Use when a user wants to find vessels in SAR images.
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer. The SARscape GAMMA module is needed only when gamma-named methods are used.
metadata:
  tags: SAR
---

# OVERVIEW

Detect ships in SAR imagery and optionally match them with AIS (Automatic Identification System) data.  
The workflow identifies vessels, compares them with AIS tracks, and generates geospatial outputs for further analysis.

---

# REQUIREMENTS

First create the folders mentioned below then proceed.

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data:**

- SAR image (SLC or geocoded Level 1/2/3 or to be imported) for ship detection and ais matching
- Optional AIS data (CSV or binary format) to do import ais and ais matching

**Optional Data:**

- DEM for improved geolocation
- Slant-range reference file
- Area of interest (shapefile or KML)

**Outputs:**

- Detected ships (matched and unmatched)
- AIS tracks and matched vessels
- Vector files (.shp, .kml, etc.)

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multilooking suggestion**  
Suggest how many looks to apply to have squared pixels.

**Multilooking**  
Multilooks the image based on the looks calculated before.

**Generic Filtering**  
Applies a filter to the image to decrease the impact of speckle.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.

**SAR Ship Detection**  
Ships are detected based on backscatter characteristics over water surfaces.

**Import AIS**  
AIS vessel data are imported.

**AIS Matching**  
Detected ships can be matched with AIS vessel data using spatial and temporal constraints.

**Geometric Consistency**  
Accurate geolocation is critical for matching SAR detections with AIS tracks.

**Filtering & Thresholding**  
Parameters like speed, time offset, and distance threshold help reduce false matches.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 9).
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

## Step 6: Ship Detection

Detect ships in SAR imagery by running **SARsBasicFeShipDetection** .

**Input:**

- Preprocessed SAR image

**Extension:**

- \_geo

**Output:**

- Create a folder in the output folder called 'shipdetection' to put the resulting files
- `_SAR` → detected ship positions (vector format)
- Optional raster masks (`_geo_ship`)

**Format:**

- Vector: `.shp`, `.dbf`, `.shx`
- Raster (optional): SARscape raster format

**Notes:**

- Only co-polarized images (VV, HH) are supported
- Detection is based on intensity contrast over water

---

## Step 7: Import AIS

Load AIS data and tracks by running **SARsImportAis** .

**Input:**

- AIS file (CSV or binary)

**Extension:**

- .csv, .shp, .txt, .nm4

**Output:**

- Create a folder in the output folder called 'import_ais' to put the resulting files
- AIS points (`_ais`)
- AIS tracks (`_tracks`)

**Notes:**

- AIS must follow predefined structure
- Time and position fields are required

---

## Step 8: AIS Matching

Match detected ships with AIS tracks by running **SARsBasicSarAisMatching** .

**Input:**

- SAR detections (`_SAR`)
- AIS tracks (`_tracks`)
- Optional DEM / slant-range data

**Extension:**

- \_ais.shp, \_tracks.shp, .shp, \_geo, optional: \_dem, \_slc, \_rsp.list, \_pwr, \_grd, \_fil, \_slc_list

**Output:**

- Create a folder in the output folder called 'ais_matching' to put the resulting files
- `_SAR_AIS` → matched SAR ships with AIS
- `_AIS_matched` → AIS tracks matched to SAR detections
- `_AIS` → AIS tracks without match
- `_SAR` → SAR detections without AIS match
- `_AIS_matched_short` → simplified matched tracks

**Process:**

- Compare SAR detections with AIS positions
- Apply spatial and temporal thresholds

**Key Parameters:**

- Distance Threshold (meters)
- Time Offset Start/End (seconds)
- Max Speed (m/s)
- Track Minimum Time

## Step 9: UPLOAD ON ENVI

Upload :

- the \_geo file and the outputs

---

## NOTES

- AIS matching is optional
- If no AIS is provided, only SAR detection is performed
- DEM improves geolocation accuracy
- Poor alignment leads to incorrect matching
