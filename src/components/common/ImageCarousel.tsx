import React, { useState, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageCarouselProps {
  images: string[];
  className?: string;
  showThumbnails?: boolean;
  mainImageClass?: string;
}

export function ImageCarousel({
  images,
  className,
  showThumbnails = true,
  mainImageClass = 'h-48 sm:h-64',
}: ImageCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  React.useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  if (!images || images.length === 0) {
    return (
      <div className={cn('bg-muted rounded-lg flex items-center justify-center h-48', className)}>
        <span className="text-muted-foreground">No images</span>
      </div>
    );
  }

  if (images.length === 1) {
    return (
      <div className={cn('relative overflow-hidden rounded-lg', className)}>
        <img
          src={images[0]}
          alt="Product"
          className={cn('w-full object-cover cursor-pointer', mainImageClass)}
          onClick={() => setIsFullscreen(true)}
        />
        {isFullscreen && (
          <FullscreenView
            images={images}
            currentIndex={0}
            onClose={() => setIsFullscreen(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {/* Main Carousel */}
      <div className="overflow-hidden rounded-[inherit]" ref={emblaRef}>
        <div className="flex">
          {images.map((image, index) => (
            <div key={index} className="flex-none w-full min-w-0">
              <img
                src={image}
                alt={`Product ${index + 1}`}
                className={cn('w-full object-cover cursor-pointer', mainImageClass)}
                onClick={() => setIsFullscreen(true)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={scrollPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur flex items-center justify-center shadow-lg hover:bg-background transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 backdrop-blur flex items-center justify-center shadow-lg hover:bg-background transition-colors"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={cn(
              'w-2 h-2 rounded-full transition-colors',
              index === selectedIndex ? 'bg-accent' : 'bg-background/60'
            )}
          />
        ))}
      </div>

      {/* Thumbnails */}
      {showThumbnails && images.length > 2 && (
        <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar pb-1">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={cn(
                'flex-shrink-0 w-14 h-14 rounded-md overflow-hidden border-2 transition-colors',
                index === selectedIndex ? 'border-accent' : 'border-transparent'
              )}
            >
              <img
                src={image}
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen View */}
      {isFullscreen && (
        <FullscreenView
          images={images}
          currentIndex={selectedIndex}
          onClose={() => setIsFullscreen(false)}
        />
      )}
    </div>
  );
}

interface FullscreenViewProps {
  images: string[];
  currentIndex: number;
  onClose: () => void;
}

function FullscreenView({ images, currentIndex, onClose }: FullscreenViewProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, startIndex: currentIndex });
  const [index, setIndex] = useState(currentIndex);

  React.useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setIndex(emblaApi.selectedScrollSnap());
    };

    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
      >
        <X className="h-6 w-6" />
      </button>

      <div className="w-full h-full overflow-hidden" ref={emblaRef}>
        <div className="flex h-full">
          {images.map((image, idx) => (
            <div key={idx} className="flex-none w-full min-w-0 flex items-center justify-center p-4">
              <img
                src={image}
                alt={`Product ${idx + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70">
        {index + 1} / {images.length}
      </div>

      <button
        onClick={() => emblaApi?.scrollPrev()}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>
      <button
        onClick={() => emblaApi?.scrollNext()}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
      >
        <ChevronRight className="h-8 w-8" />
      </button>
    </div>
  );
}
