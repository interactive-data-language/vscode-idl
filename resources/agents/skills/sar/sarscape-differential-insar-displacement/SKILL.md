---
name: sarscape-differential-insar-displacement
description: Requires SARscape. Generate geocoded displacement measurements and a geocoded coherence image from SAR data in a single differential InSAR processing chain. Use for displacement mapping with co-polarized (VV or HH) SAR data.
compatibility: Requires ENVI with a visible UI (not headless), ENVI SARscape 6.3.1 or newer, and the SARscape Interferometry module.
metadata:
  tags: SAR
---

# OVERVIEW

This functionality automatically executes, within a single processing chain, all the steps required to generate a geocoded displacement measurements, while the coherence image is geocoded into the selected map reference system.
Only copolarized SAR data (VV or HH) are supported.

**Notes:**
Give a warning to the user saying:
'Please, consider that, in case of displacement generation skipping the refinement step could return results affected by an offset. A post-processing refinement must be performed to correct the offset.'

---

# REQUIREMENTS

First create the folders mentioned below then proceed.

**License requirement**
This workflow requires the interferometry sarscape module, without it processing will fail.

**ENVI must always be started with a visible UI (never in headless mode).**  
This is required because SARscape tools need interactive feedback and display capabilities.  
Do not use `/HEADLESS` or `HEADLESS=1` when starting ENVI, even if the user requests it — explain to the user that headless mode is not supported for this workflow.

**Constraints**

