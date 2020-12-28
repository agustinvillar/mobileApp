const mkdirp = require('mkdirp');
const uuid = require('uuid/v4');
const sharp = require('sharp');
sharp.cache(false);

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const path = require('path');
const os = require('os');
const fs = require('fs');

// TESTING ENV
const storageBucket = admin.storage().bucket('gs://menootest-9fa5a.appspot.com');
// PRODUCTION ENV
// const storageBucket = admin.storage().bucket('gs://comemosya.appspot.com');

const imageSizes = [
  "64x64",
  "200x200",
  "400x400",
  "800x800",
  "1400x1400"
];

const supportedContentTypes = [
  "image/jpeg",
  "image/png",
  "image/tiff",
  "image/webp",
];

const imagesFolder = 'images';
const resizedImagesFolder = 'resized';

exports.resizeAllExistingImages = functions
  .runWith({timeoutSeconds: 540, memory: '1GB'})
  .firestore.document('resizeImages/{resizeImagesId}').onCreate(async (snap, context) => {
  functions.logger.log('RESIZE ALL IMAGES SCRIPT: START');
  
  const files = await storageBucket.getFiles(imagesFolder);
  functions.logger.log('Bucket files: ', files[0].length);

  let imgsResized = 0;
  for (let index = 0; index < files[0].length; index++) {
    const object = files[0][index].metadata;
    const contentType = object.contentType; // This is the image MIME type

    // check if valid image
    if (
      !contentType || 
      !contentType.startsWith("image/") || 
      object.contentEncoding === "gzip" ||
      !supportedContentTypes.includes(contentType) || 
      (object.metadata && object.metadata.resizedImage === "true")
    ) {
      continue;
    }

    const filePath = object.name; // File path in the bucket.
    const fileDir = path.dirname(filePath);
    const fileExtension = path.extname(filePath);
    const fileNameWithoutExtension = path.basename(filePath, fileExtension);
    const objectMetadata = object;

    let originalFile;
    let remoteFile;
    try {
      originalFile = path.join(os.tmpdir(), filePath);
      const tempLocalDir = path.dirname(originalFile);

      // Create the temp directory where the storage file will be downloaded.
      functions.logger.log('tempDirectoryCreating', tempLocalDir);
      await mkdirp(tempLocalDir);
      functions.logger.log('tempDirectoryCreated', tempLocalDir);
      
      // Download file from bucket.
      remoteFile = storageBucket.file(filePath);
      functions.logger.log('imageDownloading', remoteFile);
      await remoteFile.download({ destination: originalFile });
      functions.logger.log('imageDownloaded', remoteFile);

      // Convert to a set to remove any duplicate sizes
    // const imageSizes = new Set(config.imageSizes);
      const tasks = [];
      imageSizes.forEach((size) => {
        tasks.push(
          resizeImage({
            storageBucket,
            originalFile,
            fileDir,
            fileNameWithoutExtension,
            fileExtension,
            contentType,
            size,
            objectMetadata: objectMetadata,
          })
        );
      });

      const results = await Promise.all(tasks);

      const failed = results.some((result) => result.success === false);
      if (failed) {
        functions.logger.log('failed');
        return;
      }
      functions.logger.log('complete');
      imgsResized++;
    } catch (err) {
     functions.logger.log(err);
    } finally {
      if (originalFile) {
        //tempOriginalFileDeleted
        fs.unlinkSync(originalFile);
      }
    }    
  }
  functions.logger.log('Images Resized: ', imgsResized);
  functions.logger.log('RESIZE ALL IMAGES SCRIPT: END');

  async function resizeImage({
    storageBucket,
    originalFile,
    fileDir,
    fileNameWithoutExtension,
    fileExtension,
    contentType,
    size,
    objectMetadata,
  }) {
    const resizedFileName = `${fileNameWithoutExtension}_${size}${fileExtension}`;
    // Path where resized image will be uploaded to in Storage.
    const resizedFilePath = path.normalize(
      path.join(fileDir, resizedImagesFolder, resizedFileName)
    );
    let resizedFile;
  
    try {
      resizedFile = path.join(os.tmpdir(), resizedFileName);
  
      // Cloud Storage files.
      const metadata = {
        contentDisposition: objectMetadata.contentDisposition,
        contentEncoding: objectMetadata.contentEncoding,
        contentLanguage: objectMetadata.contentLanguage,
        contentType: contentType,
        metadata: objectMetadata.metadata || {},
      };
      metadata.metadata.resizedImage = true;
      metadata.cacheControl = objectMetadata.cacheControl;
  
      // If the original image has a download token, add a
      // new token to the image being resized #323
      metadata.metadata.firebaseStorageDownloadTokens = uuid();
  
      // Generate a resized image using Sharp.
      functions.logger.log('imageResizing', resizedFile, size);
  
      await resize(originalFile, resizedFile, size);
  
      functions.logger.log('imageResized', resizedFile);
  
      // Uploading the resized image.
      functions.logger.log('imageUploading', resizedFilePath);
      await storageBucket.upload(resizedFile, {
        destination: resizedFilePath,
        metadata,
      });
      functions.logger.log('imageUploaded', resizedFilePath);
  
      return { size, success: true };
    } catch (err) {
      functions.logger.log('error', err);
      return { size, success: false };
    } finally {
      try {
        // Make sure the local resized file is cleaned up to free up disk space.
        if (resizedFile) {
          functions.logger.log('tempResizedFileDeleting', resizedFile);
          fs.unlinkSync(resizedFile);
          functions.logger.log('tempResizedFileDeleted', resizedFile);
        }
      } catch (err) {
        functions.logger.log('errorDeleting', err);
      }
    }
  };
  
  function resize(originalFile, resizedFile, size) {
    let height, width;
    if (size.indexOf(",") !== -1) {
      [width, height] = size.split(",");
    } else if (size.indexOf("x") !== -1) {
      [width, height] = size.split("x");
    } else {
      throw new Error("height and width are not delimited by a ',' or a 'x'");
    }
  
    return sharp(originalFile)
      .rotate()
      .resize(parseInt(width, 10), parseInt(height, 10), {
        fit: "inside",
        withoutEnlargement: true,
      })
      .toFile(resizedFile);
  }
});
