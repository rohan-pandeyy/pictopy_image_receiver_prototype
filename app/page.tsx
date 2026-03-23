'use client'

import { useState, useEffect, useRef } from 'react'
import { Download, Link2Off, ChevronLeft, ChevronRight, X, Sun, Moon, Check } from 'lucide-react'

const MOCK_SHARE = {
  valid: true,
  album_name: "Winter Hike 2025",
  owner_name: "Rohan Pandey",
  shared_at: "2024-08-15T09:30:00Z",
  expires_at: "2024-09-15T09:30:00Z",
  allow_download: true,
  images: [
    { id: "img-001", filename: "DSC_0001.jpg", width: 3840, height: 2160,
      thumb_url: "https://picsum.photos/seed/hike1/400/300",
      full_url:  "https://picsum.photos/seed/hike1/1920/1080" },
    { id: "img-002", filename: "DSC_0002.jpg", width: 2560, height: 1440,
      thumb_url: "https://picsum.photos/seed/hike2/400/300",
      full_url:  "https://picsum.photos/seed/hike2/1920/1080" },
    { id: "img-003", filename: "DSC_0003.jpg", width: 4032, height: 3024,
      thumb_url: "https://picsum.photos/seed/hike3/400/300",
      full_url:  "https://picsum.photos/seed/hike3/1920/1080" },
    { id: "img-004", filename: "DSC_0004.jpg", width: 3840, height: 2160,
      thumb_url: "https://picsum.photos/seed/hike4/400/400",
      full_url:  "https://picsum.photos/seed/hike4/1920/1080" },
    { id: "img-005", filename: "DSC_0005.jpg", width: 2160, height: 3840,
      thumb_url: "https://picsum.photos/seed/hike5/300/400",
      full_url:  "https://picsum.photos/seed/hike5/1080/1920" },
    { id: "img-006", filename: "DSC_0006.jpg", width: 5472, height: 3648,
      thumb_url: "https://picsum.photos/seed/hike6/400/300",
      full_url:  "https://picsum.photos/seed/hike6/1920/1080" },
    { id: "img-007", filename: "DSC_0007.jpg", width: 3024, height: 4032,
      thumb_url: "https://picsum.photos/seed/hike7/300/400",
      full_url:  "https://picsum.photos/seed/hike7/1080/1920" },
    { id: "img-008", filename: "DSC_0008.jpg", width: 3840, height: 2160,
      thumb_url: "https://picsum.photos/seed/hike8/400/300",
      full_url:  "https://picsum.photos/seed/hike8/1920/1080" },
    { id: "img-009", filename: "DSC_0009.jpg", width: 2560, height: 1440,
      thumb_url: "https://picsum.photos/seed/hike9/400/300",
      full_url:  "https://picsum.photos/seed/hike9/1920/1080" },
    { id: "img-010", filename: "DSC_0010.jpg", width: 1920, height: 1080,
      thumb_url: "https://picsum.photos/seed/hike10/400/300",
      full_url:  "https://picsum.photos/seed/hike10/1920/1080" },
    { id: "img-011", filename: "DSC_0011.jpg", width: 4000, height: 3000,
      thumb_url: "https://picsum.photos/seed/hike11/400/300",
      full_url:  "https://picsum.photos/seed/hike11/1920/1080" },
    { id: "img-012", filename: "DSC_0012.jpg", width: 3840, height: 2160,
      thumb_url: "https://picsum.photos/seed/hike12/400/300",
      full_url:  "https://picsum.photos/seed/hike12/1920/1080" },
  ]
};

interface LoadedImages {
  [key: string]: boolean;
}

