import type { ChangeEventHandler, RefObject } from 'react';
import { Plus, Upload } from 'lucide-react';
import { VIDEO_ACCEPT_ATTRIBUTE } from '@/config/defaults';
import { useFileDrop } from '@/hooks/useFileDrop';
import { cn } from '@/lib/cn';
import { Button } from './ui/Button';
import { FrameStrip } from './FrameStrip';

interface DropzoneProps {
  onFilesSelected: (files: File[]) => void;
}

interface FileInputProps {
  inputRef: RefObject<HTMLInputElement | null>;
  label: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
}

function HiddenFileInput({ inputRef, label, onChange }: FileInputProps) {
  return (
    <input
      ref={inputRef}
      type="file"
      multiple
      accept={VIDEO_ACCEPT_ATTRIBUTE}
      onChange={onChange}
      className="hidden"
      aria-label={label}
    />
  );
}

export function Dropzone({ onFilesSelected }: DropzoneProps) {
  const { isDragging, containerProps, inputRef, onInputChange, openPicker } =
    useFileDrop(onFilesSelected);

  return (
    <div
      {...containerProps}
      className={cn(
        'rounded border bg-panel p-5 transition-colors sm:p-8',
        isDragging ? 'border-ink' : 'border-rule'
      )}
    >
      <HiddenFileInput
        inputRef={inputRef}
        label="Select one or more video files"
        onChange={onInputChange}
      />

      <FrameStrip scanning={isDragging} />

      <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-medium tracking-tight">
            {isDragging ? 'Release to add videos' : 'Drop videos to begin'}
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-soft">
            MP4, WebM, MOV, MKV, AVI and OGG, up to 100 MiB per file. Previews and metadata are read in your browser
            before anything is sent.
          </p>
        </div>
        <Button variant="primary" size="lg" icon={Upload} onClick={openPicker}>
          Select videos
        </Button>
      </div>
    </div>
  );
}

export function AppendBar({ onFilesSelected }: DropzoneProps) {
  const { isDragging, containerProps, inputRef, onInputChange, openPicker } =
    useFileDrop(onFilesSelected);

  return (
    <div
      {...containerProps}
      className={cn(
        'flex flex-wrap items-center justify-between gap-4 rounded border border-dashed px-5 py-3 transition-colors',
        isDragging ? 'border-ink bg-panel' : 'border-rule-strong'
      )}
    >
      <HiddenFileInput inputRef={inputRef} label="Add more video files" onChange={onInputChange} />
      <span className="text-sm text-ink-soft">
        {isDragging ? 'Release to add to the queue' : 'Drop more videos here to extend the queue'}
      </span>
      <Button size="sm" icon={Plus} onClick={openPicker}>
        Add videos
      </Button>
    </div>
  );
}
