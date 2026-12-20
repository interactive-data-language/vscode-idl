---
name: generic-change-detection-workflow
description: Detect changes between two time-period images using spectral differencing, after radiometric calibration and co-registration. Use when a user wants to find what changed between two images with spectral indices or spectral angle differences.
metadata:
  tags: ENVI
---

## OVERVIEW

Detect changes between two time-period images using spectral differencing. This workflow ensures radiometric and geometric consistency before calculating changes.

## REQUIREMENTS

**Required Data**:

- Two raster images from different time periods (same geographic area)
- Images should be from similar sensors or converted to comparable units

**Data Best Practices**:

- Images should have temporal separation appropriate for expected change type
- Minimize seasonal differences that could cause false detections
- Use radiometrically calibrated data when possible

**Outputs**:

- The difference/change image should be displayed along with other final outputs

## KEY CONCEPTS

**Radiometric Consistency**: Pixel values must represent the same physical quantity (reflectance) so detected changes are real, not artifacts of lighting or atmospheric conditions.

**Geometric Alignment**: Misalignment is the #1 cause of false change detection. Sub-pixel accuracy is critical for reliable results.

**Spectral Angle Difference**: To detect overall change between images

**Spectral Indices**: Using derived indices (NDVI, burn indices) can highlight specific change types better than raw bands.

## WORKFLOW

Execute steps 1-4 in order. Steps 5-6 are optional enhancements.

### Step 1: Radiometric Calibration (Optional)

Ensure pixel values are comparable between time periods by running **RadiometricCalibration** on both images to convert to Top-of-Atmosphere (TOA) Reflectance.

**Notes:**

- Skip this step if data has already been calibrated. You may need to ask the user about this.
- For better results, run **QUAC** or **FLAASH** for atmospheric correction to Surface Reflectance
- If atmospheric correction unavailable, run **RadiometricNormalization** using one image as reference to adjust gains/offsets of the second image

### Step 2: Geometric Co-registration (Optional)

Align pixels between images to prevent misalignment artifacts.

**Notes:**

- Check if images are already co-registered. You may need to ask the user about this.
- If not, run **GenerateTiePointsByCrossCorrelation**, then **FilterTiePointsByGlobalTransform**, then **ImageToImageRegistration**
- For RPC-based imagery with DEM: Run **RPCOrthorectification** on first image, then **RPCOrthorectificationUsingReferenceImage** on second image

### Step 3: Image Intersection

Align images to identical spatial extent and resolution by running **ImageIntersection**.

### Step 4: Calculate Change

Use your best judgement on which change detection method below to use. Or ask the user for their desired approach.

#### Option 1: Spectral Index Change

When: If a feature that changes is accentuated by a spectral index, use this approach. Prone to false positives if selected spectral index also detects other features.

Run **QuerySpectralIndices** on both images to make sure that the same index can be used for each

Run **SpectralIndex** on both images to create indices highlighting features of interest, then run **ImageBandDifference** to calculate difference between index images, then run **AutoChangeThresholdClassification** to automatically threshold differences into Change/No Change classes.

#### Option 2: Overall Spectral Change

When: If user wants a representation of overall difference between images using all bands available.

Run **SAMImageDifference** to detect overall spectral difference via spectral angle

For overall spectral change, the workflow should likely stop here.

**Notes:**

- Both images need the same number of bands. If different number of bands, pick those closest to one another.

### Step 5: Quantify Change (Optional)

Your goal is to quantify change for the result you just generated. Some results require users to inspect and determine thresholds visually.

**Notes:**

- **AutoChangeThresholdClassification** is used to automatically determine change thresholds, usually misses changes.
- **ChangeThresholdClassification** works with manually set thresholds. You can determine significant thresholds with logic based on what spectral indices return. Or ask the user for input.
- CRITICAL: If you used **SAMImageDifference**, set decrease thresholds to -0.1 so they never appear (you only get magnitude, not direction of change with this approach)

### Step 6: Post-Processing (Optional)

Reduce salt-and-pepper noise for cleaner change polygons by running **ClassificationSmoothing**.

### Step 7: Vector Export (Optional)

Convert raster results to vector format by running **ClassificationToShapefile**.
