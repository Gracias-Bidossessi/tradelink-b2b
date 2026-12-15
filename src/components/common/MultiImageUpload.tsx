import React, { useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { X, Plus, Loader2, ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface MultiImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  bucket?: string;
  folder?: string;
  maxImages?: number;
  className?: string;
}

export function MultiImageUpload({
  images,
  onImagesChange,
  bucket = 'products',
  folder = '',
  maxImages = Infinity,
  className,
}: MultiImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingCount, setUploadingCount] = useState(0);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = maxImages - images.length;
    const filesToUpload = files.slice(0, remainingSlots);

    if (Number.isFinite(maxImages) && files.length > remainingSlots) {
      toast.warning(`Only ${remainingSlots} more image(s) allowed`);
    }

    setUploadingCount(filesToUpload.length);

    const uploadPromises = filesToUpload.map(async (file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image`);
        return null;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5MB`);
        return null;
      }

      try {
        const fileExt = file.name.split('.').pop();
        const filePath = folder
          ? `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
          : `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from(bucket)
          .getPublicUrl(filePath);

        return publicUrl;
      } catch (error) {
        console.error('Upload error:', error);
        toast.error(`Failed to upload ${file.name}`);
        return null;
      }
    });

    const results = await Promise.all(uploadPromises);
    const successfulUploads = results.filter((url): url is string => url !== null);

    if (successfulUploads.length > 0) {
      onImagesChange([...images, ...successfulUploads]);
      toast.success(`${successfulUploads.length} image(s) uploaded`);
    }

    setUploadingCount(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onImagesChange(newImages);
  };

  const reorderImages = (fromIndex: number, toIndex: number) => {
    const newImages = [...images];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    onImagesChange(newImages);
  };

  return (
    <div className={cn('space-y-4', className)}>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {/* Existing Images */}
        {images.map((image, index) => (
          <div
            key={image}
            className="relative aspect-square rounded-lg overflow-hidden border bg-muted group"
          >
            <img
              src={image}
              alt={`Product ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {index === 0 && (
              <span className="absolute top-1 left-1 bg-accent text-accent-foreground text-xs px-1.5 py-0.5 rounded font-medium">
                Main
              </span>
            )}
            <button
              onClick={() => removeImage(index)}
              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}

        {/* Uploading Placeholders */}
        {Array.from({ length: uploadingCount }).map((_, index) => (
          <div
            key={`uploading-${index}`}
            className="aspect-square rounded-lg border-2 border-dashed border-accent flex items-center justify-center bg-accent/5"
          >
            <Loader2 className="h-6 w-6 text-accent animate-spin" />
          </div>
        ))}

        {/* Add More Button */}
        {images.length + uploadingCount < maxImages && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="aspect-square rounded-lg border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center gap-1 hover:border-accent hover:bg-accent/5 transition-colors"
          >
            <Plus className="h-6 w-6 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Add Photo</span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />

      <p className="text-xs text-muted-foreground">
        {images.length} image{images.length === 1 ? '' : 's'}
        {Number.isFinite(maxImages) ? ` / ${maxImages}` : ''} • First image is the main image
      </p>
    </div>
  );
}
