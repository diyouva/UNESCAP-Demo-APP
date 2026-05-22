import { useState, useCallback } from "react";
import { Upload, FileJson, Loader2 } from "lucide-react";

interface Props {
  onFileLoaded: (data: { title: string; paragraphs: unknown[] }) => void;
  isClassifying: boolean;
}

export default function FileUpload({ onFileLoaded, isClassifying }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const json = JSON.parse(e.target?.result as string);
          const paragraphs = Array.isArray(json) ? json : json.paragraphs ?? [];
          const title = file.name.replace(/\.json$/i, "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          onFileLoaded({ title, paragraphs });
        } catch {
          alert("Invalid JSON file.");
        }
      };
      reader.readAsText(file);
    },
    [onFileLoaded]
  );

  return (
    <div
      className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer
        ${dragOver ? "border-[#009EDB] bg-[#009EDB]/5 scale-[1.01]" : "border-slate-300 hover:border-[#009EDB]/50 hover:bg-slate-50"}
        ${isClassifying ? "pointer-events-none opacity-60" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
      onClick={() => {
        if (isClassifying) return;
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".json";
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) handleFile(file);
        };
        input.click();
      }}
    >
      {isClassifying ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-12 h-12 text-[#009EDB] animate-spin" />
          <p className="text-lg font-semibold text-[#00405E]">Classifying regulation...</p>
          <p className="text-sm text-slate-500">Analyzing paragraphs against RDTII 2.1 framework</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          {fileName ? <FileJson className="w-12 h-12 text-[#009EDB]" /> : <Upload className="w-12 h-12 text-slate-400" />}
          <div>
            <p className="text-lg font-semibold text-[#00405E]">{fileName ?? "Drop regulation JSON here"}</p>
            <p className="text-sm text-slate-500 mt-1">
              {fileName ? "File loaded. Click Classify to proceed." : "or click to browse. Accepts JSON from the regulation scraper."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
