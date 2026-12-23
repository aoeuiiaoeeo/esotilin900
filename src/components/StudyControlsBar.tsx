import React, { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import {
  BassStringCount,
  HighlightIntervals,
  InstrumentType,
  getTuningsForInstrument,
} from '../engine/workbookEngine';

interface StudyControlsBarProps {
  instrument: InstrumentType;
  bassStrings: BassStringCount;
  onBassStringsChange: (n: BassStringCount) => void;
  tuningId: string;
  onTuningChange: (id: string) => void;
  pianoOctaves: 2 | 3;
  onPianoOctavesChange: (oct: 2 | 3) => void;
  highlightIntervals: HighlightIntervals;
  onToggleInterval: (key: keyof HighlightIntervals) => void;
  onSetAllIntervals: (enabled: boolean) => void;
}

export const StudyControlsBar: React.FC<StudyControlsBarProps> = ({
  instrument,
  bassStrings,
  onBassStringsChange,
  tuningId,
  onTuningChange,
  pianoOctaves,
  onPianoOctavesChange,
  highlightIntervals,
  onToggleInterval,
  onSetAllIntervals,
}) => {
  const [expanded, setExpanded] = useState(false);
  const isPiano = instrument === 'piano';
  const isBass = instrument === 'bass';
  const availableTunings = getTuningsForInstrument(instrument, bassStrings);
  const activeTuning =
    availableTunings.find((t) => t.id === tuningId) || availableTunings[0];

  const activeIntervalSummary = [
    'Tónica',
    highlightIntervals.third ? '3.ª' : null,
    highlightIntervals.fifth ? '5.ª' : null,
    highlightIntervals.seventh ? '7.ª' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="no-print mb-5 rounded-2xl border border-stone-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0f1a] transition">
      {/* Compact Summary Bar */}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span className="font-semibold text-stone-500 dark:text-slate-400">
              {isPiano ? 'Teclado:' : isBass ? 'Afinación Bajo:' : 'Afinación:'}
            </span>
            <span className="font-bold font-mono-tab text-stone-900 dark:text-slate-100">
              {isPiano
                ? `${pianoOctaves} Octavas (Fichas) · 61 Teclas`
                : `${activeTuning.name} (${activeTuning.strings.join(' ')})`}
            </span>
          </div>

          {isBass && (
            <>
              <span className="hidden sm:inline text-stone-300 dark:text-slate-700">·</span>
              <div
                role="group"
                aria-label="Número de cuerdas del bajo"
                className="inline-flex items-center gap-1.5"
              >
                <span className="font-semibold text-stone-500 dark:text-slate-400">
                  Cuerdas:
                </span>
                <div className="inline-flex rounded-md bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 font-mono-tab text-[11px] font-bold">
                  {([4, 5, 6] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onBassStringsChange(cnt)}
                      className={`px-2 py-0.5 rounded transition ${
                        bassStrings === cnt
                          ? 'bg-amber-800 dark:bg-amber-600 text-white shadow-xs'
                          : 'text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                      }`}
                    >
                      {cnt}c
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <span className="hidden sm:inline text-stone-300 dark:text-slate-700">·</span>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-stone-500 dark:text-slate-400 mr-0.5">
              Intervalos:
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-700 dark:bg-amber-400" />
              1
            </span>
            <button
              type="button"
              onClick={() => onToggleInterval('third')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border transition ${
                highlightIntervals.third
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300 hover:border-blue-600'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  highlightIntervals.third ? 'bg-white' : 'bg-blue-600'
                }`}
              />
              3.ª
            </button>
            <button
              type="button"
              onClick={() => onToggleInterval('fifth')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border transition ${
                highlightIntervals.fifth
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300 hover:border-emerald-600'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  highlightIntervals.fifth ? 'bg-white' : 'bg-emerald-600'
                }`}
              />
              5.ª
            </button>
            <button
              type="button"
              onClick={() => onToggleInterval('seventh')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border transition ${
                highlightIntervals.seventh
                  ? 'bg-violet-700 text-white border-violet-700'
                  : 'border-stone-200 dark:border-slate-700 text-stone-600 dark:text-slate-300 hover:border-violet-600'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  highlightIntervals.seventh ? 'bg-white' : 'bg-violet-600'
                }`}
              />
              7.ª
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-400 transition"
        >
          <span>{expanded ? 'Ocultar ajustes' : isPiano ? 'Rango e intervalos' : 'Cambiar afinación'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expandable Tuning & Interval Details */}
      {expanded && (
        <div className="px-4 pb-4 pt-3 border-t border-stone-200/80 dark:border-slate-800/80 space-y-3.5">
          {isPiano ? (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                Rango del Teclado en Fichas (Partes I, II y III)
              </div>
              <div className="flex flex-wrap gap-2">
                {([2, 3] as const).map((oct) => (
                  <button
                    key={oct}
                    type="button"
                    onClick={() => onPianoOctavesChange(oct)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      pianoOctaves === oct
                        ? 'bg-stone-900 dark:bg-amber-600 text-white border-stone-900 dark:border-amber-600'
                        : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                    }`}
                  >
                    {oct} Octavas ({oct === 2 ? 'C3–C5' : 'C3–C6'})
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {isBass && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                    Número de Cuerdas (Bajo Eléctrico)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { cnt: 4 as const, label: '4 Cuerdas', sub: 'E A D G' },
                        { cnt: 5 as const, label: '5 Cuerdas', sub: 'B E A D G' },
                        { cnt: 6 as const, label: '6 Cuerdas', sub: 'B E A D G C' },
                      ]
                    ).map((opt) => (
                      <button
                        key={opt.cnt}
                        type="button"
                        onClick={() => onBassStringsChange(opt.cnt)}
                        className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                          bassStrings === opt.cnt
                            ? 'bg-amber-800 dark:bg-amber-600 text-white border-amber-800 dark:border-amber-600 font-bold'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="font-mono-tab opacity-75 ml-1.5 text-[11px]">
                          {opt.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-2">
                  {isBass
                    ? `Afinación de Bajo ${bassStrings} Cuerdas (${availableTunings.length} Opciones)`
                    : `Afinación de Guitarra (${availableTunings.length} Opciones)`}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableTunings.map((tu) => {
                    const active = tu.id === activeTuning.id;
                    return (
                      <button
                        key={tu.id}
                        type="button"
                        onClick={() => onTuningChange(tu.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs border transition ${
                          active
                            ? 'bg-stone-900 dark:bg-amber-600 text-white border-stone-900 dark:border-amber-600 font-bold'
                            : 'bg-stone-50 dark:bg-slate-900 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-amber-600'
                        }`}
                      >
                        <span>{tu.name}</span>
                        <span className="font-mono-tab opacity-75 ml-1.5 text-[11px]">
                          {tu.strings.join(' ')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="pt-2.5 border-t border-stone-200/70 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-stone-500 dark:text-slate-400">
              Resaltado activo: <strong className="text-stone-800 dark:text-slate-200">{activeIntervalSummary}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSetAllIntervals(true)}
                className="px-2.5 py-1 rounded-md text-xs font-semibold bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-200 transition"
              >
                Resaltar todas (3 · 5 · 7)
              </button>
              <button
                type="button"
                onClick={() => onSetAllIntervals(false)}
                className="px-2.5 py-1 rounded-md text-xs font-semibold border border-stone-200 dark:border-slate-700 hover:border-stone-400 text-stone-600 dark:text-slate-300 transition"
              >
                Solo tónica
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

