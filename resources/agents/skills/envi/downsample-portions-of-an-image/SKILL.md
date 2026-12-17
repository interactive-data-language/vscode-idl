---
name: downsample-portions-of-an-image
description: Selectively downsample specific regions of a raster while keeping native resolution elsewhere, for example to obscure sensitive areas like military bases. Use when a user wants to hide or reduce the detail of parts of an image.
metadata:
  tags: ENVI
---

## OVERVIEW

Selectively downsample specific regions of a raster while preserving native resolution in other areas. Used to obscure areas in imagery that are sensitive (like military bases).

This workflow downsamples targeted regions to a coarser resolution, resamples them back to native dimensions, applies a mask to isolate the regions, then mosaics the result with the original image.

## REQUIREMENTS

**Required Data**:

- Input raster (any spatial resolution and dimensions)
- Mask definition: ROI, vector, or raster mask identifying regions to downsample

**Data Best Practices**:

- Ensure mask covers only the regions that need downsampling
- Original raster should have valid spatial reference metadata
- Vector masks should be in the same coordinate system as the raster

## KEY CONCEPTS

**Selective Processing**: Only specific regions are downsampled, allowing you to reduce detail in areas of less interest while maintaining full resolution elsewhere. This is useful for data reduction, privacy masking, or focusing analysis on specific features.

**Resampling Method**: Nearest neighbor resampling preserves the "blocky" downsampled appearance when returning to native resolution. Other methods (bilinear, cubic) would smooth the result.

**Mosaic Order**: The masked downsampled raster must be placed first in the mosaic so its pixels take precedence over the original image in the target regions.

## WORKFLOW

Execute these steps in order.

### Step 1: Query Dataset Metadata (Optional)

Query the dataset with ENVI via the MCP tool "query-dataset-with-envi"

**Notes:**

- If you already know the raster dimensions and pixel size, skip this step

### Step 2: Downsample to Target Resolution

Resample the entire raster to the desired coarse resolution by running **DimensionsResampleRaster** or **PixelScaleResampleRaster**.

**Notes:**

- Use **PixelScaleResampleRaster** if you want to specify a scale factor (e.g., 0.5 for half resolution)
- Use **DimensionsResampleRaster** if you want to specify exact output dimensions
- Use nearest neighbor for resampling method to obscure our regions

### Step 3: Resample Back to Native Resolution

Upsample the downsampled raster back to the original dimensions by running **DimensionsResampleRaster** with resampling set to 'Nearest Neighbor'.

**Notes:**

- Output dimensions must match the original raster exactly
- Nearest neighbor preserves the pixelated/blocky appearance of downsampled data
- Alternative resampling: **BilinearResampleRaster** or **CubicConvolutionResampleRaster** (will smooth the result)

### Step 4: Create and Apply Mask

Define which pixels should be replaced with downsampled data. The approach depends on your mask source:

#### Option 1: Vector to ROI to Mask

When: Starting with a vector shapefile defining regions to downsample.

Run **VectorRecordsToROI** to convert vector geometry to an ROI, then run **ROIMaskRaster** to apply the ROI as a mask to the resampled raster from step 3.

#### Option 2: Direct ROI Mask

When: You already have an ROI defining regions to downsample.

Run **ROIMaskRaster** to apply the ROI as a mask to the resampled raster from step 3.

#### Option 3: Raster Mask

When: You have a binary or classification raster defining regions to downsample.

Run **MaskRaster** to apply the mask raster to the resampled raster from step 3.

**Notes:**

- Ensure masks are in the same coordinate system and dimensions as the raster
  If not, you may need to run image intersection before masking and then run again before step 5
- Masked pixels will show the downsampled data; unmasked areas will be transparent

### Step 5: Mosaic with Original Image

Combine the masked downsampled raster with the original by running **BuildMosaicRaster**.

**Notes:**

- **CRITICAL**: The masked downsampled raster (from step 4) MUST be listed first in the input rasters array
- This ensures downsampled pixels take precedence in overlapping regions
- Transparent areas in the masked raster will show through to the original image
- Output will have the same dimensions and spatial reference as the original raster
