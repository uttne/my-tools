import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorPanelProps {
  error: string | null;
}

export const ErrorPanel: React.FC<ErrorPanelProps> = ({ error }) => {
  if (!error) return null;

  return (
    <div className="bg-red-50 border-t border-red-200 p-3 text-red-600 text-xs font-mono overflow-auto max-h-32 shrink-0 z-20 relative">
      <div className="flex items-center mb-1 font-bold">
        <AlertCircle className="w-3 h-3 mr-1" />
        Parse Error
      </div>
      {error}
    </div>
  );
};
