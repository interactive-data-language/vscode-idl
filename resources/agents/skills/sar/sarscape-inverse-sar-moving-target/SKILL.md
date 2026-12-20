---
name: sarscape-inverse-sar-moving-target
description: Requires SARscape. Detect and refocus moving targets in SAR SLC images using Inverse-SAR processing, and calculate their velocity. Use when a user wants real detection of targets that move in the azimuth direction.
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer.
metadata:
  tags: SAR
---

# OVERVIEW

Detect and refocus moving targets in SAR imagery using Inverse-SAR processing.  
Moving objects in azimuth direction appear as unfocused streaks in SLC images.  
The workflow detects these targets and reconstructs their focused representation, it also calculates their velocity.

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

- Detected targets shapefile
- Refocused targets shapefile
- Refocused target images

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multilooking suggestion**  
Suggest how many looks to apply to have squared pixels.

**Inverse-SAR Detection**  
Detect moving targets appearing as azimuth streaks.

**Inverse-SAR Refocusing**  
Refocus moving targets to reconstruct their true shape.

---

# WORKFLOW

Execute preprocessing steps (1 to 5).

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

## Step 3: Inverse-SAR Detection

Detect moving targets using **SARsBasicFeaturesExtractionIsarDetection** .

**Input:**

- SLC image (\_slc)

**Optional Input:**

- Land mask shapefile

**Output:**

- Create a folder in the output folder called `detection` to put the resulting files
- `isar_detection.shp`

**Attributes:**

- Polygon ID
- Reliability Index
- Azimuth Baricenter Motion (m/s)
- ISAR Resolution

**Notes:**

- Targets should be isolated with low clutter
- Default shows reliability ≥ 3
- Can enable all detections

---

## Step 4: Inverse-SAR Refocusing

Refocus detected targets using **SARsBasicFeaturesExtractionIsarRefocusing** .

**Input:**

- SLC image (\_slc.sml)
- Detection shapefile

**Output:**

- Create a folder in the output folder called `refocusing` to put the resulting files
- `isar_refocused.shp`
- Refocused images (Polygon\_\_slc)

**Attributes:**

- Polygon ID
- Reliability Index
- Azimuth Velocity

**Notes:**

- Each polygon corresponds to one target
- Bounding box must include only the target

---

## Step 5: UPLOAD ON ENVI

- Upload:
  - \_slc
  - the detections .shp
  - the refocused .shp
  - the multilooked image \_pwr
  - processing_report.txt
  - Refocused images

---

## NOTES

- Works best with isolated moving targets (e.g., ships)
- Clutter reduces detection quality
- Requires sufficient pixel size
- Reliability Index helps filter false positives
- Velocity estimation depends on focusing method
