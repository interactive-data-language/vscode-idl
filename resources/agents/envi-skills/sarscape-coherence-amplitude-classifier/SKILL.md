---
name: sarscape-coherence-amplitude-classifier
description: Classify changes between two SAR images using both amplitude and interferometric coherence, identifying no change, reflectivity and humidity changes, and small-scale surface changes. Use when a change map needs coherence as well as backscatter. Requires SARscape.
compatibility: Requires ENVI with a visible UI (not headless) and ENVI SARscape 6.3.1 or newer.
metadata:
  tags: SAR
---

# OVERVIEW

This tool generates a change-detection classification map from two SAR images using amplitude and interferometric coherence variations. It identifies areas of no change, reflectivity and humidity changes, as well as small-scale surface changes.

---

# REQUIREMENTS

First create the folders mentioned below then proceed.

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Required Data**

- 2 SAR images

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

- \_change_detection_map.dat: change detection classification raster
- \_filtered_change_detection_map.dat: filtered change detection raster (optional)
- \_coherence.dat: coherence raster
- \_ratio.dat: intensity ratio raster (amplitude classification only)
- \_ilu_rgb: RGB visualization product (optional)
- \_mtc_rgb: RGB visualization product (optional)
- processing_report.txt: processing and compatibility report
- processing*warning*\*.txt: processing warnings (if any)

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Multilooking suggestion**  
Suggest how many looks to apply to have squared pixels.

**Coherence Estimation**
Multitemporal SAR features derived from interferometric coherence enable the detection of structures and temporal changes.

**Multilooking**  
Reduce speckle and adapt spatial resolution.

**Coregistration**
Aligning two or more images so that each pixel corresponds to the same ground location in all images.

**Geocoding and Radiometric Calibration**  
Applies geocoding and radiometric calibration to the image to link it to a location on earth, dem here is mandatory. If not present must be extracted in the previous step.

**Ratio**  
Creates an image with the ratio between the two inserted to highlight the changes.

**Color Composite Generation**
It creates an RGB image from coregistered or geocoded data.

**Classification**  
Measure of similarity between two SAR signals.

**Classification Smoothing**
Applies a spatial smoothing filter to a SAR change-detection classification map in order to reduce isolated pixels and noise, producing a cleaner and more homogeneous classification result.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 11).
If the images are already imported and in ground range (\_gr) you must ask if the user wants to do the multilooking, if the answer is no then skip step 2 and 4. For each step before running it say which default parameters will be used and if the user wants to change any of them a tthe beginning of the process, id the user click yes then continue and not ask again.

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
- Azimuth and Range looks calculated will be used also in the Coherence Estimation step.

---

## Step 3: Coherence Estimation

Interferometric coherence, computed from pairs of coregistered SAR images, provides multitemporal features that characterize scene stability and change over time.
These features support change detection, structure extraction, segmentation, and classification applications by running **SARsBasicFeCoherence** .

**Input**

- The reference and secondary slc images to compute the coherence.

**Extension**

- \_slc
- \_slc_list
- dem optional but suggested
- azimuth and range looks calculated in the Looks Computation step.

**Output**

- Create a folder in the output folder called `coherence_estimation` to put the resulting files
- Coherence '\_cc' data
- \_par file with the information for the coregistration that will be used later in the coregistration step.
- **Notes**

- All images must originate from the same sensor and acquisition mode.

---

## Step 4: Multilooking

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

## Step 5: Coregistration

Coregister all images to the first acquisition by running **SARsBasicCoregistration** .

**Input**

- Image 1 as reference
- Image 2 as secondary

**Extension**

- \_slc, \_gr, \_geo

**Output**

- Create a folder in the output folder called `coregistration` to put the resulting files
- Coregistered SAR datasets '\_rsp'

**Notes**

- Use the \_par file generated in step 'coherent_generation' and insert it in the 'Shift Parameters File'
- Set both 'Always Compute Shift' and 'Compute Shift Parameters' to false.

---

## Step 6: Geocoding

Geocode all SAR images by running **SARsBasicGeocoding** .

**Input:**

- Coregistered SAR images
- DEM

**Extension**

- \_rsp

**Output**

- Create a folder in the output folder called `geocoding` to put the resulting files
- Geocoded SAR images (\_geo)

**Notes**

- Use the same DEM and parameters for all images.
- Geocode the coherence and the images

---

## Step 7: Ratio

Generate a ratio image by running **SARsWF_RATIO** .

**Input:**

- Geocoded SAR image

**Extension:**

- \_geo

**Output:**

- Create a folder in the output folder called `ratio` to put the resulting files
- Ratio between the two imges \_ratio.dat

**Notes**

- set 'images_sorted_by_acquisition_time' to false and put first the last image in time, so that it's second image divided by the first image.
- put the 'output in dB' flag to true but let the user know so they can cahnge it in case.

---

## Step 8: Color composite Estimation

Creates an RGB image from coregistered or geocoded data, with customizable scale and exponent parameters to adjust color balance and contrast.
After an initial run, temporary color channels can be reused to quickly refine the RGB composite without reprocessing the original data by running **SARsToolsGenerateColorComposite** .

**Input**

- Multilooked, filtered SAR image

**Extension**

- \_geo image one, \_geo image two, \_coherence.dat

**Output**

- Create a folder in the output folder called `color_composite` to put the resulting files

**Important**

- If the operation type choosen is Unsigned Coherence Combination also called Interferometric Land Use (ILU)
  The coherence (1st input) and two Intensity images (2nd and 3rd input) must be provided as input. In the output RGB image (unsigned format) the Red channel is the coherence; the Green channel is the mean Intensity; the Blue channel is the Intensity difference (2nd - 3rd).
  R = coherence image
  G = average between backscatter image1 and image2
  B = absolute difference between backscatter image1 and image2 (the Blue channel stretch is improved)
  Call the generetated file \_ilu_rgb

If the operation type choosen is Multi-Temporal Coherence (MTC)
The following color combination is obtained: Red = input 1 (PWR Reference); Green = input 2 (PWR Secondary); Blue = input 3 (Coherence).
Call the generetated file \_mtc_rgb

**Note:** If the user doesn't specify an operation type, run this step twice, once for each operation type (ILU and MTC).

## Step 9: Classification

Generate a identifies changes based on the amplitude of two SAR images by running **SARscapeWF_Change_Detection_classification** .

**Input:**

- Ratio image
- Coherence image

**Extension:**

- \_ratio.dat
- - \_coherence.dat

**Output:**

- Create a folder in the output folder called `classification` to put the resulting files
- Classification map of changes \_change_detection.dat .

---

## Step 10: Classification Smoothing

Applies a spatial smoothing filter to a SAR change-detection classification map in order to reduce isolated pixels and noise, producing a cleaner and more homogeneous classification result by running **SARscapeClassificationSmoothing** .

**Input:**

- Classification map of changes

**Extension:**

- \_change_detection.dat

**Output:**

- Create a folder in the output folder called `classification_smoothing` to put the resulting files
- Smoothed classification map of changes \_filtered_change_detection.dat .

---

## Step 11: UPLOAD ON ENVI

Upload :

- The geocoded images (\_geo)
- \_change_detection_map.dat
- \_filtered_change_detection_map.dat
- \_coherence.dat
- \_ratio.dat
- \_ilu_rgb
- \_mtc_rgb

---
