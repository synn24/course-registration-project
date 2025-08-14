# Cloudinary Integration for File Uploads

This project uses Cloudinary for file uploads in the clearance system. Follow these steps to set up Cloudinary:

## Setup Instructions

1. **Create a Cloudinary Account**
   - Go to [Cloudinary.com](https://cloudinary.com/) and sign up for a free account
   - After signing up, you'll be taken to your dashboard

2. **Get Your Cloudinary Credentials**
   - From your dashboard, note your Cloud Name
   - Go to Settings > Upload to create an upload preset
   - Create an unsigned upload preset and note its name

3. **Configure Environment Variables**
   - Create a `.env.local` file in the root of your project
   - Add the following variables:
   ```
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
   ```

4. **Restart Your Development Server**
   - Stop and restart your Next.js development server to apply the changes

## Usage

The clearance system now uses Cloudinary for file uploads. When students upload documents for clearance, the files will be:

1. Uploaded directly to Cloudinary (client-side)
2. The resulting URL will be stored in the database
3. Files are organized in folders by user ID and department

## Folder Structure

Files in Cloudinary are organized as follows:
```
clearance/
  ├── [user-id]/
  │   ├── bursary-department/
  │   │   └── [files]
  │   ├── library-department/
  │   │   └── [files]
  │   └── ...
  └── ...
```

## Troubleshooting

If you encounter issues with file uploads:

1. Check that your Cloudinary credentials are correct
2. Ensure the upload preset is set to "unsigned"
3. Check browser console for any errors during upload
4. Verify that the Cloudinary cloud name and upload preset are correctly set in your environment variables 