import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from 'recharts';
import type { ParsedData } from '../lib/parser';
import { linearForecast } from '../lib/forecast';

const CHART_COLORS = ['#00d4aa', '#a78bfa', '#ffb347', '#f472b6', '#60a5fa'];

interface DataChartsProps {
  data: ParsedData;
  showForecast?: boolean;
}

export function DataCharts({ data, showForecast = false }: DataChartsProps) {
  const { headers, rows, numericColumns } = data;

  if (numericColumns.length === 0) {
    return (
      <div className="rounded-xl border border-arkad-border bg-arkad-surface/50 p-8 text-center text-gray-400">
        No numeric columns found for charting.
      </div>
    );
  }

  const primaryNumeric = numericColumns[0];
  const secondaryNumeric = numericColumns[1];
  const labelCol = headers.find((h) => !numericColumns.includes(h)) ?? headers[0];

  // Time series: use first column as x if it looks like labels/dates
  const isTimeSeries = rows.length > 5 && (labelCol || primaryNumeric);
  const chartData = rows.map((r, i) => ({
    name: String(r[labelCol] ?? r[headers[0]] ?? i + 1),
    [primaryNumeric]: r[primaryNumeric] as number,
    ...(secondaryNumeric ? { [secondaryNumeric]: r[secondaryNumeric] as number } : {}),
  }));

  // Forecast data
  let forecastData = chartData;
  const displayColumns = showForecast ? [primaryNumeric] : numericColumns.slice(0, 3);
  if (showForecast && chartData.length >= 3) {
    const values = chartData.map((d) => d[primaryNumeric] as number);
    const forecast = linearForecast(values, 5);
    forecastData = forecast.map((f) => ({
      name: f.index < chartData.length ? chartData[f.index].name : `F${f.index - chartData.length + 1}`,
      [primaryNumeric]: f.value,
    })) as typeof chartData;
  }

  // Decide chart type
  const uniqueNames = new Set(chartData.map((d) => d.name)).size;
  const usePie = uniqueNames <= 7 && chartData.length <= 10 && !secondaryNumeric;
  const useBar = chartData.length <= 15 || (uniqueNames <= 12 && !isTimeSeries);
  const useArea = isTimeSeries && chartData.length > 5;

  if (usePie) {
    return (
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey={primaryNumeric}
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {chartData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => [v.toLocaleString(), primaryNumeric]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  const chartProps = {
    data: forecastData,
    margin: { top: 5, right: 20, left: 0, bottom: 5 } as const,
  };

  const commonChildren = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" />
      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
      <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => (v > 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))} />
      <Tooltip contentStyle={{ background: '#16161d', border: '1px solid #2a2a35', borderRadius: '8px' }} />
      {displayColumns.map((col, i) =>
        useArea ? (
          <Area key={col} type="monotone" dataKey={col} stroke={CHART_COLORS[i]} fill={CHART_COLORS[i]} fillOpacity={0.4} strokeWidth={2} name={col} />
        ) : useBar ? (
          <Bar key={col} type="monotone" dataKey={col} stroke={CHART_COLORS[i]} fill={CHART_COLORS[i]} strokeWidth={2} name={col} />
        ) : (
          <Line key={col} type="monotone" dataKey={col} stroke={CHART_COLORS[i]} fill={CHART_COLORS[i]} strokeWidth={2} dot name={col} />
        )
      )}
      {showForecast && <ReferenceLine x={chartData.length - 0.5} stroke="#ffb347" strokeDasharray="4 4" />}
      {displayColumns.length > 1 && <Legend />}
    </>
  );

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        {useArea ? (
          <AreaChart {...chartProps}>{commonChildren}</AreaChart>
        ) : useBar ? (
          <BarChart {...chartProps}>{commonChildren}</BarChart>
        ) : (
          <LineChart {...chartProps}>{commonChildren}</LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
