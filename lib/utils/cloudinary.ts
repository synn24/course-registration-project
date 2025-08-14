/**
 * Cloudinary utility functions for file uploads
 */

/**
 * Upload a file to Cloudinary
 * @param file File to upload
 * @param folder Optional folder path
 * @returns Object with file URL or error
 */
export async function uploadToCloudinary(file: File, folder?: string): Promise<{ url: string | null; error: Error | null }> {
  try {
    // Create form data for the upload
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'default_preset');
    
    if (folder) {
      formData.append('folder', folder);
    }
    
    // Get the Cloudinary cloud name from env
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (!cloudName) {
      console.error('Cloudinary cloud name not found in environment variables');
      return { url: null, error: new Error('Cloudinary configuration missing') };
    }
    
    // Upload to Cloudinary
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Cloudinary upload error:', errorData);
      return { url: null, error: new Error(errorData.error?.message || 'Upload failed') };
    }
    
    const data = await response.json();
    console.log('File uploaded to Cloudinary:', data);
    
    // Return the secure URL
    return { url: data.secure_url, error: null };
  } catch (err) {
    console.error('Error uploading to Cloudinary:', err);
    return { url: null, error: err instanceof Error ? err : new Error('Unknown upload error') };
  }
}

/**
 * Get file size in human-readable format
 * @param bytes File size in bytes
 * @returns Human-readable file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Check if file type is allowed
 * @param file File to check
 * @param allowedTypes Array of allowed MIME types
 * @returns Boolean indicating if file type is allowed
 */
export function isFileTypeAllowed(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

/**
 * Check if file size is within limit
 * @param file File to check
 * @param maxSizeInMB Maximum file size in MB
 * @returns Boolean indicating if file size is within limit
 */
export function isFileSizeAllowed(file: File, maxSizeInMB: number): boolean {
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return file.size <= maxSizeInBytes;
} 