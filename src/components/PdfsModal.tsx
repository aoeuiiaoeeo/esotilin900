import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, ExternalLink, FileText, Search, X } from 'lucide-react';
import { REPO_PDF_RESOURCES } from '../engine/workbookEngine';

interface PdfsModalProps {
  open: boolean;
  onClose: () => void;
  onSelectPart?: (part: number) => void;
  onOpenPart10?: () => void;
  onOpenPart11?: () => void;
  onOpenPart12?: () => void;
  onOpenPart13?: () => void;
}

interface PendingVolume {
  part: number;
  roman: string;
  section: string;
  title: string;
  detail: string;
}

const INTEGRATED_PENDING_VOLUMES: PendingVolume[] = [
  {
    part: 8,
    roman: 'VIII',
    section: 'Parte VIII · Enciclopedia Cochrane',
    title: 'Arpeggio & Scale Resources — Rich Cochrane',
    detail: 'Cap. 1–20 + Apéndice A · Enciclopedia binaria de escalas y arpegios',
  },
  {
    part: 9,
    roman: 'IX',
    section: 'Parte IX · Embellecimientos & Órbitas',
    title: 'Chord Embellishments & Orbits — Don Latarski',
    detail: '10 Módulos de armonización + 40 Órbitas circulares',
  },
  {
    part: 10,
    roman: 'X',
    section: 'Parte X · Libro 2',
    title: 'Guitar Sweep Picking & Arpeggios — Joe Stump (Berklee Press, 2017)',
    detail: '10 Capítulos · 74 Figuras interactivas · 87 Tracks de referencia',
  },
  {
    part: 11,
    roman: 'XI',
    section: 'Parte XI · Libro base 1',
    title: 'The Progressive Guitarist: Practical Theory for Guitar — Don Latarski (1993)',
    detail: '160 págs. · Fusión integral en las 12 Unidades de Educación y Teoría Musical',
  },
  {
    part: 11,
    roman: 'XI',
    section: 'Parte XI · Libro base 2',
    title: 'Hal Leonard Guitar Method: Music Theory — Tom Kolb (2005)',
    detail: '104 págs. · Fusión integral + Quizzes #1–#13 + Ear Training Drills #1–#7',
  },
  {
    part: 12,
    roman: 'XII',
    section: 'Parte XII · Libro base',
    title: 'Connecting Chords with Linear Harmony — Bert Ligon (Hal Leonard, 1996)',
    detail: '146 págs. · 3 Outlines, 16 recursos, 6 progresiones estándar, quiz Ej. 17 y Apéndices I–V',
  },
];

type PdfFilterTab = 'all' | 'available' | 'pending';

function resolvePdfHref(url: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const normalized = url.startsWith('/') ? url : `/${url}`;
  return `${base}${normalized}`;
}

