import { checkReadiness } from './lib/analyze';
import { useState } from 'react';
import { MODELS, type PredictionModel } from './config/defaults';
import { ApiContract } from './components/ApiContract';
import { AppendBar, Dropzone } from './components/Dropzone';
import { Header } from './components/Header';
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

      <main className="mx-auto max-w-4xl px-6">
        <section className="pt-14 pb-14 sm:pt-20">
          <div className="mb-10 max-w-2xl">
            <h1 className="font-display text-4xl leading-[1.08] font-medium tracking-tight text-balance sm:text-5xl">
              Check any video for signs of manipulation.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
              Select one or more videos. Analyze the queue to see a classification and confidence score for each file.
            </p>
          </div>

          {notice && <Notice notice={notice} onDismiss={dismiss} />}

          <label className="mb-4 flex flex-wrap items-center gap-3 text-sm font-medium">
            Model
            <select
              value={model.route}
              disabled={analysis.isRunning}
              onChange={event => {
                const selected = MODELS.find(option => option.route === event.target.value);
                if (selected) setModel(selected);
              }}
              className="rounded border border-rule bg-panel px-3 py-2 text-ink"
            >
              {MODELS.map(option => <option key={option.route} value={option.route}>{option.label}</option>)}
            </select>
          </label>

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
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-ink-soft">
          <span>DeepTrace</span>
          <span>Videos stay in your browser until you send them to your API.</span>
        </div>
      </footer>

    </div>
  );
}
