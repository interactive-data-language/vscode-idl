---
name: save-envi-skill
description: 'Save an ENVI processing workflow as a skill (tagged "ENVI", or "SAR" for SARscape) that agents can reuse with new datasets. Use when a user wants to keep, share, or re-run the steps they used to solve an image processing problem with ENVI.'
---

Your goal is to summarize an ENVI processing workflow for a user so that an agent can replicate the processing steps with new datasets.

ENVI skills are regular skills with the "ENVI" tag, or the "SAR" tag instead when they need SARscape. They are not in the default "list-skills" response and are never listed together, agents find them with `list-skills` and the tags `["ENVI"]` or `["SAR"]`, and load them with `get-skill`.

## SKILL CONTENT PATTERN

When creating the skill instructions, follow these LLM instruction best practices:

**Structure Requirements**:

- Use hierarchical markdown headers (##, ###)
- Organize as: OVERVIEW → REQUIREMENTS → KEY CONCEPTS → WORKFLOW
- Put critical requirements and constraints at the top
- Use consistent step format: Step name → Action with tool → Brief notes

**Language Style**:

- Use directive language: "MUST", "CRITICAL", "Required"
- Bold tool names and required parameters
- Explicitly label optional steps and parameters
- Use numbered steps with clear action verbs

**Content Guidelines**:

- Front-load prerequisites and data requirements
- Include practical examples where helpful
- Note dependencies between steps
- Explain WHY when the rationale isn't obvious
- Be concise but complete - avoid unnecessary elaboration

## CREATION STEPS

1. Choose a name for the skill.

Names are short and describe the workflow. Use only lower-case letters, numbers, and single hyphens, with a maximum of 64 characters (for example `image-registration`). Skills that need SARscape start with `sarscape-`.

2. Write a description (up to 1024 characters) that says what the skill does and when to use it. This is what agents read in `list-skills` to decide if the skill is relevant, so include the type of data and the problem it solves. Start with "Requires SARscape." for SARscape skills.

3. Compose the instructions following the content pattern above. Do NOT include frontmatter, `save-skill` adds it for you.

**DON'T** add details for how steps connect together (parameters are looked up with `get-envi-tool-parameters` when the skill is used)

**DO** keep the step descriptions short and concise

4. Show the name, description, and content to the user, then save it with `save-skill`:

- **name**: the name from step 1. Names must be unique, if the name exists, ask for a different one.
- **description**: the description from step 2
- **content**: the instructions from step 3
- **tags**: `["ENVI"]`, or `["SAR"]` (not `"ENVI"`) when the workflow needs SARscape

Here is an example of the content used for image registration:

```markdown
## OVERVIEW

Align two images to one another by finding matching features and warping one image to match the other.

## REQUIREMENTS

**Required Data**:

- Base image (reference with accurate georeferencing)
- Warp image (image to be corrected/aligned)

**Data Best Practices**:

- Base image should have higher quality georeferencing (e.g., orthophoto, standard projection)
- Images should have overlapping coverage area
- Images should contain identifiable common features

## KEY CONCEPTS

**Base vs. Warp**: The base image is the "truth" reference. The warp image gets resampled to match the base image's coordinate system and pixel grid.

**Tie Points**: Matching pixel locations between images. Automated methods find hundreds of candidates, but filtering is critical to remove false matches.

**Transform Types**: Different geometric corrections suit different distortion types:

- **RST (Rotation, Scale, Translation)**: Simple shifts and rotations
- **Polynomial**: Handles shearing and non-linear distortions
- **Triangulation**: Best for local terrain-induced distortions

## WORKFLOW

Execute all steps in order for accurate registration.

### Step 1: Assign Image Roles

Establish reference (Base) and image to correct (Warp) by reviewing map information for both images.

**Notes:**

- **INPUT_RASTER1 (Base)**: Assign image with better georeferencing (orthophoto, standard projection)
- **INPUT_RASTER2 (Warp)**: Assign image needing correction (raw aerial photo, arbitrary projection)

### Step 2: Generate Tie Points

Automatically find matching features between images by selecting method based on sensor types.

**For similar sensors (Optical-to-Optical)**, run **GenerateTiePointsByCrossCorrelation**.

**Notes:**

- Standard method for same-modality registration
- Finds features with similar pixel intensity patterns
```
