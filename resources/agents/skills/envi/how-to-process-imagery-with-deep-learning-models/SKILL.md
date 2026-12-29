---
name: how-to-process-imagery-with-deep-learning-models
description: Apply pretrained ONNX deep learning models to imagery for classification or object detection. Use when a user wants to run an existing deep learning model on a raster.
metadata:
  tags: ENVI
---

## OVERVIEW

Apply pretrained deep learning ONNX models to imagery for classification or object detection.

## REQUIREMENTS

**Required Data**:

- Input raster
- ENVI-configured ONNX model (file extension: **.envi.onnx**)

**CRITICAL**: Model must be configured for ENVI. Standard ONNX models need configuration before use.

## KEY CONCEPTS

**Model Types**: ENVI supports three deep learning approaches:

- **Pixel/Segmentation**: Classifies each pixel (e.g., land cover mapping)
- **Object Detection**: Identifies and locates discrete objects with bounding boxes
- **Grid**: Detects regions of an image where targets are located.

**Optimized Models**: Some workflows use paired grid+pixel or grid+object models for faster processing of large areas through tipping and cueing.

## WORKFLOW

### Step 1: Query Model Metadata

Determine model type and requirements using **IDL for VSCode/query-dataset-with-envi** tool with the .envi.onnx file path.

### Step 2: Run Appropriate Classification Tool

Select tool based on model type from Step 1.

**For pixel/segmentation models**, run **DeepLearningPixelClassification**.

**For object detection models**, run **DeepLearningObjectClassification**.

**For grid models**, run **DeepLearningGridClassification**.

**For optimized paired models**, run **DeepLearningOptimizedPixelClassification** (grid + pixel) or **DeepLearningOptimizedObjectClassification** (grid + object).
