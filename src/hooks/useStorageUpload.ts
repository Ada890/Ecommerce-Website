import { useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '@/firebase/FirebaseConfig';

export function useStorageUpload(pathPrefix: string = '') {
    const [progress, setProgress] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function uploadFile(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const filename    = `${Date.now()}_${file.name}`;
            const storageRef  = ref(storage, `${pathPrefix}/${filename}`);
            const uploadTask  = uploadBytesResumable(storageRef, file);

            uploadTask.on(
                'state_changed',
                snapshot => {
                    const pct = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setProgress(Math.round(pct));
                },
                uploadErr => {
                    setError(uploadErr.message);
                    reject(uploadErr);
                },
                async () => {
                    try {
                        const url = await getDownloadURL(uploadTask.snapshot.ref);
                        setProgress(null);
                        resolve(url);
                    } catch (e) {
                        reject(e instanceof Error ? e : new Error('Upload failed'));
                    }
                }
            );
        });
    }

    return { uploadFile, progress, error };
}