export default function ReceiverPage() {
  const [loadedImages, setLoadedImages] = useState<LoadedImages>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark' | 'auto'>('auto');
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [currentExpiryText, setCurrentExpiryText] = useState('');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedImageIds, setSelectedImageIds] = useState<Set<string>>(new Set());
  const observerRef = useRef<IntersectionObserver | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const thumbnailButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'auto' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    } else {
      applyTheme('auto');
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setShowThemeMenu(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const updateSystemPreference = () => {
      setSystemPrefersDark(mediaQuery.matches);
      if (theme === 'auto') {
        applyTheme('auto');
      }
    };

    updateSystemPreference();
    mediaQuery.addEventListener('change', updateSystemPreference);

    return () => mediaQuery.removeEventListener('change', updateSystemPreference);
  }, [theme]);

  useEffect(() => {
    const expiryDate = new Date();
    expiryDate.setMinutes(expiryDate.getMinutes() + 30);

    const datePart = expiryDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const timePart = expiryDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    setCurrentExpiryText(`${datePart} ${timePart}`);
  }, []);

  const applyTheme = (themeValue: 'light' | 'dark' | 'auto') => {
    const html = document.documentElement;
    
    if (themeValue === 'auto') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      html.classList.toggle('dark', isDark);
    } else {
      html.classList.toggle('dark', themeValue === 'dark');
    }
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'auto') => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    applyTheme(newTheme);
    setShowThemeMenu(false);
  };

  useEffect(() => {
    if (!MOCK_SHARE.valid) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target.querySelector('img[data-src]') as HTMLImageElement | null;
            if (img && img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              img.onload = () => {
                setLoadedImages((prev) => ({ ...prev, [img.id]: true }));
                entry.target.classList.remove('is-loading');
              };
            }
            if (observerRef.current) {
              observerRef.current.unobserve(entry.target);
            }
          }
        });
      },
      { rootMargin: '200px' }
    );

    if (gridRef.current) {
      gridRef.current.querySelectorAll('.thumb-card').forEach((card) => {
        if (observerRef.current) {
          observerRef.current.observe(card);
        }
      });
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === 'ArrowLeft') {
        setSelectedImageIndex((prev) => (prev - 1 + MOCK_SHARE.images.length) % MOCK_SHARE.images.length);
      } else if (e.key === 'ArrowRight') {
        setSelectedImageIndex((prev) => (prev + 1) % MOCK_SHARE.images.length);
      } else if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };

    if (lightboxOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const activeThumbnail = thumbnailButtonRefs.current[selectedImageIndex];
    activeThumbnail?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [lightboxOpen, selectedImageIndex]);

  const handleDownloadAll = () => {
    MOCK_SHARE.images.forEach((img) => {
      window.open(img.full_url, '_blank');
    });
  };

  const handleToggleImageSelection = (imageId: string) => {
    const newSelected = new Set(selectedImageIds);
    if (newSelected.has(imageId)) {
      newSelected.delete(imageId);
    } else {
      newSelected.add(imageId);
    }
    setSelectedImageIds(newSelected);
  };

  const handleDownloadSelected = () => {
    MOCK_SHARE.images.forEach((img) => {
      if (selectedImageIds.has(img.id)) {
        window.open(img.full_url, '_blank');
      }
    });
  };

  const handleExitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedImageIds(new Set());
  };

  const currentImage = MOCK_SHARE.images[selectedImageIndex];

  if (!MOCK_SHARE.valid) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <Link2Off className="w-16 h-16 mx-auto mb-4 text-destructive" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Share Link Expired</h1>
          <p className="text-muted-foreground">This album link is no longer available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Main Header - Logo & Title */}
      <header className="sticky top-0 z-20 backdrop-blur-lg border-b border-border bg-background/92">
        <div className="px-4 md:px-6 py-4">
          <div className="relative flex items-center justify-between gap-4">
            {/* Logo / Selection Count */}
            <div className="text-lg md:text-xl font-bold text-foreground shrink-0">
              {isSelectionMode ? (
                `${selectedImageIds.size} selected`
              ) : (
                <div className="flex items-center gap-2">
                  <img
                    src="/128x128.png"
                    alt="PictoPy"
                    className="h-6 w-6 md:h-7 md:w-7 shrink-0"
                  />
                  <span>
                    PictoPy
                  </span>
                </div>
              )}
            </div>

            {/* Album Title - hidden on mobile, centered on desktop */}
            <h1 className="pointer-events-none absolute left-1/2 hidden max-w-[min(52vw,40rem)] -translate-x-1/2 truncate text-center text-lg font-semibold text-foreground md:block">
              {MOCK_SHARE.album_name}
            </h1>

            {/* Control Buttons */}
            <div className="flex items-center gap-2 md:gap-3 shrink-0">
              {/* Theme Toggle */}
              <div className="relative" ref={themeMenuRef}>
                <button
                  onClick={() => setShowThemeMenu(!showThemeMenu)}
                  className="flex items-center justify-center w-9 h-9 rounded-sm border border-border hover:bg-secondary transition-colors text-foreground"
                  title="Theme"
                >
                  {theme === 'dark' || (theme === 'auto' && systemPrefersDark) ? (
                    <Moon className="w-4 h-4" />
                  ) : (
                    <Sun className="w-4 h-4" />
                  )}
                </button>
                
                {showThemeMenu && (
                  <div className="absolute right-0 mt-2 w-32 bg-card border border-border rounded-md shadow-lg py-1 z-30">
                    <button
                      onClick={() => handleThemeChange('auto')}
                      className={`w-full text-left px-3 py-2 text-xs md:text-sm transition-colors ${
                        theme === 'auto' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary'
                      }`}
                    >
                      System
                    </button>
                    <button
                      onClick={() => handleThemeChange('light')}
                      className={`w-full text-left px-3 py-2 text-xs md:text-sm transition-colors ${
                        theme === 'light' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary'
                      }`}
                    >
                      Light
                    </button>
                    <button
                      onClick={() => handleThemeChange('dark')}
                      className={`w-full text-left px-3 py-2 text-xs md:text-sm transition-colors ${
                        theme === 'dark' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary'
                      }`}
                    >
                      Dark
                    </button>
                  </div>
                )}
              </div>

              {/* Select / Cancel Button */}
              <button
                onClick={() => {
                  if (isSelectionMode) {
                    handleExitSelectionMode();
                    return;
                  }

                  setIsSelectionMode(true);
                }}
                className="px-3 md:px-4 py-2 text-xs md:text-sm font-medium rounded-sm border border-border text-foreground hover:bg-secondary transition-colors"
              >
                {isSelectionMode ? 'Cancel' : 'Select'}
              </button>

              {/* Download All / Selected Button */}
              {MOCK_SHARE.allow_download && (
                <button
                  onClick={() => {
                    if (isSelectionMode) {
                      handleDownloadSelected();
                      return;
                    }

                    handleDownloadAll();
                  }}
                  disabled={isSelectionMode && selectedImageIds.size === 0}
                  className={`hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-sm transition-all hover:shadow-md ${
                    isSelectionMode && selectedImageIds.size === 0
                      ? 'bg-muted text-muted-foreground cursor-not-allowed opacity-60 hover:shadow-none'
                      : 'bg-primary text-primary-foreground hover:opacity-90'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  {isSelectionMode ? 'Download Selected' : 'Download All'}
                </button>
              )}
            </div>
          </div>

          {/* Mobile Album Title */}
          <div className="md:hidden mt-2">
            <p className="text-sm font-semibold text-foreground truncate">{MOCK_SHARE.album_name}</p>
          </div>
        </div>
      </header>

      {/* Meta Bar */}
      <div className="border-b border-border bg-background px-4 md:px-6 py-3">
        <p className="text-xs md:text-sm text-muted-foreground">
          Shared by <span className="font-medium text-foreground">{MOCK_SHARE.owner_name}</span>
          {' '}&middot;{' '}
          <span className="font-medium text-foreground">{MOCK_SHARE.images.length} photos</span>
          {' '}&middot;{' '}
          <span className="text-muted-foreground">Expires</span>{' '}
          <span className="font-medium text-foreground">{currentExpiryText}</span>
        </p>
      </div>

      {/* Thumbnail Grid */}
      <div ref={gridRef} className="thumbnail-grid p-2 md:p-4">
        {MOCK_SHARE.images.map((img, index) => {
          const isSelected = selectedImageIds.has(img.id);
          return (
            <div
              key={img.id}
              className="thumb-card bg-card border border-border rounded-lg overflow-hidden cursor-pointer transition-all hover:shadow-md is-loading relative group"
              onClick={() => {
                if (isSelectionMode) {
                  handleToggleImageSelection(img.id);
                } else {
                  setSelectedImageIndex(index);
                  setLightboxOpen(true);
                }
              }}
            >
              <img
                id={img.id}
                data-src={img.thumb_url}
                alt={img.filename}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              
              {/* Hover overlay - only in normal mode */}
              {!isSelectionMode && (
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              )}

              {/* Selection checkbox */}
              {isSelectionMode && (
                <div className="absolute inset-0 bg-black/20 transition-opacity duration-200" />
              )}

              {isSelectionMode && (
                <div
                  className={`absolute top-2 right-2 w-6 h-6 md:w-7 md:h-7 rounded-md border-2 flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-primary border-primary-foreground'
                      : 'bg-gray-500/50 border-white'
                  }`}
                >
                  {isSelected && <Check className="w-4 h-4 md:w-5 md:h-5 text-primary-foreground" />}
                </div>
              )}

              {/* Selection highlight */}
              {isSelectionMode && isSelected && (
                <div className="absolute inset-0 border-2 md:border-3 border-primary rounded-lg" />
              )}

              {/* Skeleton loader */}
              {!loadedImages[img.id] && (
                <div className="absolute inset-0 bg-linear-to-br from-muted to-muted/50 animate-pulse" />
              )}
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col">
          {/* Lightbox Header */}
          <div className="flex items-center justify-between p-6 border-b border-border/20">
            <span className="text-white text-sm font-medium">
              {selectedImageIndex + 1} / {MOCK_SHARE.images.length}
            </span>
            <div className="flex items-center gap-3">
              {MOCK_SHARE.allow_download && (
                <a
                  href={currentImage.full_url}
                  download={currentImage.filename}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-sm bg-primary text-primary-foreground hover:opacity-90 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download Image
                </a>
              )}
              <button
                onClick={() => setLightboxOpen(false)}
                className="text-white hover:text-gray-300 transition-colors"
                aria-label="Close lightbox"
                title="Close lightbox"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Main Image Area */}
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <button
              onClick={() => setSelectedImageIndex((prev) => (prev - 1 + MOCK_SHARE.images.length) % MOCK_SHARE.images.length)}
              className="absolute left-6 z-20 text-white hover:text-gray-300 transition-colors"
              title="Previous image"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>

            <img
              src={currentImage.full_url}
              alt={currentImage.filename}
              className="max-w-full max-h-full object-contain"
            />

            <button
              onClick={() => setSelectedImageIndex((prev) => (prev + 1) % MOCK_SHARE.images.length)}
              className="absolute right-6 z-20 text-white hover:text-gray-300 transition-colors"
              title="Next image"
              aria-label="Next image"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          </div>

          {/* Filmstrip Footer */}
          <div className="bg-black/50 border-t border-border/20 p-4 overflow-x-auto">
            <div className="flex w-max gap-2 mx-auto">
              {MOCK_SHARE.images.map((img, index) => (
                <button
                  key={img.id}
                  ref={(element) => {
                    thumbnailButtonRefs.current[index] = element;
                  }}
                  onClick={() => setSelectedImageIndex(index)}
                  title={`Show ${img.filename}`}
                  aria-label={`Show ${img.filename}`}
                  className={`shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                    selectedImageIndex === index
                      ? 'border-primary opacity-100'
                      : 'border-transparent opacity-60'
                  }`}
                >
                  <img
                    src={img.thumb_url}
                    alt={img.filename}
                    className="w-16 h-16 object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Add required CSS for grid and styling */}
      <style>{`
        .thumbnail-grid {
          display: grid;
          gap: 0.5rem;
          padding: 0.5rem;
        }

        /* Mobile: 3 columns */
        @media (max-width: 640px) {
          .thumbnail-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 0.25rem;
            padding: 0.5rem;
          }
        }

        /* Small tablets and up: 4-5 columns */
        @media (min-width: 641px) and (max-width: 1023px) {
          .thumbnail-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 0.5rem;
            padding: 1rem;
          }
        }

        /* Desktop: 5-6 columns */
        @media (min-width: 1024px) {
          .thumbnail-grid {
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 1rem;
            padding: 1rem;
          }
        }

        .thumb-card {
          aspect-ratio: 1 / 1;
          position: relative;
        }
      `}</style>
    </div>
  );
}
