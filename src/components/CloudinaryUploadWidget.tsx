import { useEffect, useRef } from 'react';

interface CloudinaryUploadWidgetProps {
  onUploadSuccess: (url: string) => void;
  buttonText?: string;
  buttonClassName?: string;
  folder?: string;
  maxFiles?: number;
}

// Declaração global para o widget do Cloudinary
declare global {
  interface Window {
    cloudinary: any;
  }
}

export function CloudinaryUploadWidget({
  onUploadSuccess,
  buttonText = 'Upload Image',
  buttonClassName = 'px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all',
  folder = 'loja-roupas',
  maxFiles = 1,
}: CloudinaryUploadWidgetProps) {
  const widgetRef = useRef<any>(null);
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  useEffect(() => {
    // Carrega o script do Cloudinary se ainda não foi carregado
    if (!window.cloudinary) {
      const script = document.createElement('script');
      script.src = 'https://upload-widget.cloudinary.com/global/all.js';
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        initializeWidget();
      };
    } else {
      initializeWidget();
    }

    return () => {
      // Cleanup do widget quando o componente é desmontado
      if (widgetRef.current) {
        widgetRef.current.destroy();
      }
    };
  }, []);

  const initializeWidget = () => {
    if (!cloudName || !uploadPreset) {
      console.error('Cloudinary credentials not configured. Please set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env');
      return;
    }

    widgetRef.current = window.cloudinary.createUploadWidget(
      {
        cloudName: cloudName,
        uploadPreset: uploadPreset,
        folder: folder,
        sources: ['local', 'url', 'camera'],
        multiple: maxFiles > 1,
        maxFiles: maxFiles,
        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        maxFileSize: 5000000, // 5MB
        cropping: false,
        showSkipCropButton: true,
        croppingAspectRatio: 1,
        theme: 'minimal',
        styles: {
          palette: {
            window: '#0f172a',
            windowBorder: '#10b981',
            tabIcon: '#10b981',
            menuIcons: '#ffffff',
            textDark: '#000000',
            textLight: '#ffffff',
            link: '#10b981',
            action: '#10b981',
            inactiveTabIcon: '#64748b',
            error: '#ef4444',
            inProgress: '#10b981',
            complete: '#10b981',
            sourceBg: '#1e293b',
          },
        },
      },
      (error: any, result: any) => {
        if (!error && result && result.event === 'success') {
          console.log('Upload successful:', result.info);
          onUploadSuccess(result.info.secure_url);
        }
        if (error) {
          console.error('Upload error:', error);
        }
      }
    );
  };

  const openWidget = () => {
    if (widgetRef.current) {
      widgetRef.current.open();
    } else {
      console.error('Cloudinary widget not initialized');
    }
  };

  return (
    <button
      type="button"
      onClick={openWidget}
      className={buttonClassName}
    >
      {buttonText}
    </button>
  );
}
