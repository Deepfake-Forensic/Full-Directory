import { useEffect, useRef } from 'react';
import type { ApiConfig } from '@/types/detection';
import { SettingsForm } from './SettingsForm';

interface SettingsDialogProps {
  isOpen: boolean;
  config: ApiConfig;
  onClose: () => void;
  onSave: (next: ApiConfig) => void;
}

export function SettingsDialog({ isOpen, config, onClose, onSave }: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      aria-labelledby="api-settings-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {isOpen && <SettingsForm config={config} onClose={onClose} onSave={onSave} />}
    </dialog>
  );
}
