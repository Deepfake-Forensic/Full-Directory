import { checkReadiness } from './lib/analyze';
import { useState } from 'react';
import { MODELS, type PredictionModel } from './config/defaults';
import { ApiContract } from './components/ApiContract';
import { AppendBar, Dropzone } from './components/Dropzone';
import { Header } from './components/Header';
import { ModelPicker } from './components/ModelPicker';
import { Notice } from './components/Notice';
import { QueuePanel } from './components/queue/QueuePanel';
import { useAnalysis } from './hooks/useAnalysis';
import { useNotice } from './hooks/useNotice';
import { useVideoQueue } from './hooks/useVideoQueue';
import { formatRejectedFiles } from './lib/format';
import { isFailed, isRunnable } from './lib/queue';
import type { VideoQueueItem } from './types/detection';

export default function App() {
  const [checking, setChecking] = useState(false);
  const [model, setModel] = useState<PredictionModel>(MODELS[0]);
  const { notice, show, dismiss } = useNotice();
  const queue = useVideoQueue();
  const analysis = useAnalysis(queue.patchItems, model);

  const handleFilesSelected = (files: File[]) => {
    const rejected = queue.addFiles(files);
    if (rejected.length > 0) {
      show({ tone: 'warning', text: formatRejectedFiles(rejected) });
    } else {
      dismiss();
    }
  };

  const checkService = async () => {
    setChecking(true);
    try {
      await checkReadiness();
      show({ tone: 'success', text: 'The prediction service is ready.' });
    } catch (error) {
      show({ tone: 'warning', text: error instanceof Error ? error.message : 'Service unavailable.' });
    } finally {
      setChecking(false);
    }
  };

  const startAnalysis = (targets: VideoQueueItem[]) => {
    dismiss();
    void analysis.run(targets);
  };

  const analyzeOne = (id: string) =>
    startAnalysis(
      queue.items.filter((item) => item.id === id)
    );

  return (
    <div id="top" className="min-h-screen">
      <Header onCheck={checkService} checking={checking} />

      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="pt-12 pb-16 sm:pt-16">
          <div className="mb-9 max-w-2xl">
            <h1 className="font-display text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
              Check any video for signs of manipulation.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-soft">
              Select one or more videos. Analyze the queue to see a classification and confidence score for each file.
            </p>
          </div>

          {notice && <Notice notice={notice} onDismiss={dismiss} />}

          <div className="mb-5">
            <ModelPicker model={model} disabled={analysis.isRunning} onChange={setModel} />
          </div>

          {queue.items.length === 0 ? (
            <Dropzone onFilesSelected={handleFilesSelected} />
          ) : (
            <div className="space-y-4">
              <AppendBar onFilesSelected={handleFilesSelected} />
              <QueuePanel
                items={queue.items}
                isRunning={analysis.isRunning}
                onAnalyzeAll={() => startAnalysis(queue.items.filter(isRunnable))}
                onAnalyzeOne={analyzeOne}
                onRetryFailed={() => startAnalysis(queue.items.filter(isFailed))}
                onStop={analysis.stop}
                onRemove={queue.removeItem}
                onClear={queue.clearItems}
              />
            </div>
          )}
        </section>

        <ApiContract />
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto max-w-5xl px-5 py-8 text-meta font-semibold text-ink-soft sm:px-8">
          DeepTrace
        </div>
      </footer>

    </div>
  );
}
