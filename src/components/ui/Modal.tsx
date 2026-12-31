import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}) => {
  const [visible, setVisible] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setVisible(true);
      setClosing(false);
      return;
    }
    if (!visible) return;
    setClosing(true);
    const timeout = window.setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 220);
    return () => window.clearTimeout(timeout);
  }, [open, visible]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm ${
        closing ? 'animate-fade-out pointer-events-none' : 'animate-fade-in'
      }`}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} titanium-panel bg-titanium-900 border-slateBorderHover shadow-2xl overflow-hidden ${
          closing ? 'animate-modal-out' : 'animate-scale-in'
        } max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-slateBorder">
          <div>
            <h2 className="text-base font-semibold text-titanium-50 font-display tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-titanium-400 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-titanium-400 hover:text-titanium-100 hover:bg-titanium-800 hover:rotate-90 transition-all duration-300 ease-smooth"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
