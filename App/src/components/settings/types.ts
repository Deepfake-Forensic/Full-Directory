import type { ApiConfig } from '@/types/detection';

export type UpdateDraft = <K extends keyof ApiConfig>(key: K, value: ApiConfig[K]) => void;