export const PdfsModal: React.FC<PdfsModalProps> = ({
  open,
  onClose,
  onSelectPart,
  onOpenPart10,
  onOpenPart11,
  onOpenPart12,
  onOpenPart13,
}) => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<PdfFilterTab>('all');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredAvailable = useMemo(() => {
    if (tab === 'pending') return [];
    const q = query.trim().toLowerCase();
    if (!q) return REPO_PDF_RESOURCES;
    return REPO_PDF_RESOURCES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.section.toLowerCase().includes(q) ||
        r.downloadName.toLowerCase().includes(q)
    );
  }, [query, tab]);

  const filteredPending = useMemo(() => {
    if (tab === 'available') return [];
    const q = query.trim().toLowerCase();
    if (!q) return INTEGRATED_PENDING_VOLUMES;
    return INTEGRATED_PENDING_VOLUMES.filter(
      (v) =>
        v.title.toLowerCase().includes(q) ||
        v.section.toLowerCase().includes(q) ||
        v.detail.toLowerCase().includes(q)
    );
  }, [query, tab]);

  const handleOpenPart = (partNum: number) => {
    if (onSelectPart) {
      onSelectPart(partNum);
      onClose();
      return;
    }
    if (partNum === 10 && onOpenPart10) {
      onOpenPart10();
      onClose();
    } else if (partNum === 11 && onOpenPart11) {
      onOpenPart11();
      onClose();
    } else if (partNum === 12 && onOpenPart12) {
      onOpenPart12();
      onClose();
    } else if (partNum === 13 && onOpenPart13) {
      onOpenPart13();
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdfsModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0b101b] text-stone-900 dark:text-slate-100 border border-stone-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 id="pdfsModalTitle" className="font-display text-base font-bold tracking-tight">
                PDFs y Libros de la Biblioteca
              </h2>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                {REPO_PDF_RESOURCES.length} PDFs listos para ver y descargar · {INTEGRATED_PENDING_VOLUMES.length} pendientes de subir
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de PDFs"
            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-stone-100 dark:border-slate-800/80 bg-stone-50/70 dark:bg-slate-900/40 shrink-0 space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por autor, libro o archivo..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-600"
              />
            </div>

            <div className="inline-flex rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 shrink-0 self-start">
              {(
                [
                  { id: 'all', label: `Todos (${REPO_PDF_RESOURCES.length + INTEGRATED_PENDING_VOLUMES.length})` },
                  { id: 'available', label: `Disponibles (${REPO_PDF_RESOURCES.length})` },
                  { id: 'pending', label: `Pendientes (${INTEGRATED_PENDING_VOLUMES.length})` },
                ] as { id: PdfFilterTab; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTab(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                    tab === opt.id
                      ? 'bg-stone-900 dark:bg-amber-600 text-white'
                      : 'text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-stone-500 dark:text-slate-400">
            <strong>Ver</strong> abre el PDF directamente en una pestaña nueva con el visor nativo de tu navegador. <strong>Descargar</strong> guarda el archivo PDF en tu dispositivo.
          </p>
        </div>

        <div className="px-5 py-2 overflow-y-auto flex-1">
          {filteredAvailable.length > 0 && (
            <div className="mb-3">
              <div className="pt-2 pb-1.5 flex items-center justify-between border-b border-stone-200 dark:border-slate-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  PDFs disponibles ({filteredAvailable.length})
                </span>
              </div>
              <div className="divide-y divide-stone-100 dark:divide-slate-800/80">
                {filteredAvailable.map((item) => {
                  const href = resolvePdfHref(item.url);
                  return (
                    <div
                      key={item.file}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                          {item.section}
                        </div>
                        <div className="font-semibold text-sm text-stone-900 dark:text-slate-100 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] font-mono-tab text-stone-500 dark:text-slate-400 truncate">
                          {item.downloadName}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 dark:bg-slate-800 hover:bg-stone-800 dark:hover:bg-slate-700 text-white transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Ver
                        </a>
                        <a
                          href={href}
                          download={item.downloadName}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Descargar
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {filteredPending.length > 0 && (
            <div className="pb-2">
              <div className="pt-2 pb-1.5 flex items-center justify-between border-b border-stone-200 dark:border-slate-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                  Integrados en el cuaderno · PDF pendiente de subir ({filteredPending.length})
                </span>
              </div>
              <div className="divide-y divide-stone-100 dark:divide-slate-800/80">
                {filteredPending.map((vol) => (
                  <div
                    key={vol.title}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-mono-tab font-semibold text-stone-500 dark:text-slate-400">
                        {vol.section} · PDF pendiente
                      </div>
                      <div className="font-semibold text-sm text-stone-900 dark:text-slate-100 truncate">
                        {vol.title}
                      </div>
                      <div className="text-[11px] text-stone-500 dark:text-slate-400 truncate">
                        {vol.detail}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenPart(vol.part)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-stone-200 dark:border-slate-700 text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Abrir Parte {vol.roman}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredAvailable.length === 0 && filteredPending.length === 0 && (
            <p className="py-8 text-center text-xs text-stone-500 dark:text-slate-400">
              No se encontraron documentos que coincidan con &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
