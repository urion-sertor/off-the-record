import { useId, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type { DatasetRole, ParsedDataset } from '../../core/parser';
import type { Locale } from '../../core/stories';
import { formatInteger } from '../i18n/formatters';
import { UI_MESSAGES } from '../i18n/messages';

interface DatasetDropSlotProps {
  slotRole: DatasetRole;
  title: string;
  hint: string;
  badge?: string;
  required?: boolean;
  multiple?: boolean;
  datasets: readonly ParsedDataset[];
  locale: Locale;
  isLoading: boolean;
  onFilesSelected: (files: File[], slotRole: DatasetRole) => void;
  onChangeRole: (datasetId: string, nextRole: DatasetRole) => void;
  onRemoveDataset: (datasetId: string) => void;
}

export function DatasetDropSlot({
  slotRole,
  title,
  hint,
  badge,
  required = false,
  multiple = false,
  datasets,
  locale,
  isLoading,
  onFilesSelected,
  onChangeRole,
  onRemoveDataset,
}: DatasetDropSlotProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [expandedWarningsId, setExpandedWarningsId] = useState<string | null>(null);
  const t = UI_MESSAGES[locale];

  const hasFiles = datasets.length > 0;

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const dropped = Array.from(event.dataTransfer.files).filter(
      (file) => file.name.toLowerCase().endsWith('.csv') || file.type === 'text/csv',
    );
    const filesToPass = dropped.length > 0 ? dropped : Array.from(event.dataTransfer.files);
    if (filesToPass.length > 0) {
      onFilesSelected(filesToPass, slotRole);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (selected.length > 0) {
      onFilesSelected(selected, slotRole);
    }
  }

  const borderStyle = isDragging
    ? 'border-[var(--accent-vermilion)] bg-[var(--bg-elevated)]'
    : hasFiles
      ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
      : required
        ? 'border-dashed border-[var(--ink-muted)] bg-[var(--bg-surface)]/80 hover:border-[var(--ink-secondary)]'
        : 'border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--ink-muted)]';

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`border transition-colors ${borderStyle} ${required ? 'p-4 sm:p-5' : 'p-3.5 sm:p-4'}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {hasFiles ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[var(--state-ok)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            ) : (
              <FileSpreadsheet
                className={`h-4 w-4 shrink-0 ${
                  required ? 'text-[var(--accent-vermilion)]' : 'text-[var(--ink-secondary)]'
                }`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            )}
            <h3 className="text-sm font-medium text-[var(--ink-primary)]">{title}</h3>
            {badge ? (
              <span
                className={`font-mono-tabular text-[10px] tracking-[0.14em] uppercase ${
                  hasFiles ? 'text-[var(--state-ok)]' : 'text-[var(--accent-vermilion)]'
                }`}
              >
                {badge}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">{hint}</p>
        </div>

        <label
          htmlFor={inputId}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            isLoading ? 'pointer-events-none opacity-60' : ''
          } ${
            hasFiles
              ? 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)]/60 hover:text-[var(--ink-primary)]'
              : required
                ? 'border-[var(--ink-secondary)]/60 bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent-vermilion)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          {multiple && hasFiles ? (
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Upload className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          )}
          <span>
            {isDragging
              ? t.landing.dropzoneActive
              : hasFiles
                ? multiple
                  ? t.landing.dropzoneAddMore
                  : t.landing.dropzoneReplace
                : t.landing.dropzoneCta}
          </span>
          <input
            id={inputId}
            type="file"
            accept=".csv,text/csv"
            multiple={multiple || slotRole === 'primary'}
            disabled={isLoading}
            onChange={handleInputChange}
            className="sr-only"
          />
        </label>
      </div>

      {hasFiles ? (
        <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] pt-2">
          {datasets.map((dataset) => {
            const warningsOpen = expandedWarningsId === dataset.id;
            return (
              <li key={dataset.id} className="py-2.5 first:pt-1 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                      {dataset.name}
                    </p>
                    <p className="font-mono-tabular mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                      {t.landing.loadedCoverage(
                        formatInteger(dataset.coverage.totalTracks, locale),
                        formatInteger(dataset.coverage.analyzedTracks, locale),
                      )}
                      {dataset.role === 'saved_albums'
                        ? ` · ${t.landing.savedAlbumsMeta(formatInteger(dataset.coverage.savedAlbumsCount, locale))}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {dataset.warnings.length > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedWarningsId(warningsOpen ? null : dataset.id)
                        }
                        aria-expanded={warningsOpen}
                        className="font-mono-tabular inline-flex cursor-pointer items-center gap-1 px-1.5 py-1 text-[11px] text-[var(--state-warn)] transition-colors hover:bg-[var(--bg-elevated)]"
                      >
                        <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        <span>{t.landing.warningsBadge(dataset.warnings.length)}</span>
                        <ChevronDown
                          className={`h-3 w-3 transition-transform ${warningsOpen ? 'rotate-180' : ''}`}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </button>
                    ) : null}

                    <select
                      aria-label={`${t.landing.roleSelectAria}: ${dataset.name}`}
                      value={dataset.role}
                      onChange={(event) =>
                        onChangeRole(dataset.id, event.target.value as DatasetRole)
                      }
                      className="font-mono-tabular border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--ink-primary)] focus:border-[var(--accent-vermilion)] focus:outline-none"
                    >
                      <option value="primary">{t.roles.primary}</option>
                      <option value="liked_songs">{t.roles.liked_songs}</option>
                      <option value="saved_albums">{t.roles.saved_albums}</option>
                      <option value="extra_playlist">{t.roles.extra_playlist}</option>
                    </select>

                    <button
                      type="button"
                      aria-label={`${t.landing.removeDatasetAria}: ${dataset.name}`}
                      onClick={() => onRemoveDataset(dataset.id)}
                      className="inline-flex cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1.5 text-[var(--ink-secondary)] transition-colors hover:border-[var(--state-error)]/70 hover:text-[var(--state-error)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {warningsOpen && dataset.warnings.length > 0 ? (
                  <ul className="mt-2 space-y-1 border-l-2 border-[var(--state-warn)] pl-3 text-xs text-[var(--ink-secondary)]">
                    {dataset.warnings.map((warning) => (
                      <li key={warning.code}>{warning.message[locale]}</li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
