import * as ss from 'simple-statistics';

export interface Insight {
  type: 'trend' | 'outlier' | 'summary' | 'correlation' | 'forecast' | 'anomaly';
  title: string;
  description: string;
  confidence: number;
  metric?: string;
  value?: number;
}

export function generateInsights(
  data: Record<string, string | number>[],
  numericColumns: string[],
  _dateColumn?: string
): Insight[] {
  const insights: Insight[] = [];

  for (const col of numericColumns) {
    const values = data
      .map((r) => r[col])
      .filter((v): v is number => typeof v === 'number' && !isNaN(v));

    if (values.length < 2) continue;

    const mean = ss.mean(values);
    const stdev = ss.standardDeviation(values);
    const min = Math.min(...values);
    const max = Math.max(...values);

    // Summary insight
    insights.push({
      type: 'summary',
      title: `${col} Overview`,
      description: `Average: ${mean.toFixed(2)}, Range: ${min.toFixed(2)} - ${max.toFixed(2)}. ${values.length} data points.`,
      confidence: 1,
      metric: col,
      value: mean,
    });

    // Trend detection (linear regression)
    const x = values.map((_, i) => i);
    try {
      const regression = ss.linearRegression(x.map((xi) => [xi, values[xi]]));
      const slope = regression.m;
      const r2 = ss.rSquared(
        x.map((xi) => [xi, values[xi]]),
        (x: number) => regression.m * x + regression.b
      );

      if (Math.abs(slope) > (max - min) / values.length / 10) {
        const direction = slope > 0 ? 'increasing' : 'decreasing';
        const strength = Math.abs(r2) > 0.7 ? 'strong' : Math.abs(r2) > 0.4 ? 'moderate' : 'mild';
        insights.push({
          type: 'trend',
          title: `${col} Trend`,
          description: `${strength.charAt(0).toUpperCase() + strength.slice(1)} ${direction} trend (R² = ${(r2 * 100).toFixed(1)}%).`,
          confidence: Math.min(0.95, 0.5 + Math.abs(r2) / 2),
          metric: col,
          value: slope,
        });
      }
    } catch {
      // Skip if regression fails
    }

    // Outlier detection
    if (stdev > 0) {
      const zScores = values.map((v) => (v - mean) / stdev);
      const outliers = zScores.filter((z) => Math.abs(z) > 2);
      if (outliers.length > 0) {
        insights.push({
          type: 'outlier',
          title: `${col} Outliers`,
          description: `Found ${outliers.length} potential outlier(s) (|z| > 2). Worth investigating.`,
          confidence: 0.85,
          metric: col,
        });
      }
    }
  }

  // Correlation between first two numeric columns
  if (numericColumns.length >= 2) {
    const [col1, col2] = numericColumns;
    const v1 = data.map((r) => r[col1]).filter((v): v is number => typeof v === 'number' && !isNaN(v));
    const v2 = data.map((r) => r[col2]).filter((v): v is number => typeof v === 'number' && !isNaN(v));
    const len = Math.min(v1.length, v2.length);
    if (len >= 3) {
      try {
        const corr = ss.sampleCorrelation(v1.slice(0, len), v2.slice(0, len));
        if (Math.abs(corr) > 0.5) {
          const rel = corr > 0 ? 'positive' : 'negative';
          insights.push({
            type: 'correlation',
            title: `${col1} ↔ ${col2}`,
            description: `${rel.charAt(0).toUpperCase() + rel.slice(1)} correlation (r = ${corr.toFixed(2)}).`,
            confidence: Math.min(0.9, 0.5 + Math.abs(corr) / 2),
            metric: `${col1}-${col2}`,
            value: corr,
          });
        }
      } catch {
        // Skip
      }
    }
  }

  return insights.sort((a, b) => b.confidence - a.confidence);
}
