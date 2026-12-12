---
name: sarscape-flood-detection
description: Requires SARscape. Detect flooded areas in SAR imagery by exploiting backscatter differences between water and land, producing a flood extent classification map. Needs one post-event image and one or more pre-event images. Use when a user wants to map flood extent.
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer. The SARscape GAMMA module is needed only when gamma-named methods are used.
metadata:
  tags: SAR
---

# OVERVIEW

Detect flooded areas using SAR imagery by exploiting differences in backscatter between water and land.  
The workflow processes SAR data and produces a flood extent classification map. At least two images are required, one post event and then one or more pre event images. For each you have to do steps 1-2-3-4-5-6-7-8. Do step 9 (refinement) and step 10 (upload) only if explicitly asked, otherwise skip them.

---

# REQUIREMENTS

First create the folders mentioned below then proceed.

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data:**

- SAR image pre event
- SAR image post event

**Optional Data:**

- Area of Interest (shapefile or KML)
- DEM for geocoding
- Land mask shapefile

**Outputs:**

- Flood classification raster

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

**Generic Filtering**  
Applies a filter to the image to decrease the impact of speckle.

**DEM Extraction**
If the DEM is not present in the folder it must be extracted starting from the multilooked or filtered image. If a DEM is present in the folder, check if it covers the right area.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.

**Flood Classification**  
Flooded areas appear as low backscatter due to smooth water surfaces.

**Flood Classification Refinement**  
Only if explicitly asked, filtering improves spatial consistency of detected regions.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute steps 1 to 8, plus steps 9 and 10 only if explicitly asked. If the images are already imported and in ground range (\_gr) you must ask if the user wants to do the multilooking, if the answer is no then skip step 2 and 3. For each step before running it say which default parameters will be used and if the user wants to change any of them a tthe beginning of the process, id the user click yes then continue and not ask again.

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

## Step 4: Coregistration

Coregister images by running **SARsBasicCoregistration** .

**Input:**

- Pre event SAR image
- Post event SAR image

**Extension:**

- \_slc, \_gr, \_geo

**Output:**

- Create a folder in the output folder called 'coregistration' to put the resulting files
- Coregistered SAR dataset

**Notes:**

- Aligns multiple SAR images to a common geometry

---

## Step 5: Speckle Filtering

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

---

## Step 6: Geocoding and Radiometric Calibration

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

## Step 7 Conversion From DEM to Slope and Aspect

Derive terrain slope and aspect from DEM by running **SARsToolsConversionDemToSlope** .

**Input:**

- DEM

**Extension:**

- .dem

**Output:**

- Create a folder in the output folder called 'conversion' to put the resulting files
- Slope map
- Aspect map

---

## Step 8: Flood Classification

Calculates the classes using fixed thresholds, run **SARsBasicFeFloodingClassification** .

**Input:**

- Geocoded SAR image

**Extension:**

- \_geo

**Output:**

- Create a folder in the output folder called 'classification' to put the resulting files
- Flood extent raster
- Filtered flood map

**Notes:**

- Flooded areas correspond to low backscatter
- Requires geocoded input

---

## Step 9: Flood Classification Refinement

Re calculates the classes using probabilities instead of fixed thresholds. Set to false by default, run only if explicitly asked **SARsBasicFeFloodingClassificationRefinement** .

**Input:**

- Flood classification raster

**Extension:**

- \_class

**Output:**

- Create a folder in the output folder called 'refined_classification' to put the resulting files
- Refined flood map

**Notes:**

- Improves classification quality

---

## Step 10: UPLOAD ON ENVI

Upload :

- the \_geo file and the outputs

---

## NOTES

- Input must be geocoded before classification
- DEM improves geocoding accuracy
- Threshold selection strongly affects results
- Filtering improves classification quality
- Results depend on acquisition conditions (incidence angle, polarization, etc.)
