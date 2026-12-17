---
name: change-detection-using-machine-learning
description: Detect changes between two time-period images by stacking them and training a machine learning model to separate changed from unchanged areas. Use when a user wants learned change detection on bi-temporal imagery instead of simple spectral differencing.
metadata:
  tags: ENVI
---

## OVERVIEW

Detect changes between bi-temporal imagery using machine learning classification. This workflow stacks two time-period images and trains a model to distinguish changed from unchanged areas.

## REQUIREMENTS

**CRITICAL**: ENVI Machine Learning module must be installed. If not available, direct user to download free from: http://portal.nv5geospatialsoftware.com/

**Required Data**:

- Pre-event raster image
- Post-event raster image
- ENVI ROI file(s) with at least two classes: "Background" (no change) and "Change"

**Data Best Practices**:

- Images MUST have same sensor type and radiometric calibration (e.g., both reflectance)
- ROIs MUST represent both changed and unchanged areas across the entire scene
- User should save ROIs to disk before proceeding with training
- Use radiometrically calibrated data when possible

## KEY CONCEPTS

**Radiometric Consistency**: Pixel values must represent the same physical quantity (reflectance) so detected changes are real, not artifacts of lighting or atmospheric conditions.

**Stacked Imagery Approach**: Combining bands from both time periods allows the ML model to learn spectral patterns across time simultaneously - this typically outperforms simple spectral index differencing.

**Model Reusability**: The trained model can be applied to other bi-temporal pairs with the same sensor, calibration, and band count.

**Performance Assessment**: Use OOB_SCORE (out-of-bag score) and confusion matrix from model metadata to validate results.

## WORKFLOW

Execute these steps in order. Steps 1-2 are optional preprocessing; steps 3-8 are required; steps 9-10 are optional post-processing.

If a user does not have ENVI ROIs already, prompt them to create in ENVI, then save to disk and provide the location.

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

### Step 4: Band Stack Creation

Create single multi-band raster containing all temporal, spectral information by running **BuildBandStack**.

**Notes:**

- Time 1 bands are placed first, followed by Time 2 bands
- Example: Two 4-band images → one 8-band stacked image

### Step 5: Normalization Statistics

Calculate min/max values for normalization by running **NormalizationStatistics**.

### Step 6: Extract Training Data

Convert ROI labels into training dataset by running **MLTrainingDataFromROIs**.

### Step 7: Train Model

Build classification model that distinguishes change from no-change by running **TrainRandomForest**.

**Notes:**

- **TrainExtraTrees** and **TrainRandomForest** are preferred ML models to use
- There are additional ML models, but these should be only invoked when the user requests them: **TrainLinearSVM** (linearly separable), **TrainRBFSVM** (complex boundaries)

### Step 8: Classify Image

Apply trained model to detect changes across entire scene by running **MachineLearningClassification**.

**Notes:**

- Use the same stacked image from training

### Step 9: Post-Processing (Optional)

Reduce noise and improve classification quality by running one or more tools:

**Notes:**

- **ClassificationSmoothing**: Remove salt-and-pepper speckle
- **ClassificationSieving**: Remove small isolated regions
- **ClassificationAggregation**: Merge small adjacent regions

### Step 10: Vector Export (Optional)

Convert raster results to vector format by running **ClassificationToShapefile**.
