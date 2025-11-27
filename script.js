const fs = require('fs');
const path = require('path');
const unzipper = require('unzipper');

const targetFolder = process.argv[2] || path.join(__dirname, 'photos');

function isVideoExtension(ext) {
	const lower = ext.toLowerCase();
	return ['.mp4', '.mov', '.avi', '.mkv'].includes(lower);
}

function isImageExtension(ext) {
	const lower = ext.toLowerCase();
	return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic'].includes(lower);
}

function ensureJpegExtension(filePath) {
	const parsed = path.parse(filePath);

	// If there is no extension at all
	if (!parsed.ext) {
		const newPath = path.join(parsed.dir, parsed.base + '.jpeg');
		fs.rename(filePath, newPath, (err) => {
			if (err) {
				console.error('Error renaming (no ext) ', filePath, '->', newPath, err.message);
				return;
			}
			console.log('Renamed (no ext):', parsed.base, '->', parsed.base + '.jpeg');
		});
		return;
	}

	// If already jpeg/jpg, do nothing
	if (['.jpg', '.jpeg'].includes(parsed.ext.toLowerCase())) {
		return;
	}

	// If it looks like an image but wrong/unknown ext, normalize to .jpeg
	if (isImageExtension(parsed.ext)) {
		const newPath = path.join(parsed.dir, parsed.name + '.jpeg');
		fs.rename(filePath, newPath, (err) => {
			if (err) {
				console.error('Error renaming image', filePath, '->', newPath, err.message);
				return;
			}
			console.log('Renamed image ext:', parsed.base, '->', parsed.name + '.jpeg');
		});
	}
}

function processZipFile(zipPath, mainFolder) {
	console.log('Extracting zip:', zipPath);

	fs.createReadStream(zipPath)
		.pipe(unzipper.Parse())
		.on('entry', (entry) => {
			const entryName = entry.path;
			const ext = path.extname(entryName).toLowerCase();

			if (ext === '.png') {
				entry.autodrain();
				return;
			}

			const baseName = path.basename(entryName);
			const outputPath = path.join(mainFolder, baseName);

			if (isVideoExtension(ext)) {
				entry.pipe(fs.createWriteStream(outputPath))
					.on('finish', () => {
						console.log('Extracted video:', baseName);
					})
					.on('error', (err) => {
						console.error('Error writing video from zip:', err.message);
					});
				return;
			}

			entry.pipe(fs.createWriteStream(outputPath))
				.on('finish', () => {
					console.log('Extracted file from zip:', baseName);
					const extNow = path.extname(outputPath).toLowerCase();

					if (!extNow || isImageExtension(extNow)) {
						ensureJpegExtension(outputPath);
					}
				})
				.on('error', (err) => {
					console.error('Error writing file from zip:', err.message);
				});
		})
		.on('error', (err) => {
			console.error('Error reading zip file:', zipPath, err.message);
		})
		.on('close', () => {
			console.log('Finished extracting zip:', zipPath);
			fs.unlink(zipPath, (err) => {
				if (err) {
					console.error('Error deleting zip file:', zipPath, err.message);
					return;
				}
				console.log('Deleted zip file:', zipPath);
			});
		});
}

function processFolder(folderPath) {
	fs.readdir(folderPath, (err, files) => {
		if (err) {
			console.error('Error reading directory:', err.message);
			process.exitCode = 1;
			return;
		}

		if (!files.length) {
			console.log('No files found in folder:', folderPath);
			return;
		}

		files.forEach((file) => {
			const fullPath = path.join(folderPath, file);

			fs.stat(fullPath, (statErr, stats) => {
				if (statErr) {
					console.error('Error reading file stats for', fullPath, statErr.message);
					return;
				}

				if (!stats.isFile()) {
					return;
				}

				const ext = path.extname(file).toLowerCase();

				if (isVideoExtension(ext)) {
					return;
				}

				if (ext === '.zip') {
					processZipFile(fullPath, folderPath);
					return;
				}

				ensureJpegExtension(fullPath);
			});
		});
	});
}

console.log('Scanning folder:', targetFolder);
processFolder(targetFolder);