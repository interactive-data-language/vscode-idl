---
name: orthorectification-workflow
description: Remove terrain-induced distortions from satellite or aerial imagery using RPC (Rational Polynomial Coefficients) metadata. Use when imagery has RPC information and needs to be orthorectified.
metadata:
  tags: ENVI
---

## OVERVIEW

Remove terrain-induced distortions from satellite or aerial imagery using RPC (Rational Polynomial Coefficients) metadata.

## REQUIREMENTS

**CRITICAL**: Input image MUST have RPC spatial reference metadata. Verify using query-dataset-with-envi tool before proceeding.

**Optional Data**:

- Digital Elevation Model (DEM) for terrain correction (recommended)
- Reference image for simultaneous registration and orthorectification

## KEY CONCEPTS

**RPC Orthorectification**: Uses sensor geometry models (RPCs) to map image pixels to ground coordinates, correcting for terrain displacement.

**With vs. Without DEM**:

- **With DEM**: Corrects for terrain-induced distortions (mountains, valleys)
- **Without DEM**: Basic orthorectification assuming flat terrain

**Reference Image Method**: Combines orthorectification and registration in one step when aligning to existing imagery.

## WORKFLOW

### Step 1: Verify RPC Metadata

Confirm image has required spatial reference information using **IDL for VSCode/query-dataset-with-envi** tool to check for RPC metadata in image file.

### Step 2: Choose Orthorectification Method

Select appropriate tool based on available data and requirements.

**For standard orthorectification**, run **RPCOrthorectification**.

**Notes:**

- Include DEM for terrain correction
- Omit DEM for basic flat-terrain orthorectification
- Use when processing single image without need to match existing reference imagery

**For orthorectification with registration**, run **RPCOrthorectificationUsingReferenceImage**.

**Notes:**

- Requires reference image to match
- Include DEM for best results
- Use when aligning orthorectified output to existing reference imagery simultaneously
