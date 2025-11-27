Readme is copilot generated:
# Snapchat Fix

A small Node.js script to normalize photo and video files exported from Snapchat (or similar sources).

## What it does

In a target folder (default `./photos` next to `script.js`), the script:

- Skips video files (e.g. `.mp4`, `.mov`, `.avi`, `.mkv`).
- Renames files **with no extension** to have a `.jpeg` extension.
- Normalizes image extensions so that non-`.jpg/.jpeg` image files (e.g. `.png`, `.webp`, `.heic`) become `.jpeg`.
- Processes `.zip` files:
  - Extracts all contents into the main folder.
  - Ignores `.png` files inside the zip.
  - Leaves extracted videos unchanged.
  - For extracted images/other files, ensures they have a `.jpeg` extension when appropriate.
  - Deletes the original zip after extraction.

## Requirements

- Node.js 18+ (recommended)

## Installation

From the project root:

```powershell
npm install
```

## Usage

By default the script looks for a `photos` folder next to `script.js`:

```powershell
npm start
```

Or specify a folder explicitly:

```powershell
node script.js "C:\\full\\path\\to\\your\\photos"
```

You can safely run the script multiple times; already-normalized files are skipped.
