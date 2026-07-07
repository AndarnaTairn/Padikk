import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  Bug,
} from "lucide-react";

import {
  parseSyllabus,
} from "../../shared/services/parser";

import type {
  PipelineResult,
  PipelineTimings,
  ValidationIssue,
  ParsedModule,
} from "../../shared/services/parser";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/** Mono-spaced scrollable text box */
function CodeBox({
  content,
  maxRows = 20,
}: {
  content: string;
  maxRows?: number;
}) {
  return (
    <pre
      className="bg-[#0d0f1a] border border-[#1e2a3a] rounded-xl p-4 overflow-auto font-mono text-xs text-emerald-300 leading-relaxed"
      style={{ maxHeight: `${maxRows * 1.6}rem` }}
    >
      {content || <span className="text-slate-600 italic">— empty —</span>}
    </pre>
  );
}

/** Pill badge */
function Badge({
  label,
  value,
  color = "indigo",
}: {
  label: string;
  value: string | number;
  color?: "indigo" | "violet" | "emerald" | "amber" | "rose";
}) {
  const colors = {
    indigo: "bg-indigo-500/10 border-indigo-500/30 text-indigo-300",
    violet: "bg-violet-500/10 border-violet-500/30 text-violet-300",
    emerald: "bg-emerald-500/10 border-emerald-500/30 text-emerald-300",
    amber: "bg-amber-500/10 border-amber-500/30 text-amber-300",
    rose: "bg-rose-500/10 border-rose-500/30 text-rose-300",
  };

  return (
    <div
      className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl border ${colors[color]}`}
    >
      <span className="text-2xl font-bold font-mono">{value}</span>
      <span className="text-xs uppercase tracking-widest opacity-70">{label}</span>
    </div>
  );
}

/** Section wrapper with collapsible header */
function Section({
  icon,
  title,
  badge,
  badgeColor = "indigo",
  children,
  defaultOpen = true,
}: {
  icon: React.ReactNode;
  title: string;
  badge?: string | number;
  badgeColor?: "indigo" | "violet" | "emerald" | "amber" | "rose";
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const badgeColors = {
    indigo: "bg-indigo-500/20 text-indigo-300",
    violet: "bg-violet-500/20 text-violet-300",
    emerald: "bg-emerald-500/20 text-emerald-300",
    amber: "bg-amber-500/20 text-amber-300",
    rose: "bg-rose-500/20 text-rose-300",
  };

  return (
    <div className="rounded-2xl border border-[#1e293b] bg-[#0f1220] overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-white/5 transition-colors"
      >
        <span className="text-indigo-400">{icon}</span>
        <span className="font-semibold text-slate-200 flex-1">{title}</span>
        {badge !== undefined && (
          <span
            className={`text-xs font-mono px-2 py-0.5 rounded-full ${badgeColors[badgeColor]}`}
          >
            {badge}
          </span>
        )}
        {open ? (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-slate-500" />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Timing row in the metrics table */
function TimingRow({
  label,
  ms,
  isTotal = false,
}: {
  label: string;
  ms: number;
  isTotal?: boolean;
}) {
  const pct = ms; // raw ms, no percentage here
  return (
    <div
      className={`flex items-center gap-3 py-2 ${isTotal ? "border-t border-[#1e293b] mt-1 pt-3 font-semibold" : ""}`}
    >
      <span
        className={`w-44 text-sm ${isTotal ? "text-slate-200" : "text-slate-400"}`}
      >
        {label}
      </span>
      <div className="flex-1 h-1.5 bg-[#1e293b] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${isTotal ? "bg-violet-500" : "bg-indigo-500"}`}
          style={{ width: `${Math.min(100, (ms / 2000) * 100)}%` }}
        />
      </div>
      <span
        className={`font-mono text-sm w-20 text-right ${isTotal ? "text-violet-300" : "text-indigo-300"}`}
      >
        {pct} ms
      </span>
    </div>
  );
}

