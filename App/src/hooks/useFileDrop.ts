import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';

export function useFileDrop(onFiles: (files: File[]) => void) {
  const inputRef = useRef<HTMLInputElement>(null);
  const depth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const containerProps = {
    onDragEnter: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      depth.current += 1;
      if (event.dataTransfer.items.length > 0) setIsDragging(true);
    },
    onDragOver: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setIsDragging(false);
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      depth.current = 0;
      setIsDragging(false);
      if (event.dataTransfer.files.length > 0) onFiles(Array.from(event.dataTransfer.files));
    },
  };

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length > 0) onFiles(files);
  };

  return {
    isDragging,
    containerProps,
    inputRef,
    onInputChange,
    openPicker: () => inputRef.current?.click(),
  };
}
