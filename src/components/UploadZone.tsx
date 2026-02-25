interface UploadZoneProps {
  onFile: (file: File) => void;
  isProcessing: boolean;
}

export function UploadZone({ onFile, isProcessing }: UploadZoneProps) {
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.csv') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      onFile(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  };

  return (
    <label
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all ${
        isProcessing
          ? 'border-arkad-accent/50 bg-arkad-accent/10'
          : 'border-arkad-border bg-arkad-surface/30 hover:border-arkad-accent/40 hover:bg-arkad-surface/50'
      }`}
    >
      <input
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleChange}
        className="hidden"
        disabled={isProcessing}
      />
      <div className="flex flex-col items-center gap-4 p-12">
        {isProcessing ? (
          <>
            <div className="h-14 w-14 animate-pulse rounded-full bg-arkad-accent/30" />
            <p className="text-arkad-accent font-medium">Analyzing your data...</p>
            <p className="text-sm text-gray-500">Charts, forecasts & insights in seconds</p>
          </>
        ) : (
          <>
            <div className="rounded-xl bg-arkad-surface p-4">
              <svg
                className="h-12 w-12 text-arkad-accent"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <div className="text-center">
              <p className="font-semibold text-white">Drop your spreadsheet here</p>
              <p className="mt-1 text-sm text-gray-500">or click to browse — CSV, XLSX, XLS</p>
            </div>
          </>
        )}
      </div>
    </label>
  );
}
