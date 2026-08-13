
import React from 'react';
import { ImageUploadProps } from '../types';
import { TrashIcon, StethoscopeIcon, PillBottleIcon, CameraPlusIcon, PlusIcon } from './Icons';

interface ExtendedProps extends ImageUploadProps {
  iconType: 'prescription' | 'strip';
}

export const ImageUploader: React.FC<ExtendedProps> = ({ 
  id, 
  label, 
  images, 
  onAddImage, 
  onRemoveImage,
  iconType,
  texts
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach(file => onAddImage(file));
      // Reset input value so same file can be selected again if needed
      e.target.value = ''; 
    }
  };

  return (
    <div className="flex flex-col w-full">
      <div className="bg-white rounded-[24px] shadow-sm border border-gray-200 p-4 md:p-5 flex flex-col transition-all duration-300 hover:shadow-md">
        
        {/* Header */}
        <div className="flex items-center mb-4">
          <div className="bg-[#EAF4FF] p-3 rounded-2xl mr-4 shadow-sm flex-shrink-0 border border-blue-100">
             {iconType === 'prescription' ? <StethoscopeIcon /> : <PillBottleIcon />}
          </div>
          <div className="flex flex-col">
            <label className="text-xl font-bold text-gray-900 tracking-tight leading-tight">
              {label}
            </label>
            <span className="text-sm text-gray-600 font-medium mt-0.5">
              {images.length > 0 ? `${images.length} image(s) uploaded` : 'Upload clear photos'}
            </span>
          </div>
        </div>
        
        {/* Content Area */}
        {images.length === 0 ? (
          // Empty State - Big Upload Box
          <label 
            htmlFor={id} 
            className="flex-grow flex flex-col items-center justify-center min-h-[200px] border-3 border-dashed border-gray-300 rounded-[20px] cursor-pointer bg-gray-50 hover:bg-blue-50/50 hover:border-blue-300 transition-all duration-300 group relative overflow-hidden active:scale-[0.99]"
          >
            <div className="flex flex-col items-center justify-center p-4 text-center z-10 w-full">
              <div className="bg-white p-4 rounded-full shadow-sm mb-3 text-[#0056b3] group-hover:scale-110 transition-transform duration-300 border border-gray-100">
                 <CameraPlusIcon />
              </div>
              <p className="text-lg text-gray-700 font-bold px-4 leading-tight group-hover:text-[#0056b3] transition-colors">
                 {texts.uploadAction}
              </p>
            </div>
            <input 
              id={id} 
              type="file" 
              className="hidden" 
              accept="image/*"
              multiple
              onChange={handleFileChange} 
            />
          </label>
        ) : (
          // Gallery Grid State
          <div className="grid grid-cols-2 gap-3">
            {images.map((img, index) => (
              <div key={index} className="relative h-48 w-full rounded-[16px] overflow-hidden shadow-sm group border border-gray-200 hover:border-[#0056b3] transition-all">
                <img 
                  src={img} 
                  alt={`${label} ${index + 1}`} 
                  className="w-full h-full object-cover" 
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                  <button
                    onClick={() => onRemoveImage(index)}
                    className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow-lg transform active:scale-90 transition-transform min-w-[44px] min-h-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-red-400"
                    title="Remove image"
                    aria-label="Remove image"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
            
            {/* Add More Tile */}
            <label 
              htmlFor={id}
              className="h-48 w-full flex flex-col items-center justify-center border-2 border-dashed border-blue-300 rounded-[16px] cursor-pointer bg-blue-50 hover:bg-blue-100 hover:border-[#0056b3] transition-all group active:scale-95 shadow-sm"
            >
              <div className="bg-white p-3 rounded-full shadow-sm text-[#0056b3] group-hover:scale-110 transition-transform border border-blue-100">
                <PlusIcon />
              </div>
              <span className="text-sm font-bold text-[#004494] mt-2 bg-white/80 px-2 py-0.5 rounded-md shadow-sm border border-blue-100">Add More</span>
              <input 
                id={id} 
                type="file" 
                className="hidden" 
                accept="image/*"
                multiple
                onChange={handleFileChange} 
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
