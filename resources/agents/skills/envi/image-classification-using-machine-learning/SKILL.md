---
name: image-classification-using-machine-learning
description: Classify imagery into thematic categories by training a machine learning model on labeled ROI samples. Use for land cover mapping or feature identification when a user has, or can create, training samples.
metadata:
  tags: ENVI
---

## OVERVIEW

Classify imagery into thematic categories using machine learning. Train models with labeled ROI samples for land cover mapping or feature identification.

## REQUIREMENTS

**CRITICAL**: ENVI Machine Learning module must be installed. If not available, direct user to download free from: http://portal.nv5geospatialsoftware.com/

**Required Data**:

- Input raster image
- ENVI ROI file(s) with training samples for each class

**Data Best Practices**:

- Radiometric calibration NOT required - ML adapts to data characteristics
- Collect 50-100+ pixels per class
- Distribute ROIs throughout image to capture spectral variability
- User should save ROIs to disk before proceeding with training

**Background Class Guidelines**:

- Required when classifying specific targets (e.g., "Water", "Urban") - create "Background" for all other pixels
- Optional for complete land cover (10+ classes covering entire scene)

## KEY CONCEPTS

**Radiometric Flexibility**: ML models learn from raw pixel values and, for a single image, do not require calibration. (Stil a recommended step, but not critical).

**Model Reusability**: Trained models apply to other images with same sensor, calibration levels, similar characteristics, and identical band count.

**Performance Assessment**: Use OOB_SCORE and confusion matrix from model metadata to validate results.

## WORKFLOW

Execute steps 1-4 in order. Steps 5-7 are optional enhancements.

If a user does not have ENVI ROIs already, prompt them to create in ENVI, then save to disk and provide the location.

### Step 1: Normalization Statistics

Calculate min/max values for proper model training by running **NormalizationStatistics**.

### Step 2: Extract Training Data

Convert ROI labels into training dataset by running **MLTrainingDataFromROIs**.

**Notes:**

- Use BACKGROUND_LABELS parameter to exclude "other" categories if classifying specific targets

### Step 3: Train Model

Build classification model from training data by running **TrainRandomForest**.

**Notes:**

- **TrainExtraTrees** and **TrainRandomForest** are preferred ML models to use
- Additional models available when user requests: **TrainLinearSVM**, **TrainRBFSVM**, **TrainKNeighbors**, **TrainNaiveBayes**

### Step 4: Classify Image

Apply trained model to entire image by running **MachineLearningClassification**.

### Step 5: Post-Processing (Optional)

Reduce noise and improve classification quality by running one or more tools:

**Notes:**

- **ClassificationSmoothing**: Remove salt-and-pepper speckle
- **ClassificationSieving**: Remove small isolated regions
- **ClassificationAggregation**: Merge small adjacent regions

### Step 6: Vector Export (Optional)

Convert raster to vector format by running **ClassificationToShapefile**.

### Step 7: Accuracy Assessment (Optional)

Evaluate classification performance using independent validation data by running **MachineLearningEvaluateClassifier**.

**Notes:**

- Requires separate image file and ROIs, Validation ROIs must differ from training ROIs
- Training and evaluation: Run **MLTrainingDataFromROIs** using normalization stats from earlier, run **MachineLearningEvaluateClassifier** with extracted pixels and generated model.
