import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Grid2x2,
  ListMusic,
  Search,
  X,
} from 'lucide-react';
import { BOOK_CATEGORIES, BOOK_MODULES, BookCategory } from '../data/bookCatalog';
import { BassStringCount, InstrumentType, SidebarEntry } from '../engine/workbookEngine';

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  activePart: number;
  instrument: InstrumentType;
  bassStrings?: BassStringCount;
  onSelectPart: (part: number) => void;
  entries: SidebarEntry[];
  activeSectionId: string;
  onJumpToSection: (sectionId: string) => void;
  viewMode: 'all' | 'single';
  onViewModeChange: (mode: 'all' | 'single') => void;
}

const CATEGORY_ICON: Record<BookCategory, React.ReactNode> = {
  explorer: <Compass className="w-3.5 h-3.5" />,
  education: <GraduationCap className="w-3.5 h-3.5" />,
  scales: <ListMusic className="w-3.5 h-3.5" />,
  chords: <Grid2x2 className="w-3.5 h-3.5" />,
  technique: <Flame className="w-3.5 h-3.5" />,
};

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onCloseMobile,
  activePart,
  instrument,
  bassStrings = 4,
  onSelectPart,
  entries,
  activeSectionId,
  onJumpToSection,
  viewMode,
  onViewModeChange,
}) => {
  const [filterText, setFilterText] = useState('');

  const filteredEntries = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.label.toLowerCase().includes(q));
  }, [entries, filterText]);

  const isPiano = instrument === 'piano';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#070b14] border-r border-stone-200 dark:border-slate-800/90">
      {/* Tier 1: Structured 9-Book Library grouped by study area */}
      <div className="px-3.5 pt-4 pb-3 border-b border-stone-200 dark:border-slate-800/90 overflow-y-auto max-h-[48vh]">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="text-[11px] font-bold uppercase tracking-widest text-stone-400 dark:text-slate-500">
            Biblioteca ({BOOK_MODULES.length} Módulos)
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú lateral"
            className="lg:hidden p-1 rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {BOOK_CATEGORIES.map((cat) => {
            const mods = BOOK_MODULES.filter((m) => m.category === cat.id);
            return (
              <div key={cat.id}>
                <div className="flex items-center gap-1.5 px-1.5 mb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-slate-500">
                  {CATEGORY_ICON[cat.id]}
                  <span>{cat.label}</span>
                </div>
                <div className="space-y-0.5">
                  {mods.map((mod) => {
                    const isActive = mod.part === activePart;
                    const displayTitle =
                      mod.part === 4
                        ? isPiano
                          ? 'Teclado Completo'
                          : instrument === 'bass'
                          ? `Diapasón Bajo (${bassStrings}c)`
                          : mod.shortTitle
                        : mod.shortTitle;
                    return (
                      <button
                        key={mod.part}
                        type="button"
                        onClick={() => {
                          onSelectPart(mod.part);
                          setFilterText('');
                          onCloseMobile();
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition ${
                          isActive
                            ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 font-bold ring-1 ring-amber-200 dark:ring-amber-800/60'
                            : 'text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800/70 font-medium'
                        }`}
                      >
                        <span className="truncate flex items-center gap-2">
                          <span
                            className={`font-mono-tab text-[10px] w-6 shrink-0 ${
                              isActive
                                ? 'text-amber-700 dark:text-amber-400 font-bold'
                                : 'text-stone-400 dark:text-slate-500'
                            }`}
                          >
                            {mod.roman}
                          </span>
                          <span className="truncate">{displayTitle}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier 2: Active Book Outline / Quick Jump */}
      <div className="flex-1 min-h-0 flex flex-col px-3.5 py-3">
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-stone-400 dark:text-slate-500">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Índice Activo</span>
          </div>
          {activePart !== 4 && activePart !== 14 && (
            <div className="xl:hidden inline-flex rounded-md bg-stone-100 dark:bg-slate-900 p-0.5 text-[10px] font-semibold border border-stone-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onViewModeChange('all')}
                className={`px-1.5 py-0.5 rounded ${
                  viewMode === 'all'
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white'
                    : 'text-stone-500'
                }`}
              >
                Todo
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('single')}
                className={`px-1.5 py-0.5 rounded ${
                  viewMode === 'single'
                    ? 'bg-white dark:bg-slate-800 text-stone-900 dark:text-white'
                    : 'text-stone-500'
                }`}
              >
                Actual
              </button>
            </div>
          )}
        </div>

        {/* Search filter for quick chapter/chord lookup */}
        {entries.length > 6 && (
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filtrar sección..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-stone-800 dark:text-slate-200 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-600"
            />
          </div>
        )}

        <nav className="flex-1 overflow-y-auto space-y-0.5 pr-1">
          {filteredEntries.length === 0 ? (
            <p className="text-xs text-stone-400 dark:text-slate-500 px-2 py-3">
              Sin coincidencias para &ldquo;{filterText}&rdquo;
            </p>
          ) : (
            filteredEntries.map((en) => {
              const isAct = en.id === activeSectionId;
              return (
                <button
                  key={en.id}
                  type="button"
                  onClick={() => {
                    onJumpToSection(en.id);
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition truncate ${
                    isAct
                      ? 'bg-stone-100 dark:bg-slate-800/90 text-amber-900 dark:text-amber-300 font-semibold'
                      : 'text-stone-600 dark:text-slate-400 hover:bg-stone-50 dark:hover:bg-slate-800/50 hover:text-stone-900 dark:hover:text-slate-200'
                  }`}
                  title={en.label}
                >
                  {en.label}
                </button>
              );
            })
          )}
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      {open && (
        <aside className="no-print hidden lg:block w-72 shrink-0 sticky top-16 h-[calc(100vh-4rem)]">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Drawer Overlay */}
      {open && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