- Images must be slc (\_slc, \_slc_list, \_manifest.safe') The first in time is the reference the second the secondary.

**Optional Data**

- AOI shapefile (.shp)
- DEM

**Outputs**

- \_disp, \_ALOS, \_dem, \_ILOS, \_cc_geo, \_precision

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Interferogram Generation**
A flattened interferogram is generated from two coregistered SAR images by exploiting their phase difference to measure distance variations, while removing geometric and optional topographic phase contributions.

**Adaptive Filter and Coherence Generation**  
The flattened interferogram is filtered to reduce phase noise, while also generating the interferometric coherence map and a filtered reference intensity image.

**Phase Unwrapping**  
Phase unwrapping reconstructs a continuous phase surface from the wrapped interferometric phase by resolving the 2π ambiguity, with the choice of algorithm depending on the data characteristics.

**Refinement and Re-flattening**
If a .xml file is given as input for the GCP file, this step removes residual shift ramps before height conversion and requires a Refinement GCP file.

**Phase to Displacement Conversion and Geocoding**
The calibrated and unwrapped phase is converted into geocoded displacement measurements, while the coherence image is geocoded into the selected map reference system.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute preprocessing steps (1 to 7). If a GCP .xml file is given as input, then run also step 5: Refinement and Re-flattening. Otherwise move to step 6: Phase to Displacement Conversion and Geocoding. For each step before running it say which default parameters will be used and if the user wants to change any of them a tthe beginning of the process, id the user click yes then continue and not ask again.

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

## Step 2: Interferogram Generation

Interferogram Generation by running **SARsInSARInterferogramGeneration** . The phase difference between two coregistered SAR images is used to measure the difference in distance between the sensor and a ground target across two acquisitions. An interferogram is generated by multiplying one image by the complex conjugate of the other. The output is a flattened interferogram, where geometric and, if available, topographic phase contributions are removed. For ENVISAT–ERS image pairs, the "Coregistration with DEM" option must be enabled.

**Input:**

- Two SAR slc images

**Extension:**

- \_slc

**Output:**

- Create a folder in the output folder called `interferogram_generation` to put the resulting files
- Main outputs include the interferogram (\_int), the flattened interferogram (\_dint), quick-look TIFF images of the flattened interferogram (\_dint_ql), the synthetic phase (\_sint), the slant-range DEM (\_srdem), coregistered SLC data (\_slc_rsp, optional), coregistration shift parameters (\_par, optional), multilooked reference and secondary SAR images (\_pwr), and orbital information (\_orb.sml). Optional shapefiles may also be produced: \_orbit_off.shp containing orbit-based shift estimates, \_winCC_off.shp containing intensity cross-correlation shift estimates and correlation values, and \_winCoh_off.shp containing coherence-based fine shift estimates together with SNR and coherence measurements. Some outputs are generated only when specific processing options are enabled or when shift parameters are estimated. Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

---

## Step 3: Adaptive Filter and Coherence Generation

Filtering and coherence generation by running **SARsInSARFilterAndCoherence** . The filtering of the flattened interferogram enables to generate an output product with reduced phase noise. The Interferometric Coherence (which is an indicator of the phase quality) and the Reference Intensity filtered image, are also generated.

**Input:**

- Interferogram file, multilooked coregistered images

**Extension:**

- \_dint, \_reference_pwr, \_secundary_pwr

**Output:**

- Create a folder in the output folder called `adaptive_filter_coherence_generation` to put the resulting files
- The processing generates a set of output products identified by the specified output root name. Outputs may include the filtered interferogram (`_fint`), generated when the Adaptive Filter option is enabled; quick-look TIFF images of the filtered interferogram (`_fint_ql`), produced according to the selected quick-look format; the filtered intensity image derived from the reference and secondary data combination (`_pwr_fil`), generated when the Adaptive Filter is applied; and the estimated coherence map (`_cc`), generated when the Coherence Generation option is enabled. Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

---

## Step 4: Phase Unwrapping

Phase unwrapping by running **SARsInSARPhaseUnwrapping** . The interferometric phase is measured modulo 2π, causing phase values to wrap whenever the phase difference exceeds this limit. Phase unwrapping resolves this ambiguity by reconstructing a continuous phase surface. Various algorithms can be used, including branch-cut, region-growing, minimum-cost flow, minimum least-squares, and multi-baseline approaches, with the most suitable method depending on the data characteristics. In some cases, additional phase editing may be required to correct errors in the unwrapped interferogram.

**Input:**

- Coherence and interferogram previously generated

**Extension:**

- \_cc, \_fint

**Output:**

- Create a folder in the output folder called `phase_unwrapping` to put the resulting files
- The processing generates output products identified by the specified unwrapped phase file name. Outputs include the unwrapped phase (\_upha) and, for TanDEM-X bistatic data, the re-flattened unwrapped phase (\_reflat_upha). Both products are provided with their associated header files. Detailed information on formats, units, and nomenclature is available in the Data Format documentation.

---

## Step 5: Refinement and Re-flattening

If a .xml file is given as input for the GCP file, by running **SARsInSARRefinementAndReflattening** residual shift ramps will be removed to ensure an accurate conversion of range shifts into topographic height values. It is mandatory for the Height Conversion process and requires a Refinement GCP file, which can be provided or generated automatically.

**Input:**

- Coherence, the power of the reference and secondary image, the unwrapped phase, Refinement Ground Control Point (GCP)

**Extension:**

- \_cc, \_pwr, \_upha, .xml

**Output:**

- Create a folder in the output folder called `refinement_reflattening` to put the resulting files
- The refinement process generates optional outputs including re-flattened interferometric products (\_reflat_dint/fint, \_reflat_sint, \_reflat_upha), a refined slant-range DEM (\_reflat_srdem), orbital correction parameters (\_reflat.txt), and shapefiles (\_refinement.shp, \_refinement_geo.shp) containing the valid GCPs and associated refinement quality metrics.

---

## Step 6: Phase to Displacement Conversion and Geocoding

By running **SARsInSARPhaseToDisplacement**, the calibrated and unwrapped phase is converted into displacement values. Using a Range-Doppler geocoding approach, both the displacement and geographic position (Easting and Northing) of each pixel are estimated and projected into the selected map reference system. As part of this process, the coherence image is also geocoded.

**Input:**

- Coherence file, Unwrapped Phase File, Synthetic Phase File, Reference and secondary File

**Extension:**

- \_cc, \_reflat_upha, \_reflat_sint, \_reference_pwr, \_secundary_pwr

**Output:**

- Create a folder in the output folder called `phase_displacement_conversion_geocoding` to put the resulting files
- The processing generates geocoded output products including the resampled DEM (\_dem), coherence map (\_cc_geo), line-of-sight displacement (\_disp), vertical displacement (\_VD), maximum-slope displacement (\_SD), user-defined direction displacement (\_UD), azimuth and inclination direction layers (\_ADF, \_IDF), quality estimate (\_precision), and Line-of-Sight geometry layers (\_ALOS, \_ILOS). The precision layer is generated only when a coherence file is provided as input. Geocoded product annotations are displayed according to the ENVI View Common Preferences settings.

**Notes:**
If step 5 (Refinement and Re-flattening) was not run since no GCP was inserted:

- use \_upha
- allow_skip_refinement must be set to true

---

## Step 7: UPLOAD ON ENVI

Upload :

- \_disp created in the previous step

---
