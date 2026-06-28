import type { Asset } from 'react-native-image-picker';
import { Alert } from 'react-native';

// TODO: User needs to provide these two values from cloudinary.com
const CLOUD_NAME = 'daqviovqe'; 
const UPLOAD_PRESET = 'yourticket'; 

export const uploadToCloudinary = async (imageAsset: Asset): Promise<string | null> => {
    if (!imageAsset.uri) return null;

    if ((CLOUD_NAME as string) === 'YOUR_CLOUD_NAME_HERE') {
        Alert.alert("Configuration Missing", "Please provide Cloudinary Cloud Name and Preset in ImageUploadService.ts");
        return null;
    }

    const data = new FormData();
    data.append('file', {
        uri: imageAsset.uri,
        type: imageAsset.type || 'image/jpeg',
        name: imageAsset.fileName || 'upload.jpg',
    } as unknown as Blob);
    data.append('upload_preset', UPLOAD_PRESET);
    data.append('cloud_name', CLOUD_NAME);

    try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
            method: 'POST',
            body: data,
        });

        const result = await response.json();
        
        if (result.secure_url) {
            return result.secure_url;
        } else {
            console.error("Cloudinary Error:", result);
            Alert.alert("Upload Failed", "Cloudinary rejected the upload.");
            return null;
        }
    } catch (error) {
        console.error("Upload Network Error:", error);
        Alert.alert("Upload Failed", "Network error during upload.");
        return null;
    }
};
