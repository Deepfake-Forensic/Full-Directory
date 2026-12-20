import type { ApiConfig } from '@/types/detection';

export type ContractTab = 'single' | 'batch' | 'response' | 'curl';

export const CONTRACT_TABS: ReadonlyArray<{ id: ContractTab; label: string }> = [
  { id: 'single', label: 'Single request' },
  { id: 'batch', label: 'Batch request' },
  { id: 'response', label: 'Response JSON' },
  { id: 'curl', label: 'cURL' },
];

const PLACEHOLDER_ENDPOINT = 'https://your-model-api.example.com/predict';

export function buildContractSnippets(config: ApiConfig): Record<ContractTab, string> {
  const endpoint = config.endpoint.trim() || PLACEHOLDER_ENDPOINT;

  return {
    single: `POST ${endpoint}
Content-Type: multipart/form-data

${config.fileFieldName}: <binary video file>
sampling: "${config.sampling}"
threshold: "${config.threshold}"
filename: "interview-clip.mp4"`,
    batch: `POST ${endpoint}
Content-Type: multipart/form-data

${config.batchFieldName}: <binary video file 1>
${config.batchFieldName}: <binary video file 2>
sampling: "${config.sampling}"
threshold: "${config.threshold}"
filenames: [{"id":"...","name":"clip-1.mp4"},{"id":"...","name":"clip-2.mp4"}]`,
    response: `// Single video JSON response (flexible field names supported)
{
  "label": "deepfake",
  "confidence": 0.942,
  "fake_probability": 0.942,
  "processing_ms": 1840,
  "model": "your-model-identifier",
  "frame_scores": [0.12, 0.28, 0.79, 0.95, 0.91]
}

// For batch mode, wrap entries in "results": [...]`,
    curl: `curl -X POST "${endpoint}" \\
  -F "${config.fileFieldName}=@clip.mp4" \\
  -F "sampling=${config.sampling}" \\
  -F "threshold=${config.threshold}"`,
  };
}
