import { PutObjectCommand, GetObjectCommand, DeleteObjectsCommand  } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import s3Client from '../config/aws.js';
import ApiError from '../utils/apiError.js';
import { HTTPSTATUS } from '../config/constants.js';
import { FileValidator } from '../utils/fileValidator.js';

const BUCKET_NAME = process.env.BUCKET_NAME;

class S3Service {
  static async uploadFile(file, folder = 'documents') {
    try {
      const fileCategory = FileValidator.getFileCategory(file.mimetype);
      const timestamp = Date.now();
      const random = Math.round(Math.random() * 1E9);
      const safeFileName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      
      const key = `${folder}/${timestamp}-${random}-${safeFileName}`;
      
      const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentLength: file.size,
        Metadata: {
          originalName: file.originalname,
          uploadedAt: timestamp.toString(),
          category: fileCategory
        }
      });

      await s3Client.send(command);
      
      return {
        key,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        category: fileCategory,
        folder,
        uploadedAt: new Date(timestamp),
        url: `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
      };
    } catch (error) {
      console.error('S3 Upload Error:', error);
      throw new ApiError(HTTPSTATUS.INTERNAL_SERVER_ERROR, 'File upload failed');
    }
  }

  static async uploadMultipleFiles(files, folder = 'documents') {
    try {
      const uploadPromises = files.map(file => this.uploadFile(file, folder));
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('S3 Multiple Files Upload Error:', error);
      throw new ApiError(HTTPSTATUS.INTERNAL_SERVER_ERROR, 'Multiple files upload failed');
    }
  }

  // static async deleteFile(key) {
  //   try {
  //     const command = new DeleteObjectCommand({
  //       Bucket: BUCKET_NAME,
  //       Key: key,
  //     });

  //     await s3Client.send(command);
  //     return true;
  //   } catch (error) {
  //     console.error('S3 Delete Error:', error);
  //     throw new ApiError(HTTPSTATUS.INTERNAL_SERVER_ERROR, 'File deletion failed');
  //   }
  // }

  static async getSignedUrl(key, expiresIn = 3600) {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      const url = await getSignedUrl(s3Client, command, { expiresIn });
      return url;
    } catch (error) {
      console.error('S3 Signed URL Error:', error);
      throw new ApiError(HTTPSTATUS.INTERNAL_SERVER_ERROR, 'Failed to generate download URL');
    }
  }

  static async getFileMetadata(key) {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      const response = await s3Client.send(command);
      return {
        contentLength: response.ContentLength,
        contentType: response.ContentType,
        lastModified: response.LastModified,
        metadata: response.Metadata
      };
    } catch (error) {
      console.error('S3 Metadata Error:', error);
      throw new ApiError(HTTPSTATUS.NOT_FOUND, 'File not found');
    }
  }

  static async deleteMultipleFiles(keys = []) {
  if (!keys.length) return true;

  try {
    const command = new DeleteObjectsCommand({
      Bucket: BUCKET_NAME,
      Delete: {
        Objects: keys.map((key) => ({ Key: key })),
        Quiet: false,
      },
    });

    await s3Client.send(command);

    return true;
  } catch (error) {
    console.error("S3 Bulk Delete Error:", error);
    throw new ApiError(HTTPSTATUS.INTERNAL_SERVER_ERROR, "Failed to delete multiple files");
  }
}

}

export default S3Service;
