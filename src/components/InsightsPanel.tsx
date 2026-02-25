import type { Insight } from '../lib/insights';

const ICONS: Record<Insight['type'], string> = {
  trend: '📈',
  outlier: '⚠️',
  summary: '📊',
  correlation: '🔗',
  forecast: '🔮',
  anomaly: '⚡',
};

const TYPE_COLORS: Record<Insight['type'], string> = {
  trend: 'border-arkad-accent/50 bg-arkad-accent/5',
  outlier: 'border-amber-500/50 bg-amber-500/5',
  summary: 'border-arkad-violet/50 bg-arkad-violet/5',
  correlation: 'border-arkad-gold/50 bg-arkad-gold/5',
  forecast: 'border-cyan-500/50 bg-cyan-500/5',
  anomaly: 'border-rose-500/50 bg-rose-500/5',
};

interface InsightsPanelProps {
  insights: Insight[];
}

export function InsightsPanel({ insights }: InsightsPanelProps) {
  if (insights.length === 0) {
    return (
      <div className="rounded-xl border border-arkad-border bg-arkad-surface/50 p-6 text-center text-gray-400">
        Upload data to generate AI insights.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {insights.slice(0, 8).map((insight, i) => (
        <div
          key={i}
          className={`animate-slide-up rounded-lg border p-4 ${TYPE_COLORS[insight.type]}`}
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <div className="flex items-start gap-3">
            <span className="text-xl">{ICONS[insight.type]}</span>
            <div>
              <h4 className="font-semibold text-white">{insight.title}</h4>
              <p className="mt-1 text-sm text-gray-400">{insight.description}</p>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-arkad-border">
                  <div
                    className="h-full bg-arkad-accent"
                    style={{ width: `${insight.confidence * 100}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500">
                  {(insight.confidence * 100).toFixed(0)}% confidence
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
