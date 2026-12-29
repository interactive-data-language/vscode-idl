---
name: understanding-dataset-index
description: Explains how to use dataset indices and dehydrated datasets to access a specific dataset when a file contains multiple images or ROIs, like NITF, Sentinel-2, or HDF. Use when query-dataset-with-envi returns more than one dataset for a file.
metadata:
  tags: ENVI
---

## OVERVIEW

Understand and use dataset indices to access specific datasets when files contain multiple images or ROIs.

## KEY CONCEPTS

**Multiple Datasets in One File**: Many file formats (NITF, Sentinel-2, HDF) contain multiple datasets at different resolutions or representing different products. Dataset index allows selection of a specific dataset from these multi-dataset files.

**Zero-Based Indexing**: Dataset indices use zero-based numbering (first dataset = 0, second = 1, etc.).

## WORKFLOW

### Step 1: Query the Dataset

Discover what datasets exist in a file and their properties using MCP tool **IDL for VSCode/query-dataset-with-envi** with the file path.

### Step 2: Select the Dataset

Identify which dataset to use from multi-dataset file.

**Using Dehydrated Form (Recommended)**: Each element in the query response includes a **dataset** key containing the dehydrated form. Use this dehydrated dataset directly with ENVI tools without specifying dataset_index manually.

**Using Array Index**: If response contains multiple matches, specify the zero-based index of the desired dataset. Pass this index as **dataset_index** parameter when opening the file.

**Notes:**

- If query returns 3 datasets and you want the second one, use dataset_index = 1