/** Single module node in the parsed tree */
function ModuleNode({ mod }: { mod: ParsedModule }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="mb-2">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="flex items-center gap-2 w-full text-left group"
      >
        <span className="text-indigo-400 transition-transform duration-150">
          {expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </span>
        <span className="font-semibold text-slate-200 group-hover:text-indigo-300 transition-colors">
          {mod.title}
        </span>
        <span className="ml-2 text-xs text-slate-600 font-mono">
          {mod.topics.length} topics
        </span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="ml-6 mt-1 space-y-0.5 overflow-hidden"
          >
            {mod.topics.length === 0 ? (
              <li className="text-slate-600 italic text-sm">No topics detected</li>
            ) : (
              mod.topics.map((topic, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                  <span className="text-indigo-500 mt-0.5 shrink-0">•</span>
                  <span>{topic}</span>
                </li>
              ))
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Validation issue row */
function IssueRow({ issue }: { issue: ValidationIssue }) {
  const isError = issue.type === "error";
  return (
    <div
      className={`flex items-start gap-3 p-3 rounded-xl border ${
        isError
          ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
          : "bg-amber-500/10 border-amber-500/30 text-amber-300"
      }`}
    >
      {isError ? (
        <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
      ) : (
        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
      )}
      <div>
        {issue.moduleTitle && (
          <p className="text-xs opacity-70 mb-0.5">{issue.moduleTitle}</p>
        )}
        <p className="text-sm">{issue.message}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Debug Page
// ---------------------------------------------------------------------------

export default function ParserDebugPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [pipeline, setPipeline] = useState<PipelineResult | null>(null);
  const [timings, setTimings] = useState<PipelineTimings | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runPipeline = useCallback(async (file: File) => {
    setFileName(file.name);
    setIsRunning(true);
    setError(null);
    setPipeline(null);
    setTimings(null);

    try {
      const { pipeline: p, timings: t } = await parseSyllabus(file);
      setPipeline(p);
      setTimings(t);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Unknown error occurred.");
    } finally {
      setIsRunning(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) runPipeline(file);
    },
    [runPipeline]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.currentTarget.files?.[0];
      if (file) runPipeline(file);
      e.currentTarget.value = "";
    },
    [runPipeline]
  );

  // Computed stats
  const totalTopics = pipeline
    ? pipeline.modules.reduce((s, m) => s + m.topics.length, 0)
    : 0;
  const avgTopics = pipeline?.modules.length
    ? (totalTopics / pipeline.modules.length).toFixed(1)
    : "—";

  return (
    <div className="min-h-screen bg-[#080b14] text-slate-300">
      {/* Header */}
      <header className="border-b border-[#1e293b] px-6 py-4 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-indigo-500/20">
          <Bug className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-slate-100">
            Parser Debug Tool
          </h1>
          <p className="text-xs text-slate-500">
            Development only · Padikk Syllabus Pipeline Inspector
          </p>
        </div>
        <div className="ml-auto">
          <span className="text-xs font-mono text-slate-600 border border-[#1e293b] rounded-md px-2 py-1">
            /debug/parser
          </span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 p-10 text-center cursor-pointer ${
            isDragging
              ? "border-indigo-500 bg-indigo-500/10"
              : "border-[#1e293b] bg-[#0f1220] hover:border-indigo-500/50 hover:bg-indigo-500/5"
          }`}
        >
          <input
            id="debug-file-upload"
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="pointer-events-none">
            <Upload
              className={`w-10 h-10 mx-auto mb-3 transition-colors ${
                isDragging ? "text-indigo-400" : "text-slate-600"
              }`}
            />
            <p className="text-slate-300 font-medium">
              Drop a PDF or TXT syllabus here
            </p>
            <p className="text-slate-600 text-sm mt-1">
              or click to browse
            </p>
          </div>
        </div>

        {/* Running indicator */}
        {isRunning && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300">
            <div className="w-4 h-4 border-2 border-indigo-400/40 border-t-indigo-400 rounded-full animate-spin shrink-0" />
            <span className="text-sm">
              Running pipeline on <strong>{fileName}</strong>…
            </span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
            <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Results */}
        {pipeline && timings && (
          <AnimatePresence>
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* File info banner */}
              <div className="flex items-center gap-3 p-4 rounded-xl bg-[#0f1220] border border-[#1e293b]">
                <FileText className="w-5 h-5 text-indigo-400 shrink-0" />
                <span className="text-sm text-slate-300 flex-1 truncate font-mono">
                  {fileName}
                </span>
                <span className="text-xs text-slate-600">
                  {pipeline.raw.pageCount} page{pipeline.raw.pageCount !== 1 ? "s" : ""}
                </span>
                {pipeline.validation.valid ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                <Badge
                  label="Pages"
                  value={pipeline.raw.pageCount}
                  color="indigo"
                />
                <Badge
                  label="Chars"
                  value={pipeline.raw.text.length.toLocaleString()}
                  color="violet"
                />
                <Badge
                  label="Modules"
                  value={pipeline.modules.length}
                  color="emerald"
                />
                <Badge
                  label="Topics"
                  value={totalTopics}
                  color="amber"
                />
                <Badge
                  label="Avg / Mod"
                  value={avgTopics}
                  color="indigo"
                />
                <Badge
                  label="Issues"
                  value={pipeline.validation.issues.length}
                  color={pipeline.validation.issues.length > 0 ? "rose" : "emerald"}
                />
              </div>

              {/* Timing metrics */}
              <Section
                icon={<Clock className="w-4 h-4" />}
                title="Timing Metrics"
                badge={`${timings.totalMs} ms`}
                badgeColor="violet"
              >
                <div className="mt-2">
                  <TimingRow label="PDF Extraction" ms={timings.extractionMs} />
                  <TimingRow label="Text Cleaning" ms={timings.cleaningMs} />
                  <TimingRow label="Module Detection" ms={timings.moduleDetectionMs} />
                  <TimingRow label="Topic Detection" ms={timings.topicDetectionMs} />
                  <TimingRow label="Validation" ms={timings.validationMs} />
                  <TimingRow label="Total" ms={timings.totalMs} isTotal />
                </div>
              </Section>

              {/* Raw extraction */}
              <Section
                icon={<BarChart3 className="w-4 h-4" />}
                title="Raw Extraction"
                badge={`${pipeline.raw.text.length.toLocaleString()} chars`}
                defaultOpen={false}
              >
                <CodeBox
                  content={pipeline.raw.text.slice(0, 8000) + (pipeline.raw.text.length > 8000 ? "\n\n[truncated for display…]" : "")}
                />
              </Section>

              {/* Cleaned text */}
              <Section
                icon={<FileText className="w-4 h-4" />}
                title="Cleaned Text"
                badge={`${pipeline.cleaned.length.toLocaleString()} chars`}
                defaultOpen={false}
              >
                <div className="mb-3 text-xs text-slate-500">
                  Removed{" "}
                  <span className="text-amber-400">
                    {pipeline.raw.text.length - pipeline.cleaned.length}
                  </span>{" "}
                  characters (page numbers, headers, footers, repeated stamps)
                </div>
                <CodeBox
                  content={pipeline.cleaned.slice(0, 8000) + (pipeline.cleaned.length > 8000 ? "\n\n[truncated for display…]" : "")}
                />
              </Section>

              {/* Detected Modules (raw) */}
              <Section
                icon={<ChevronRight className="w-4 h-4" />}
                title="Detected Modules (raw)"
                badge={pipeline.rawModules.length}
                defaultOpen={false}
              >
                <div className="space-y-3 mt-2">
                  {pipeline.rawModules.map((mod) => (
                    <div
                      key={mod.id}
                      className="rounded-xl border border-[#1e293b] p-4"
                    >
                      <p className="text-sm font-semibold text-slate-200 mb-1">
                        {mod.title}
                      </p>
                      <p className="text-xs text-slate-500 font-mono mb-2">
                        id: {mod.id}
                      </p>
                      <CodeBox
                        content={mod.bodyText.slice(0, 600) + (mod.bodyText.length > 600 ? "…" : "")}
                        maxRows={8}
                      />
                    </div>
                  ))}
                </div>
              </Section>

              {/* Parsed Module → Topic Tree */}
              <Section
                icon={<ChevronDown className="w-4 h-4" />}
                title="Parsed Module Tree"
                badge={`${pipeline.modules.length} modules · ${totalTopics} topics`}
                badgeColor="emerald"
              >
                <div className="mt-3 space-y-3">
                  {pipeline.modules.map((mod) => (
                    <ModuleNode key={mod.id} mod={mod} />
                  ))}
                </div>
              </Section>

              {/* Validation results */}
              <Section
                icon={
                  pipeline.validation.valid ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  )
                }
                title="Validation Results"
                badge={
                  pipeline.validation.valid
                    ? "PASS"
                    : `${pipeline.validation.issues.filter((i) => i.type === "error").length} error(s)`
                }
                badgeColor={pipeline.validation.valid ? "emerald" : "rose"}
              >
                {pipeline.validation.issues.length === 0 ? (
                  <div className="flex items-center gap-2 text-emerald-400 text-sm mt-2">
                    <CheckCircle className="w-4 h-4" />
                    No issues detected — parser output looks good.
                  </div>
                ) : (
                  <div className="space-y-2 mt-2">
                    {pipeline.validation.issues.map((issue, i) => (
                      <IssueRow key={i} issue={issue} />
                    ))}
                  </div>
                )}
              </Section>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Empty state */}
        {!pipeline && !isRunning && !error && (
          <div className="text-center py-16 text-slate-600">
            <Bug className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-sm">Upload a syllabus file to inspect the pipeline stages.</p>
          </div>
        )}
      </div>
    </div>
  );
}

