---
name: sarscape-stereo-dem
description: Generate a geocoded digital elevation model (DEM) from SAR amplitude images using stereo matching (range shifts from amplitude cross-correlation), then color slice classification. Use for radar stereo elevation rather than interferometric phase. Requires SARscape.
compatibility: Requires ENVI with a visible UI (not headless), ENVI SARscape 6.3.1 or newer, and the SARscape Interferometry module.
metadata:
  tags: SAR
---

# OVERVIEW

This functionality enables the execution, in a single iteration, of all processing steps required to generate a geocoded digital elevation model (DEM) and a geocoded coherence image in the selected map reference system.
Only copolarized SAR data (VV or HH) are supported.

---

# REQUIREMENTS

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

- \_dem, \_cc_geo, \_precision, \_resolution, \_dem.shp

---

# KEY CONCEPTS

**Data Ingestion**  
Import SAR data into SARscape format, choose preferences, download a DEM if needed and cut it if a shape or .kml file is present.

**Stereo Matching Process**
This functionality estimates terrain elevation from two SAR amplitude images using a stereo-matching approach. The residual range shift between the acquisitions is measured through amplitude cross-correlation and converted into height using a reference DEM.

**Refinement and Re-flattening**
If a .xml file is given as input for the GCP file, this step removes residual shift ramps before height conversion and requires a Refinement GCP file.

**Shift to Height Conversion and Geocoding**
This step converts the calibrated range shift into terrain height and geocodes both the DEM and coherence image. Precision and resolution layers are also generated.

**Color Slide Classification**
Creates a classification raster by dividing raster values into threshold-based ranges and assigning colors to highlight different areas. By default, it generates 16 classes using the first 16 colors of the Rainbow color table.

**Upload results**  
Upload results on ENVI

---

# WORKFLOW

Execute steps 1 to 6. If a GCP .xml file is given as input, then run also step 3: Refinement and Re-flattening. Otherwise move to step 4: Shift to Height Conversion and Geocoding .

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

## Step 2: Stereo Matching Process

This functionality by running **SARsInSARMatchingStereoSAR** estimates elevation from SAR amplitude (intensity) data using a stereo-matching approach. The method measures the residual range shift between two SAR acquisitions after compensating for the known topography provided by a reference DEM. This residual shift is proportional to terrain height and is estimated through a pyramidal amplitude cross-correlation process, refined iteratively from coarse to fine resolution.

**Input:**

- SAR image

**Extension:**

- \_slc, \_pwr, \_gr

**Output:**

- Create a folder in the output folder called `stereo_matching_process` to put the resulting files
- Main outputs include the range shift map (\_dr), azimuth shift map (\_da), synthetic range and azimuth shifts (\_rg_sint, \_az_sint), the cross-correlation image (\_cc), the slant-range DEM (\_srdem), coregistration shift parameters (\_par, optional), multilooked reference and secondary SAR images (\_pwr), and orbital information (\_orb.sml). Optional shapefiles may also be produced: \_orbit_off.shp containing orbit-based shift estimates and fitted corrections, and \_winCC_off.shp containing intensity cross-correlation shift estimates together with correlation values. Some outputs are generated only when shift parameters are estimated. Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

---

## Step 3: Refinement and Re-flattening

If a .xml file is given as input for the GCP file, refine the result by running **SARsInSARRefinementAndReflattening** .

**Input:**
Coherence, the power of the reference and secondary image, the Shift file in range direction, synthetic shift file in range direction, Digital Elevation Model (DEM) in slantrange geometry, Refinement Ground Control Point (GCP) . Optional: Shift file in azimuth direction, synthetic shift file in azimuth direction

**Extension:**

- \_cc, \_pwr, \_ra, \_rg_sint, \_srdem, .xml Optional: \_da, \_az_sint

**Output:**

- Create a folder in the output folder called `refinement_reflattening` to put the resulting files
- Main outputs include the re-flattened range shift map (\_reflat_dr), the re-flattened synthetic range shift (\_reflat_rg_sint), the refined slant-range DEM (\_reflat_srdem, optional), orbital correction parameters (\_reflat.txt), and shapefiles containing the valid GCPs used during refinement (\_refinement.shp and \_refinement_geo.shp). Some outputs are generated only when a refinement method is selected. Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

---

## Step 4: Shift to Height Conversion and Geocoding

By running **SARsInSARPhaseToHeightStereo** the calibrated range shift is converted into terrain height, and the step geocodes the resulting DEM using a Range-Doppler approach. At the same time, the coherence image is geocoded into the selected map reference system. Additional precision and resolution layers are also generated to support quality assessment and data mosaicking.

**Input:**

- A coherence, Shift file in range direction, synthetic shift file in range direction, multilooked Reference and secondary Intensity data

**Extension:**

- \_cc, \_reflat_dr, \_reflat_rg_sint, \_pwr

**Output:**

- Create a folder in the output folder called `shift_height_conversion_geocoding` to put the resulting files
- Main outputs include the Digital Elevation Model (\_dem), the geocoded coherence image (\_cc_geo), and quality layers describing measurement precision (\_precision) and spatial resolution (\_resolution). An optional DEM shapefile (\_dem.shp) can also be generated. Detailed information on formats, units, and nomenclature is provided in the Data Format documentation.

**Notes:**
If step 3 (Refinement and Re-flattening) was not run since no GCP was inserted:

- always ask the user which height_LP_wavelet_size they want, provide the default one and if they say ok use that one or the specified one
- use \_dr and \_rg_sint as inputs
- allow_skip_refinement must be set to true

---

## Step 5: Color Slice Classification

This task creates a classification raster by thresholding on select data ranges and colors to highlight areas of a raster by running **ColorSliceClassification** . By default, 16 classes are generated with the first 16 colors of the 'Rainbow' color table.

**Input:**
The just created Digital Elevation Model

**Extension:**
-\_dem

**Output:**

- Create a folder in the output folder called `color_slice_classification` to put the resulting files
- an envi raster \_dem

---

## Step 6: UPLOAD ON ENVI

Upload if present:

- \_dem, the envi raster created in the previous step

---
