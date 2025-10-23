
import React from 'react';

interface CardProps {
  step: string;
  title: string;
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ step, title, children }) => {
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg overflow-hidden">
      <div className="p-5 sm:p-6">
        <div className="flex items-center mb-4">
          <div className="flex-shrink-0 bg-purple-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-white">
            {step}
          </div>
          <h2 className="ml-4 text-xl font-bold text-gray-200">{title}</h2>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Card;
