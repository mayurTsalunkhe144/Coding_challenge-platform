import React from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

interface DialogContentProps {
  className?: string;
  children: React.ReactNode;
}

interface DialogHeaderProps {
  children: React.ReactNode;
}

interface DialogTitleProps {
  className?: string;
  children: React.ReactNode;
}

export const Dialog = ({ open, onOpenChange, children }: DialogProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/50" 
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export const DialogContent = ({ className = '', children }: DialogContentProps) => (
  <div className={`bg-white rounded-lg shadow-lg p-6 w-full max-w-md mx-4 ${className}`}>
    {children}
  </div>
);

export const DialogHeader = ({ children }: DialogHeaderProps) => (
  <div className="mb-4">
    {children}
  </div>
);

export const DialogTitle = ({ className = '', children }: DialogTitleProps) => (
  <h2 className={`text-lg font-semibold ${className}`}>
    {children}
  </h2>
);