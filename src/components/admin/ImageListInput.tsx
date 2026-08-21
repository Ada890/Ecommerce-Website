import React, { useState, useEffect } from 'react';
import { FaTimes, FaUpload } from 'react-icons/fa';
import { useStorageUpload } from '@hooks/useStorageUpload';
import { deleteObject, ref } from 'firebase/storage';
import { storage } from '@/firebase/FirebaseConfig';
import { type ImageListInputProps } from '@/types/type.ts';

export const ImageListInput: React.FC<ImageListInputProps> = ({
                                                                  images,
                                                                  onAdd,
                                                                  onRemove,
                                                                  folder = 'product-images',
                                                                  label = 'Upload Images'
                                                              }) => {
    const { uploadFile, progress, error } = useStorageUpload(folder);
    const [previews, setPreviews] = useState<string[]>([]);

    // refresh previews any time images change
    useEffect(() => {
        setPreviews(images);
    }, [images]);

    const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;
        for (let i = 0; i < files.length; i++) {
            try {
                const downloadURL = await uploadFile(files[i]);
                onAdd(downloadURL);
            } catch (e) {
                console.error('Upload error', e);
            }
        }
        // reset so the same file(s) can be re-selected
        e.target.value = '';
    };

    const handleRemove = async (idx: number, url: string) => {
        // delete from storage
        try {
            const encodedPath = url.split('/o/')[1].split('?')[0];
            const path = decodeURIComponent(encodedPath);
            const imageRef = ref(storage, path);
            await deleteObject(imageRef);
        } catch (err) {
            console.error('Failed to delete image from storage', err);
        }
        // invoke parent removal
        onRemove(idx);
    };

    return (
        <div className="space-y-2">
            <label className="block mb-1 text-white font-medium">{label}</label>
            <div className="flex items-center gap-2">
                <label className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md cursor-pointer">
                    <FaUpload className="inline-block mr-1" />
                    Select File
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFiles}
                        className="hidden"
                        multiple
                    />
                </label>
                {progress !== null && <span>Uploading… {progress}%</span>}
                {error && <span className="text-red-400">Error: {error}</span>}
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
                {previews.map((url, idx) => (
                    <div key={idx} className="relative w-24 h-24 border rounded overflow-hidden">
                        <img src={url} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                        <button
                            type="button"
                            onClick={() => handleRemove(idx, url)}
                            className="absolute top-1 right-1 p-1 bg-white rounded-full cursor-pointer hover:bg-red-200"
                        >
                            <FaTimes className="text-red-600" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
