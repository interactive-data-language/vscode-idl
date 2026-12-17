---
name: sarscape-amplitude-tracking
description: Requires SARscape. Estimate surface displacement from SAR amplitude (intensity) data in a single processing chain using amplitude matching, refinement and re-flattening, and conversion of shifts to geocoded displacement. Use when a user wants displacement from amplitude tracking with co-polarized (VV or HH) SAR data.
compatibility: Requires ENVI with a visible UI (not headless), ENVI SARscape 6.3.1 or newer, and the SARscape Interferometry module.
metadata:
  tags: SAR
---

# OVERVIEW

This functionality automatically executes, within a single processing chain, all the steps required to estimate a the displacement by means of the amplitude (intensity) data.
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

- The first in time is the reference the second the secondary.

**Optional Data**

- AOI shapefile (.shp)
- DEM

**Outputs**

- \_disp, \_az_disp , \_ALOS, \_az_ALOS, \_ILOS, \_az_ILOS, \_cc_geo, \_dem, \_precision, \_cc, \_reflat_dr, \_reflat_da etc..

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Amplitude Matching Process**
This functionality estimates scene displacement between two SAR acquisitions by measuring residual geometric shifts through coherence and amplitude cross-correlation techniques.

**Refinement and Re-flattening**
If a .xml file is given as input for the GCP file, this step removes residual shift ramps before displacement conversion and requires a Refinement GCP file.

**Shift to Displacement Conversion and Geocoding**
The refined range and azimuth shifts are converted into geocoded displacement measurements, while the coherence image is geocoded into the selected map reference system.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute steps 1 to 5. If a GCP .xml file is given as input, then run also step 3: Refinement and Re-flattening. Otherwise move to step 4: Shift to Displacement Conversion and Geocoding.
If the image is already imported you must ask the user which preferences to use. For each step before running it say which default parameters will be used and if the user wants to change any of them a tthe beginning of the process, id the user click yes then continue and not ask again.

## Step 1: Data Ingestion

This tool imports and choose preferences by running **SARscapeDataIngestion**, avoiding repeated operations and accelerating the workflow. It also allows the required reference DEM to be imported or downloaded in advance.

The original SAR slant-range data is displayed in lat-lon geometry using pseudo-geocoding based on the image corner positions. This is intended for visualization only and does not provide precise image geolocation. If Sentinel 1 or Saocom image is used, a .zip is allowed as input, otherwise the folder must be unzipped before the import.

**Input:**

- SAR images

**Extension:**

- .sml, .safe, .xml, .N1, .h5, .ntf, .nitf, etc.
- .zip only if Sentinel 1 or Saocom s

**Output:**

- Create a folder in the output folder called 'import' to put the resulting files
- Imported SAR dataset

**Notes:**

- Input must come from a single sensor
- Optional AOI can be used to reduce processing (.shp, .kml, .kmz) must be inserted in Spatial Subset parameter
- Ask the user which setting to use for DEM Option showing visually all the possibilities. If Use Input DEM is choosen then ask the path of the DEM to the user and insert it in Input DEM parameter. If the user chooses No Use DEM continue.

---

## Step 2: Amplitude Matching Process

This functionality, by running **SARsInSARMatchingAtSAR**, estimates scene displacement between two SAR acquisitions by measuring geometric shifts caused by ground motion. The displacement is derived through a coregistration process based on coherence and amplitude cross-correlation, optimized using a reference DEM. The resulting shifts are provided in the satellite viewing (\_dr) and flight (\_da) directions and can be further geocoded into displacement maps.

**Input:**

- SAR image

**Extension:**

- \_slc

**Output:**

- Create a folder in the output folder called `amplitude_matching_process` to put the resulting files
- Main outputs include the range and azimuth shift maps (\_dr, \_da), synthetic shifts (\_rg_sint, \_az_sint), coherence (\_coh) and cross-correlation (\_cc) images, the slant-range DEM (\_srdem), coregistration shift parameters (\_par, optional), multilooked SAR images (\_pwr), and orbital information (\_orb.sml). Optional shapefiles may also be produced: \_orbit_off.shp containing orbit-based shift estimates, \_winCC_off.shp containing intensity cross-correlation shift estimates and correlation values, and \_winCoh_off.shp containing coherence-based fine shift estimates together with SNR and coherence measurements. Some outputs are generated only when shift parameters are estimated. Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

---

## Step 3: Refinement and Re-flattening

If a .xml file is given as input for the GCP file, refine the result by running **SARsInSARRefinementAndReflattening** .

**Input:**
Coherence, the power of the reference and secondary image, the Shift file in range direction, Shift file in azimuth direction, synthetic shift file in range direction, synthetic shift file in azimuth direction, Digital Elevation Model (DEM) in slantrange geometry, Refinement Ground Control Point (GCP) .

**Extension:**

- \_cc, \_pwr, \_ra, \_rg_sint, \_srdem, .xml, \_dr, \_da, \_az_sint

**Output:**

- Create a folder in the output folder called `refinement_reflattening` to put the resulting files
- Main outputs include the re-flattened range shift map (\_reflat_dr), the re-flattened synthetic range shift (\_reflat_rg_sint), the refined slant-range DEM (\_reflat_srdem, optional), orbital correction parameters (\_reflat.txt), and shapefiles containing the valid GCPs used during refinement (\_refinement.shp and \_refinement_geo.shp). Some outputs are generated only when a refinement method is selected. Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

---

## Step 4: Shift to Displacement Conversion and Geocoding

By running **SARsInSARPhaseToDisplacementAmplTrack**, the refined range and azimuth shifts are converted into geocoded displacement measurements using a Range-Doppler approach. The displacement can be projected along different directions, including satellite viewing, flight, vertical, slope, or user-defined directions. The coherence image is geocoded simultaneously, with optional precision layers for quality assessment.

**Input:**

- A coherence, Shift file in range direction, Shift file in azimuth direction

**Extension:**

- \_cc, \_reflat_dr, \_reflat_da

**Output:**

- Create a folder in the output folder called `shift_displacement_conversion_geocoding` to put the resulting files
- Main outputs include geocoded displacement maps in the satellite viewing and flight directions (\_dr_disp, \_da_disp), coherence maps (\_dr_disp_cc_geo, \_da_disp_cc_geo), vertical ( \_VD), slope-parallel (\_SD), and user-defined direction (\_UD) displacement products, together with slope direction and inclination layers (\_ADF, \_IDF). Additional outputs include quality estimates (\_dr_precision, \_da_precision, optional), LOS and flight-direction geometry layers (\_dr_disp_ALOS, \_da_disp_ALOS, \_dr_disp_ILOS, \_da_disp_ILOS), and the resampled DEM (\_dem). Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

**Notes:**
If step 4 was not run since no GCP was inserted:

- use \_dr and \_da as inputs
- allow_skip_refinement must be set to true

---

## Step 5: UPLOAD ON ENVI

Upload :

- \_disp, \_az_disp created in the previous step

---
