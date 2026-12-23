import React, { useState } from 'react';
import {
  Dice5,
  FileText,
  Guitar,
  Moon,
  Music,
  PanelLeft,
  Piano,
  Printer,
  Sun,
} from 'lucide-react';
import { BassStringCount, InstrumentType, LATARSKI_KEYS } from '../engine/workbookEngine';
import { BookModuleMeta } from '../data/bookCatalog';

interface TopBarProps {
  activeBook: BookModuleMeta;
  instrument: InstrumentType;
  onInstrumentChange: (inst: InstrumentType) => void;
  bassStrings: BassStringCount;
  keyPc: number;
  onKeyPcChange: (pc: number) => void;
  viewMode: 'all' | 'single';
  onViewModeChange: (mode: 'all' | 'single') => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenPdfs: () => void;
  onRandomJump: () => void;
  onPrint: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeBook,
  instrument,
  onInstrumentChange,
  bassStrings,
  keyPc,
  onKeyPcChange,
  viewMode,
  onViewModeChange,
  darkMode,
  onToggleDarkMode,
  sidebarOpen,
  onToggleSidebar,
  onOpenPdfs,
  onRandomJump,
  onPrint,
}) => {
  const [rolling, setRolling] = useState(false);
  const isPiano = instrument === 'piano';
  const isBass = instrument === 'bass';
  const showViewToggle = activeBook.part !== 4 && activeBook.part !== 14;

  const handleDiceClick = () => {
    setRolling(true);
    onRandomJump();
    window.setTimeout(() => setRolling(false), 320);
  };

  return (
    <header className="no-print sticky top-0 z-40 h-16 border-b border-stone-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-md">
      <div className="h-full max-w-full px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Zone 1: Sidebar toggle + Editorial Brand + Active Book Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Ocultar biblioteca lateral' : 'Mostrar biblioteca lateral'}
            title={sidebarOpen ? 'Ocultar índice' : 'Mostrar índice'}
            className="p-2 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800/80 border border-stone-200 dark:border-slate-800 transition shrink-0"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight text-stone-900 dark:text-slate-50 truncate">
                Cuaderno de Estudio
              </span>
              <span className="hidden md:inline text-stone-300 dark:text-slate-700">/</span>
              <span className="hidden md:inline text-xs font-semibold text-amber-800 dark:text-amber-400 truncate">
                Parte {activeBook.roman} ·{' '}
                {activeBook.part === 4
                  ? isPiano
                    ? 'Teclado Completo'
                    : isBass
                    ? `Diapasón Bajo (${bassStrings}c)`
                    : activeBook.shortTitle
                  : activeBook.shortTitle}
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-stone-500 dark:text-slate-400 truncate">
              {activeBook.author} · {activeBook.stats}
            </p>
          </div>
        </div>

        {/* Zone 2: Core Musical Controls (Instrument, Global Key, View Scope) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Instrument Segmented Toggle */}
          <div
            role="group"
            aria-label="Instrumento"
            className="inline-flex items-center rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => onInstrumentChange('guitar')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition ${
                instrument === 'guitar'
                  ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 shadow-xs'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
              }`}
            >
              <Guitar className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Guitarra</span>
            </button>
            <button
              type="button"
              onClick={() => onInstrumentChange('bass')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition ${
                isBass
                  ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 shadow-xs'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bajo</span>
            </button>
            <button
              type="button"
              onClick={() => onInstrumentChange('piano')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition ${
                isPiano
                  ? 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-400 shadow-xs'
                  : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
              }`}
            >
              <Piano className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Piano</span>
            </button>
          </div>

          {/* Global Key Selector */}
          <label className="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 dark:bg-slate-900 px-2.5 py-1.5 border border-stone-200 dark:border-slate-800 text-xs">
            <span className="hidden lg:inline text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Tono
            </span>
            <select
              aria-label="Tonalidad global"
              value={keyPc}
              onChange={(e) => onKeyPcChange(Number(e.target.value))}
              className="bg-transparent text-amber-900 dark:text-amber-400 font-bold font-mono-tab text-xs focus:outline-none cursor-pointer"
            >
              {LATARSKI_KEYS.map((k) => (
                <option key={k.pc} value={k.pc} className="bg-white dark:bg-slate-900 text-stone-900 dark:text-slate-100">
                  {k.name}
                </option>
              ))}
            </select>
          </label>

          {/* View Mode (Completo / Actual) */}
          {showViewToggle && (
            <div
              role="group"
              aria-label="Modo de lectura"
              className="hidden xl:inline-flex items-center rounded-lg bg-stone-100 dark:bg-slate-900 p-0.5 border border-stone-200 dark:border-slate-800 text-xs font-semibold"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('all')}
                className={`px-2.5 py-1.5 rounded-md transition ${
                  viewMode === 'all'
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                Completo
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('single')}
                className={`px-2.5 py-1.5 rounded-md transition ${
                  viewMode === 'single'
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white shadow-xs'
                    : 'text-stone-500 dark:text-slate-400 hover:text-stone-900 dark:hover:text-slate-200'
                }`}
              >
                Actual
              </button>
            </div>
          )}
        </div>

        {/* Zone 3: Random Jump + Theme + PDFs + Primary Print Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDiceClick}
            title="Ir a cualquier parte y apartado al azar"
            aria-label="Ir a cualquier parte y apartado al azar"
            className="p-2 rounded-lg text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 border border-stone-200 dark:border-slate-800 transition cursor-pointer"
          >
            <Dice5
              className={`w-4 h-4 text-amber-700 dark:text-amber-400 transition-transform duration-300 ${
                rolling ? 'rotate-180 scale-110' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            title={darkMode ? 'Cambiar a Modo Claro' : 'Cambiar a Midnight OLED'}
            aria-label={darkMode ? 'Cambiar a Modo Claro' : 'Cambiar a Midnight OLED'}
            className="p-2 rounded-lg text-stone-600 dark:text-amber-300 hover:bg-stone-100 dark:hover:bg-slate-800 border border-stone-200 dark:border-slate-800 transition cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenPdfs}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-stone-700 dark:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-800 border border-stone-200 dark:border-slate-800 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span className="hidden md:inline">PDFs</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-800 hover:bg-amber-900 dark:bg-amber-600 dark:hover:bg-amber-500 text-white transition shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Imprimir</span>
          </button>
        </div>
      </div>
    </header>
  );
};
