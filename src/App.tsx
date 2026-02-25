import { useState, useCallback, useRef } from 'react';
import { UploadZone } from './components/UploadZone';
import { DataCharts } from './components/DataCharts';
import { InsightsPanel } from './components/InsightsPanel';
import { parseSpreadsheet } from './lib/parser';
import { generateInsights } from './lib/insights';
import { downloadReport } from './lib/downloadReport';
import type { ParsedData } from './lib/parser';
import type { Insight } from './lib/insights';

function App() {
  const chartRef = useRef<HTMLDivElement>(null);
  const insightsRef = useRef<HTMLDivElement>(null);
  const dataRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<ParsedData | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForecast, setShowForecast] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = useCallback(async () => {
    if (!data) return;
    setIsDownloading(true);
    try {
      await downloadReport(
        chartRef.current,
        insightsRef.current,
        dataRef.current,
        data,
        insights,
        showForecast
      );
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setIsDownloading(false);
    }
  }, [data, insights, showForecast]);

  const handleFile = useCallback(async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const parsed = await parseSpreadsheet(file);
      setData(parsed);
      const generated = generateInsights(
        parsed.rows,
        parsed.numericColumns,
        parsed.dateColumns[0]
      );
      setInsights(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file');
      setData(null);
      setInsights([]);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleReset = () => {
    setData(null);
    setInsights([]);
    setError(null);
    setShowForecast(false);
  };

  return (
    <div className="min-h-screen bg-arkad-dark">
      {/* Header */}
      <header className="border-b border-arkad-border bg-arkad-surface/50 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-arkad-accent/20">
              <span className="text-xl font-bold text-arkad-accent">A</span>
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-white">
                Arkad
              </h1>
              <p className="text-xs text-gray-500">AI Data Analyst</p>
            </div>
          </div>
          {data && (
            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={showForecast}
                  onChange={(e) => setShowForecast(e.target.checked)}
                  className="rounded border-arkad-border bg-arkad-surface text-arkad-accent focus:ring-arkad-accent"
                />
                <span className="text-sm text-gray-400">Show forecast</span>
              </label>
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center gap-2 rounded-lg bg-arkad-accent px-4 py-2 text-sm font-medium text-arkad-dark transition hover:bg-arkad-accentDim disabled:opacity-50"
              >
                {isDownloading ? (
                  'Preparing...'
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download report
                  </>
                )}
              </button>
              <button
                onClick={handleReset}
                className="rounded-lg border border-arkad-border px-4 py-2 text-sm text-gray-400 transition hover:border-arkad-accent/50 hover:text-arkad-accent"
              >
                New file
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {!data ? (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-white">
                Turn spreadsheets into charts, forecasts & insights
              </h2>
              <p className="mt-2 text-gray-500">in seconds</p>
            </div>
            <UploadZone onFile={handleFile} isProcessing={isProcessing} />
            {error && (
              <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-4 text-center text-rose-400">
                {error}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Charts */}
            <section>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                <span className="text-arkad-accent">▸</span> Charts
              </h3>
              <div ref={chartRef} className="rounded-xl border border-arkad-border bg-arkad-surface/50 p-6">
                <DataCharts data={data} showForecast={showForecast} />
              </div>
            </section>

            {/* Insights */}
            <section>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                <span className="text-arkad-accent">▸</span> AI Insights
              </h3>
              <div ref={insightsRef}>
                <InsightsPanel insights={insights} />
              </div>
            </section>

            {/* Data preview */}
            <section>
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
                <span className="text-arkad-accent">▸</span> Data preview
              </h3>
              <div ref={dataRef} className="overflow-x-auto rounded-xl border border-arkad-border">
                <table className="w-full text-left font-mono text-sm">
                  <thead>
                    <tr className="border-b border-arkad-border bg-arkad-surface/80">
                      {data.headers.map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 font-medium text-arkad-accent"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.slice(0, 10).map((row, i) => (
                      <tr
                        key={i}
                        className="border-b border-arkad-border/50 hover:bg-arkad-surface/30"
                      >
                        {data.headers.map((h) => (
                          <td key={h} className="px-4 py-2 text-gray-300">
                            {String(row[h] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.rows.length > 10 && (
                  <p className="px-4 py-2 text-xs text-gray-500">
                    Showing 10 of {data.rows.length} rows
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="mt-16 border-t border-arkad-border py-6 text-center text-sm text-gray-600">
        Arkad — Instant charts, forecasts & insights from your data
      </footer>
    </div>
  );
}

export default App;
