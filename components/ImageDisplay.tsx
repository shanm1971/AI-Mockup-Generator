
import React from 'react';
import Spinner from './Spinner';

interface ImageDisplayProps {
  title: string;
  src: string | null;
  loading: boolean;
  mimeType?: string | null;
  isLarge?: boolean;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ title, src, loading, mimeType, isLarge = false }) => {
  if (!src && !loading) {
    return null;
  }
  
  const containerClasses = isLarge 
    ? "bg-gray-800/50 border border-gray-700 rounded-xl p-4 w-full"
    : "bg-gray-800/50 border border-gray-700 rounded-xl p-4";
  
  const imageContainerClasses = isLarge 
    ? "w-full aspect-square bg-gray-900/50 rounded-lg flex items-center justify-center"
    : "w-full aspect-square bg-gray-900/50 rounded-lg flex items-center justify-center";

  return (
    <div className={containerClasses}>
      <h3 className="text-lg font-semibold text-gray-300 mb-3">{title}</h3>
      <div className={imageContainerClasses}>
        {loading ? (
          <Spinner />
        ) : src ? (
          <img
            src={`data:${mimeType || 'image/png'};base64,${src}`}
            alt={title}
            className="object-contain w-full h-full rounded-md"
          />
        ) : (
           <div className="text-gray-500">No Image</div>
        )}
      </div>
    </div>
  );
};

export default ImageDisplay;
