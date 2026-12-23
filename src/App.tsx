/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import {
  BassStringCount,
  CHORD_LIBRARY_CATALOG,
  CHORD_ORBITS_40,
  CHORD_PROGRESSIONS,
  COCHRANE_BOOK_GROUPS,
  CRESPO_FLAT_ITEMS,
  HighlightIntervals,
  InstrumentType,
  JORGE_FERNANDEZ_SCALES,
  LATARSKI_CHORDS,
  LATARSKI_KEYS,
  LATARSKI_SCALE_PATTERNS,
  SidebarEntry,
  getSidebarEntriesForPart,
  hydrateSectionIfNeeded,
  setChordsFamilyInEngine,
  setEngineState,
  setWarmupRoutineInEngine,
} from './engine/workbookEngine';
import {
  ALL_LEAVITT_CHORDS_FLAT,
  ALL_LEAVITT_STUDIES_FLAT,
  ALL_LINEAR_FIGURES_FLAT,
  ALL_LINEAR_STANDARDS,
  ALL_STUMP_FIGURES_FLAT,
  ALL_THEORY_CHORD_FORMULAS,
  ALL_THEORY_SCALES_FLAT,
  EXTENDED_STUMP_SCALES,
  LEAVITT_SCALE_SYSTEMS,
} from './data/fretboardExtendedSources';
import { BOOK_MODULES, getBookModule } from './data/bookCatalog';
import { TopBar } from './components/TopBar';
import { Sidebar } from './components/Sidebar';
import { StudyControlsBar } from './components/StudyControlsBar';
import {
  ExplorerState,
  FretboardExplorer,
  INITIAL_EXPLORER_STATE,
} from './components/FretboardExplorer';
import {
  PITCH_TRAINER_PRESETS,
  PitchTrainer,
  PitchTrainerPresetId,
} from './components/PitchTrainer';
import { BookStage } from './components/BookStage';
import { ALL_STUMP_CHAPTERS, MetalMasterclassPart10 } from './components/MetalMasterclassPart10';
import { ALL_THEORY_UNITS, EducationTheoryPart11 } from './components/EducationTheoryPart11';
import {
  ALL_LINEAR_HARMONY_MODULES,
  LinearHarmonyPart12,
} from './components/LinearHarmonyPart12';
import {
  ALL_MODERN_METHOD_CHAPTERS,
  ModernMethodPart13,
} from './components/ModernMethodPart13';
import { MetronomeWidget } from './components/MetronomeWidget';
import { PdfsModal } from './components/PdfsModal';

export default function App() {
  const [activePart, setActivePart] = useState<number>(1);
  const [instrument, setInstrument] = useState<InstrumentType>(() => {
    try {
      const saved = localStorage.getItem('guitar_book_instrument');
      if (saved === 'piano' || saved === 'bass' || saved === 'guitar') return saved;
      return 'guitar';
    } catch {
      return 'guitar';
    }
  });
  const [bassStrings, setBassStrings] = useState<BassStringCount>(() => {
    try {
      const saved = Number(localStorage.getItem('guitar_book_bass_strings'));
      if (saved === 4 || saved === 5 || saved === 6) return saved;
      return 4;
    } catch {
      return 4;
    }
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('guitar_book_oled') === '1';
    } catch {
      return false;
    }
  });
  const [guitarTuningId, setGuitarTuningId] = useState<string>('standard');
  const [bassTuningByCount, setBassTuningByCount] = useState<Record<BassStringCount, string>>({
    4: 'bass4_standard',
    5: 'bass5_standard',
    6: 'bass6_standard',
  });
  const tuningId = instrument === 'bass' ? bassTuningByCount[bassStrings] : guitarTuningId;

  const handleTuningChange = useCallback(
    (id: string) => {
      if (instrument === 'bass') {
        setBassTuningByCount((prev) => ({ ...prev, [bassStrings]: id }));
      } else {
        setGuitarTuningId(id);
      }
    },
    [instrument, bassStrings]
  );

  const [pianoOctaves, setPianoOctaves] = useState<2 | 3>(2);
  const [keyPc, setKeyPc] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'all' | 'single'>('all');
  const [highlightIntervals, setHighlightIntervals] = useState<HighlightIntervals>({
    third: false,
    fifth: false,
    seventh: false,
  });
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [pdfsOpen, setPdfsOpen] = useState<boolean>(false);
  const [sidebarVersion, setSidebarVersion] = useState<number>(0);

  const [sectionByPart, setSectionByPart] = useState<Record<number, string>>({
    1: 'sec-cover',
    2: 'sec-latarski-cover',
    3: 'sec-chords-cover',
    4: 'sec-fretboard-explorer',
    5: 'sec-tech-cover',
    6: 'sec-warmup-cover',
    7: 'sec-scales-cover',
    8: 'sec-cochrane-cover',
    9: 'sec-embellish-cover',
    10: 'sec-stump-b1-cover',
    11: 'sec-edu-u1',
    12: ALL_LINEAR_HARMONY_MODULES[0]?.id || 'sec-lh-ch1',
    13: ALL_MODERN_METHOD_CHAPTERS[0]?.id || 'sec-mm-v1-ch1',
    14: 'sec-pitch-trainer',
  });

  const [returnToLinear, setReturnToLinear] = useState<{
    sectionId: string;
    label: string;
  } | null>(null);

  const [explorerState, setExplorerState] = useState<ExplorerState>(INITIAL_EXPLORER_STATE);
  const [pitchTrainerPreset, setPitchTrainerPreset] = useState<PitchTrainerPresetId>('timed_direct');
  const [pitchTrainerPresetReq, setPitchTrainerPresetReq] = useState<{
    preset: PitchTrainerPresetId;
    nonce: number;
  } | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('guitar_book_oled', darkMode ? '1' : '0');
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Persist instrument choice
  useEffect(() => {
    try {
      localStorage.setItem('guitar_book_instrument', instrument);
    } catch {
      // ignore
    }
  }, [instrument]);

  // Persist bass string count choice
  useEffect(() => {
    try {
      localStorage.setItem('guitar_book_bass_strings', String(bassStrings));
    } catch {
      // ignore
    }
  }, [bassStrings]);

  // Keep engine state synchronized before render calculations
  setEngineState({
    instrument,
    bassStrings,
    tuningId,
    pianoOctaves,
    activePart,
    viewMode,
    oledMode: darkMode,
    keyPc,
    highlightIntervals,
    activeSectionId: sectionByPart[activePart],
  });

  const activeBook = useMemo(() => getBookModule(activePart), [activePart]);
  const highlightKey = `${highlightIntervals.third ? 1 : 0}${highlightIntervals.fifth ? 1 : 0}${highlightIntervals.seventh ? 1 : 0}`;

  // Build contextual sidebar outline for the active part (including all 5 sources in Part IV)
  const sidebarEntries: SidebarEntry[] = useMemo(() => {
    void sidebarVersion;
    const keyObj = LATARSKI_KEYS.find((k) => k.pc === keyPc) || LATARSKI_KEYS[0];

    if (activePart === 4) {
      if (explorerState.source === 'crespo') {
        return CRESPO_FLAT_ITEMS.map((it, idx) => ({
          id: `fb-crespo-${idx}`,
          label: `L.${it.lessonNum} · ${it.name}`,
        }));
      }
      if (explorerState.source === 'latarski') {
        return LATARSKI_CHORDS.map((c, idx) => ({
          id: `fb-latarski-${idx}`,
          label: `p.${c.page} · ${keyObj.sym}${c.sym} (${c.name})`,
        }));
      }
      if (explorerState.source === 'scales') {
        return [
          ...LATARSKI_SCALE_PATTERNS.map((s, idx) => ({
            id: `fb-scale-${idx}`,
            label: `p.${s.page} · ${s.name}`,
          })),
          ...JORGE_FERNANDEZ_SCALES.map((s, idx) => ({
            id: `fb-scale-${LATARSKI_SCALE_PATTERNS.length + idx}`,
            label: `J. Fernández · ${s.name}`,
          })),
        ];
      }
      if (explorerState.source === 'cochrane') {
        return COCHRANE_BOOK_GROUPS.map((g, idx) => ({
          id: `fb-coch-${idx}`,
          label: `${g.ch} · ${g.name}`,
        }));
      }
      if (explorerState.source === 'orbits') {
        return CHORD_ORBITS_40.map((o, idx) => ({
          id: `fb-orbit-${idx}`,
          label: `p.${o.page} · ${keyObj.sym}${o.sym} (${o.name})`,
        }));
      }
      if (explorerState.source === 'stump') {
        if (explorerState.stumpMode === 'figures') {
          return ALL_STUMP_FIGURES_FLAT.map((f, idx) => ({
            id: `fb-stump-fig-${idx}`,
            label: f.label,
          }));
        }
        return EXTENDED_STUMP_SCALES.map((s, idx) => ({
          id: `fb-stump-sc-${idx}`,
          label: s.nameEs,
        }));
      }
      if (explorerState.source === 'theory') {
        if (explorerState.theoryMode === 'chords') {
          return ALL_THEORY_CHORD_FORMULAS.map((c, idx) => ({
            id: `fb-theory-ch-${idx}`,
            label: `${keyObj.sym}${c.symbol === 'X' ? '' : c.symbol.replace(/^X/, '')} · ${c.name}`,
          }));
        }
        return ALL_THEORY_SCALES_FLAT.map((s, idx) => ({
          id: `fb-theory-sc-${idx}`,
          label: `U${s.unitNum} · ${s.name}`,
        }));
      }
      if (explorerState.source === 'linear') {
        if (explorerState.linearMode === 'figures') {
          return ALL_LINEAR_FIGURES_FLAT.map((f, idx) => ({
            id: `fb-lin-fig-${idx}`,
            label: f.label,
          }));
        }
        return ALL_LINEAR_STANDARDS.map((p, idx) => ({
          id: `fb-lin-std-${idx}`,
          label: `${p.num}. ${p.title}`,
        }));
      }
      if (explorerState.source === 'leavitt') {
        if (explorerState.leavittMode === 'chords') {
          return ALL_LEAVITT_CHORDS_FLAT.map((c, idx) => ({
            id: `fb-leav-ch-${idx}`,
            label: `Vol.${c.volume} · ${c.diagram.name}`,
          }));
        }
        if (explorerState.leavittMode === 'studies') {
          const filtered =
            explorerState.leavittStudyVol === 'all'
              ? ALL_LEAVITT_STUDIES_FLAT
              : ALL_LEAVITT_STUDIES_FLAT.filter((s) => String(s.volume) === explorerState.leavittStudyVol);
          return filtered.map((s, idx) => ({
            id: `fb-leav-st-${idx}`,
            label: `Vol.${s.volume} · ${s.label}`,
          }));
        }
        return LEAVITT_SCALE_SYSTEMS.map((s, idx) => ({
          id: `fb-leav-sc-${idx}`,
          label: `Vol.${s.volume} · ${s.name}`,
        }));
      }
      if (explorerState.chordMode === 'progression') {
        return CHORD_PROGRESSIONS.map((p) => ({
          id: `fb-prog-${p.id}`,
          label: `Prog. · ${p.name}`,
        }));
      }
      return CHORD_LIBRARY_CATALOG.map((c) => ({
        id: `fb-chord-${c.id}`,
        label: `${keyObj.sym}${c.sym} · ${c.name}`,
      }));
    }

    if (activePart === 10) {
      return ALL_STUMP_CHAPTERS.map((ch) => ({
        id: ch.id,
        label: ch.shortLabel,
      }));
    }

    if (activePart === 11) {
      return ALL_THEORY_UNITS.map((u) => ({
        id: u.id,
        label: u.shortLabel,
      }));
    }

    if (activePart === 12) {
      return ALL_LINEAR_HARMONY_MODULES.map((m) => ({
        id: m.id,
        label: m.shortLabel,
      }));
    }

    if (activePart === 13) {
      return ALL_MODERN_METHOD_CHAPTERS.map((ch) => ({
        id: ch.id,
        label: ch.shortLabel,
      }));
    }

    if (activePart === 14) {
      return PITCH_TRAINER_PRESETS.map((p) => ({
        id: `pt-preset-${p.id}`,
        label: p.shortLabel,
      }));
    }

    return getSidebarEntriesForPart(activePart, keyPc);
  }, [
    activePart,
    keyPc,
    explorerState.source,
    explorerState.chordMode,
    explorerState.stumpMode,
    explorerState.theoryMode,
    explorerState.linearMode,
    explorerState.leavittMode,
    explorerState.leavittStudyVol,
    sidebarVersion,
  ]);

  const activeSectionId = useMemo(() => {
    if (activePart === 4) {
      if (explorerState.source === 'crespo') return `fb-crespo-${explorerState.crespoIdx}`;
      if (explorerState.source === 'latarski') return `fb-latarski-${explorerState.latarskiIdx}`;
      if (explorerState.source === 'scales') return `fb-scale-${explorerState.scaleIdx}`;
      if (explorerState.source === 'cochrane') return `fb-coch-${explorerState.cochraneGroupIdx}`;
      if (explorerState.source === 'orbits') return `fb-orbit-${explorerState.orbitIdx}`;
      if (explorerState.source === 'stump') {
        return explorerState.stumpMode === 'figures'
          ? `fb-stump-fig-${explorerState.stumpFigureIdx}`
          : `fb-stump-sc-${explorerState.stumpScaleIdx}`;
      }
      if (explorerState.source === 'theory') {
        return explorerState.theoryMode === 'chords'
          ? `fb-theory-ch-${explorerState.theoryChordIdx}`
          : `fb-theory-sc-${explorerState.theoryScaleIdx}`;
      }
      if (explorerState.source === 'linear') {
        return explorerState.linearMode === 'figures'
          ? `fb-lin-fig-${explorerState.linearFigureIdx}`
          : `fb-lin-std-${explorerState.linearStandardIdx}`;
      }
      if (explorerState.source === 'leavitt') {
        if (explorerState.leavittMode === 'chords') return `fb-leav-ch-${explorerState.leavittChordIdx}`;
        if (explorerState.leavittMode === 'studies') return `fb-leav-st-${explorerState.leavittStudyIdx}`;
        return `fb-leav-sc-${explorerState.leavittScaleIdx}`;
      }
      return explorerState.chordMode === 'progression'
        ? `fb-prog-${explorerState.progressionId}`
        : `fb-chord-${explorerState.chordTypeId}`;
    }
    if (activePart === 14) {
      return `pt-preset-${pitchTrainerPreset}`;
    }
    return sectionByPart[activePart] || activeBook.defaultSectionId;
  }, [activePart, explorerState, pitchTrainerPreset, sectionByPart, activeBook.defaultSectionId]);

  const handleSelectPart = useCallback((part: number) => {
    setActivePart(part);
    if (part === 12) setReturnToLinear(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToSection = useCallback(
    (targetId: string) => {
      if (targetId.startsWith('wu-rt-')) {
        const routineId = targetId.replace('wu-rt-', '');
        setWarmupRoutineInEngine(routineId);
        setSidebarVersion((v) => v + 1);
        requestAnimationFrame(() => {
          document.getElementById('sec-warmup-session')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }

      if (activePart === 4) {
        if (targetId.startsWith('fb-crespo-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'crespo',
            crespoIdx: parseInt(targetId.replace('fb-crespo-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-latarski-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'latarski',
            latarskiIdx: parseInt(targetId.replace('fb-latarski-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-scale-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'scales',
            scaleIdx: parseInt(targetId.replace('fb-scale-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-coch-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'cochrane',
            cochraneGroupIdx: parseInt(targetId.replace('fb-coch-', ''), 10) || 0,
            cochraneModeIdx: 0,
          }));
        } else if (targetId.startsWith('fb-prog-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'chords',
            chordMode: 'progression',
            progressionId: targetId.replace('fb-prog-', ''),
            progActiveStep: 'all',
          }));
        } else if (targetId.startsWith('fb-chord-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'chords',
            chordMode: 'single',
            chordTypeId: targetId.replace('fb-chord-', ''),
          }));
        } else if (targetId.startsWith('fb-orbit-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'orbits',
            orbitIdx: parseInt(targetId.replace('fb-orbit-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-stump-sc-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'stump',
            stumpMode: 'scales',
            stumpScaleIdx: parseInt(targetId.replace('fb-stump-sc-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-stump-fig-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'stump',
            stumpMode: 'figures',
            stumpFigureIdx: parseInt(targetId.replace('fb-stump-fig-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-theory-sc-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'theory',
            theoryMode: 'scales',
            theoryScaleIdx: parseInt(targetId.replace('fb-theory-sc-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-theory-ch-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'theory',
            theoryMode: 'chords',
            theoryChordIdx: parseInt(targetId.replace('fb-theory-ch-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-lin-std-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'linear',
            linearMode: 'standards',
            linearStandardIdx: parseInt(targetId.replace('fb-lin-std-', ''), 10) || 0,
            linearSectionIdx: 0,
            linearActiveStep: 'all',
          }));
        } else if (targetId.startsWith('fb-lin-fig-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'linear',
            linearMode: 'figures',
            linearFigureIdx: parseInt(targetId.replace('fb-lin-fig-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-leav-sc-')) {
          const nextIdx = parseInt(targetId.replace('fb-leav-sc-', ''), 10) || 0;
          const nextSc = LEAVITT_SCALE_SYSTEMS[nextIdx];
          setExplorerState((prev) => ({
            ...prev,
            source: 'leavitt',
            leavittMode: 'scales',
            leavittScaleIdx: nextIdx,
            leavittPosition: nextSc?.fingeringTypeId ? 'exact' : 'all',
          }));
        } else if (targetId.startsWith('fb-leav-ch-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'leavitt',
            leavittMode: 'chords',
            leavittChordIdx: parseInt(targetId.replace('fb-leav-ch-', ''), 10) || 0,
          }));
        } else if (targetId.startsWith('fb-leav-st-')) {
          setExplorerState((prev) => ({
            ...prev,
            source: 'leavitt',
            leavittMode: 'studies',
            leavittStudyIdx: parseInt(targetId.replace('fb-leav-st-', ''), 10) || 0,
          }));
        }
        return;
      }

      if (activePart === 14 && targetId.startsWith('pt-preset-')) {
        const preset = targetId.replace('pt-preset-', '') as PitchTrainerPresetId;
        setPitchTrainerPreset(preset);
        setPitchTrainerPresetReq({ preset, nonce: Date.now() });
        return;
      }

      setSectionByPart((prev) => ({ ...prev, [activePart]: targetId }));
      setEngineState({ activeSectionId: targetId });
      requestAnimationFrame(() => {
        hydrateSectionIfNeeded(targetId);
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
    [activePart]
  );

  const recordReturnFromLinear = useCallback((fromSectionId?: string) => {
    if (!fromSectionId) return;
    const mod = ALL_LINEAR_HARMONY_MODULES.find((m) => m.id === fromSectionId);
    setReturnToLinear({
      sectionId: fromSectionId,
      label: mod ? mod.shortLabel : 'Parte XII · Armonía Lineal',
    });
  }, []);

  const handleOpenChordInExplorer = useCallback(
    (
      typeId: string,
      pc: number,
      style: 'open' | 'triads' | 'barre' | 'seventh',
      fromSectionId?: string
    ) => {
      recordReturnFromLinear(fromSectionId);
      setKeyPc(pc);
      setExplorerState((prev) => ({
        ...prev,
        source: 'chords',
        chordMode: 'single',
        chordTypeId: typeId,
        chordVoicingStyle: style,
      }));
      setActivePart(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [recordReturnFromLinear]
  );

  const handleOpenScaleInPart7 = useCallback(
    (scaleId: string, rootPc: number, fromSectionId?: string) => {
      recordReturnFromLinear(fromSectionId);
      const targetSecId = `sec-${scaleId}`;
      setKeyPc(rootPc);
      setSectionByPart((prev) => ({ ...prev, 7: targetSecId }));
      setEngineState({ keyPc: rootPc, activePart: 7, activeSectionId: targetSecId });
      setActivePart(7);
      window.setTimeout(() => {
        hydrateSectionIfNeeded(targetSecId);
        const el = document.getElementById(targetSecId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    },
    [recordReturnFromLinear]
  );

  const handleOpenScaleInExplorer = useCallback(
    (scaleIdx: number, rootPc: number, fromSectionId?: string) => {
      recordReturnFromLinear(fromSectionId);
      setKeyPc(rootPc);
      setExplorerState((prev) => ({
        ...prev,
        source: 'scales',
        scaleIdx: Math.max(0, scaleIdx),
      }));
      setActivePart(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [recordReturnFromLinear]
  );

  const handleOpenChordInPart3 = useCallback(
    (chordId: string, rootPc: number, fromSectionId?: string) => {
      recordReturnFromLinear(fromSectionId);
      setKeyPc(rootPc);
      setChordsFamilyInEngine('all');
      setSectionByPart((prev) => ({ ...prev, 3: 'sec-chords-gallery' }));
      setEngineState({ keyPc: rootPc, activePart: 3, activeSectionId: 'sec-chords-gallery' });
      setActivePart(3);
      window.setTimeout(() => {
        hydrateSectionIfNeeded('sec-chords-gallery');
        const chordEl =
          document.getElementById(`chord-bible-${chordId}`) ||
          document.getElementById('sec-chords-gallery');
        if (chordEl) {
          chordEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          chordEl.classList.add('ring-2', 'ring-amber-500', 'rounded-xl', 'px-2');
          window.setTimeout(() => {
            chordEl.classList.remove('ring-2', 'ring-amber-500', 'rounded-xl', 'px-2');
          }, 2200);
        }
      }, 140);
    },
    [recordReturnFromLinear]
  );

  const handleReturnToPart12 = useCallback(() => {
    if (!returnToLinear) return;
    const secId = returnToLinear.sectionId;
    setReturnToLinear(null);
    setSectionByPart((prev) => ({ ...prev, 12: secId }));
    setActivePart(12);
    window.setTimeout(() => {
      const el = document.getElementById(secId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, [returnToLinear]);

  const handleOpenLeavittChordInExplorer = useCallback(
    (chordId: string, targetKeyPc?: number) => {
      const idx = ALL_LEAVITT_CHORDS_FLAT.findIndex((e) => e.diagram.id === chordId);
      if (typeof targetKeyPc === 'number') {
        setKeyPc(targetKeyPc);
      }
      setExplorerState((prev) => ({
        ...prev,
        source: 'leavitt',
        leavittMode: 'chords',
        leavittChordIdx: idx >= 0 ? idx : 0,
      }));
      setActivePart(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleOpenLeavittFingeringInExplorer = useCallback(
    (
      fingeringTypeId: 'type1' | 'type1a' | 'type2' | 'type3' | 'type4',
      targetKeyPc?: number
    ) => {
      const idx = LEAVITT_SCALE_SYSTEMS.findIndex((sc) => sc.fingeringTypeId === fingeringTypeId);
      if (typeof targetKeyPc === 'number') {
        setKeyPc(targetKeyPc);
      }
      setExplorerState((prev) => ({
        ...prev,
        source: 'leavitt',
        leavittMode: 'scales',
        leavittScaleIdx: idx >= 0 ? idx : 0,
        leavittPosition: 'exact',
      }));
      setActivePart(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleRandomJump = useCallback(() => {
    const randInt = (max: number) => Math.floor(Math.random() * Math.max(1, max));
    const pickFrom = <T,>(arr: readonly T[]): T => arr[randInt(arr.length)];

    // Pick a random part from all 14 modules (re-roll once if it lands on the exact same part to encourage exploration)
    const allParts = BOOK_MODULES.map((m) => m.part);
    let targetPart = pickFrom(allParts);
    if (allParts.length > 1 && targetPart === activePart && Math.random() < 0.75) {
      const otherParts = allParts.filter((p) => p !== activePart);
      targetPart = pickFrom(otherParts);
    }

    setReturnToLinear(null);

    if (targetPart === 4) {
      const sources: ExplorerState['source'][] = [
        'crespo',
        'latarski',
        'chords',
        'scales',
        'cochrane',
        'orbits',
        'stump',
        'theory',
        'linear',
        'leavitt',
      ];
      const src = pickFrom(sources);

      setExplorerState((prev) => {
        if (src === 'crespo') {
          return { ...prev, source: 'crespo', crespoIdx: randInt(CRESPO_FLAT_ITEMS.length) };
        }
        if (src === 'latarski') {
          return { ...prev, source: 'latarski', latarskiIdx: randInt(LATARSKI_CHORDS.length) };
        }
        if (src === 'chords') {
          if (Math.random() < 0.35 && CHORD_PROGRESSIONS.length > 0) {
            return {
              ...prev,
              source: 'chords',
              chordMode: 'progression',
              progressionId: pickFrom(CHORD_PROGRESSIONS).id,
              progActiveStep: 'all',
            };
          }
          return {
            ...prev,
            source: 'chords',
            chordMode: 'single',
            chordTypeId: pickFrom(CHORD_LIBRARY_CATALOG).id,
          };
        }
        if (src === 'scales') {
          return {
            ...prev,
            source: 'scales',
            scaleIdx: randInt(LATARSKI_SCALE_PATTERNS.length + JORGE_FERNANDEZ_SCALES.length),
          };
        }
        if (src === 'cochrane') {
          return {
            ...prev,
            source: 'cochrane',
            cochraneGroupIdx: randInt(COCHRANE_BOOK_GROUPS.length),
            cochraneModeIdx: 0,
          };
        }
        if (src === 'orbits') {
          return { ...prev, source: 'orbits', orbitIdx: randInt(CHORD_ORBITS_40.length) };
        }
        if (src === 'stump') {
          if (Math.random() < 0.5 && ALL_STUMP_FIGURES_FLAT.length > 0) {
            return {
              ...prev,
              source: 'stump',
              stumpMode: 'figures',
              stumpFigureIdx: randInt(ALL_STUMP_FIGURES_FLAT.length),
            };
          }
          return {
            ...prev,
            source: 'stump',
            stumpMode: 'scales',
            stumpScaleIdx: randInt(EXTENDED_STUMP_SCALES.length),
          };
        }
        if (src === 'theory') {
          if (Math.random() < 0.5 && ALL_THEORY_CHORD_FORMULAS.length > 0) {
            return {
              ...prev,
              source: 'theory',
              theoryMode: 'chords',
              theoryChordIdx: randInt(ALL_THEORY_CHORD_FORMULAS.length),
            };
          }
          return {
            ...prev,
            source: 'theory',
            theoryMode: 'scales',
            theoryScaleIdx: randInt(ALL_THEORY_SCALES_FLAT.length),
          };
        }
        if (src === 'linear') {
          if (Math.random() < 0.5 && ALL_LINEAR_FIGURES_FLAT.length > 0) {
            return {
              ...prev,
              source: 'linear',
              linearMode: 'figures',
              linearFigureIdx: randInt(ALL_LINEAR_FIGURES_FLAT.length),
            };
          }
          return {
            ...prev,
            source: 'linear',
            linearMode: 'standards',
            linearStandardIdx: randInt(ALL_LINEAR_STANDARDS.length),
            linearSectionIdx: 0,
            linearActiveStep: 'all',
          };
        }
        // leavitt
        const modeRoll = randInt(3);
        if (modeRoll === 0 && ALL_LEAVITT_CHORDS_FLAT.length > 0) {
          return {
            ...prev,
            source: 'leavitt',
            leavittMode: 'chords',
            leavittChordIdx: randInt(ALL_LEAVITT_CHORDS_FLAT.length),
          };
        }
        if (modeRoll === 1 && ALL_LEAVITT_STUDIES_FLAT.length > 0) {
          return {
            ...prev,
            source: 'leavitt',
            leavittMode: 'studies',
            leavittStudyVol: 'all',
            leavittStudyIdx: randInt(ALL_LEAVITT_STUDIES_FLAT.length),
          };
        }
        const scaleIdx = randInt(LEAVITT_SCALE_SYSTEMS.length);
        return {
          ...prev,
          source: 'leavitt',
          leavittMode: 'scales',
          leavittScaleIdx: scaleIdx,
          leavittPosition: LEAVITT_SCALE_SYSTEMS[scaleIdx]?.fingeringTypeId ? 'exact' : 'all',
        };
      });

      setActivePart(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPart === 14) {
      const candidates = PITCH_TRAINER_PRESETS.filter(
        (p) => !(activePart === 14 && p.id === pitchTrainerPreset)
      );
      const chosen = pickFrom(candidates.length > 0 ? candidates : PITCH_TRAINER_PRESETS);
      setPitchTrainerPreset(chosen.id);
      setPitchTrainerPresetReq({ preset: chosen.id, nonce: Date.now() });
      setActivePart(14);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPart === 10 || targetPart === 11 || targetPart === 12 || targetPart === 13) {
      const list =
        targetPart === 10
          ? ALL_STUMP_CHAPTERS
          : targetPart === 11
          ? ALL_THEORY_UNITS
          : targetPart === 12
          ? ALL_LINEAR_HARMONY_MODULES
          : ALL_MODERN_METHOD_CHAPTERS;
      const nonCover = list.filter((item) => !item.id.endsWith('-cover'));
      const pool = nonCover.length > 0 ? nonCover : list;
      const filtered = pool.filter(
        (item) => !(activePart === targetPart && item.id === activeSectionId)
      );
      const chosen = pickFrom(filtered.length > 0 ? filtered : pool);

      setSectionByPart((prev) => ({ ...prev, [targetPart]: chosen.id }));
      setEngineState({ activePart: targetPart, activeSectionId: chosen.id });
      setActivePart(targetPart);
      window.setTimeout(() => {
        const el = document.getElementById(chosen.id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 140);
      return;
    }

    // Engine / BookStage parts (1, 2, 3, 5, 6, 7, 8, 9)
    const entries = getSidebarEntriesForPart(targetPart, keyPc);
    const nonCover = entries.filter((e) => !e.id.endsWith('-cover'));
    const pool = nonCover.length > 0 ? nonCover : entries;
    const filtered = pool.filter(
      (e) => !(activePart === targetPart && e.id === activeSectionId)
    );
    const chosen =
      filtered.length > 0
        ? pickFrom(filtered)
        : pool.length > 0
        ? pickFrom(pool)
        : { id: getBookModule(targetPart).defaultSectionId, label: '' };

    if (chosen.id.startsWith('wu-rt-')) {
      const routineId = chosen.id.replace('wu-rt-', '');
      setWarmupRoutineInEngine(routineId);
      setSidebarVersion((v) => v + 1);
      setSectionByPart((prev) => ({ ...prev, 6: 'sec-warmup-session' }));
      setEngineState({ activePart: 6, activeSectionId: 'sec-warmup-session' });
      setActivePart(6);
      window.setTimeout(() => {
        hydrateSectionIfNeeded('sec-warmup-session');
        const el = document.getElementById('sec-warmup-session');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 160);
      return;
    }

    setSectionByPart((prev) => ({ ...prev, [targetPart]: chosen.id }));
    setEngineState({ activePart: targetPart, activeSectionId: chosen.id });
    setActivePart(targetPart);
    window.setTimeout(() => {
      hydrateSectionIfNeeded(chosen.id);
      const el = document.getElementById(chosen.id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 160);
  }, [activePart, activeSectionId, keyPc, pitchTrainerPreset]);

  const handlePrint = useCallback(() => {
    const wasDark = darkMode;
    if (wasDark) setDarkMode(false);
    window.setTimeout(() => {
      window.print();
      if (wasDark) {
        window.setTimeout(() => setDarkMode(true), 300);
      }
    }, 140);
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-page)] text-[var(--ink-primary)] transition-colors duration-150">
      <TopBar
        activeBook={activeBook}
        instrument={instrument}
        onInstrumentChange={setInstrument}
        bassStrings={bassStrings}
        keyPc={keyPc}
        onKeyPcChange={setKeyPc}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onOpenPdfs={() => setPdfsOpen(true)}
        onRandomJump={handleRandomJump}
        onPrint={handlePrint}
      />

      <div className="flex flex-1 w-full">
        <Sidebar
          open={sidebarOpen}
          onCloseMobile={() => {
            if (window.innerWidth < 1024) setSidebarOpen(false);
          }}
          activePart={activePart}
          instrument={instrument}
          bassStrings={bassStrings}
          onSelectPart={handleSelectPart}
          entries={sidebarEntries}
          activeSectionId={activeSectionId}
          onJumpToSection={handleJumpToSection}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          <div className="w-full max-w-[1440px] mx-auto">
            <StudyControlsBar
              instrument={instrument}
              bassStrings={bassStrings}
              onBassStringsChange={setBassStrings}
              tuningId={tuningId}
              onTuningChange={handleTuningChange}
              pianoOctaves={pianoOctaves}
              onPianoOctavesChange={setPianoOctaves}
              highlightIntervals={highlightIntervals}
              onToggleInterval={(key) =>
                setHighlightIntervals((prev) => ({ ...prev, [key]: !prev[key] }))
              }
              onSetAllIntervals={(enabled) =>
                setHighlightIntervals({ third: enabled, fifth: enabled, seventh: enabled })
              }
            />

            {returnToLinear && activePart !== 12 && (
              <div className="no-print mb-4 rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/40 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleReturnToPart12}
                  className="inline-flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Volver a Parte XII (Armonía Lineal · {returnToLinear.label})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReturnToLinear(null)}
                  aria-label="Cerrar barra de retorno"
                  className="p-1 rounded-md text-amber-800 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {activePart === 4 ? (
              <FretboardExplorer
                state={explorerState}
                onChangeState={setExplorerState}
                instrument={instrument}
                bassStrings={bassStrings}
                keyPc={keyPc}
                onKeyPcChange={setKeyPc}
                tuningId={tuningId}
                darkMode={darkMode}
                highlightKey={highlightKey}
              />
            ) : activePart === 14 ? (
              <PitchTrainer
                instrument={instrument}
                bassStrings={bassStrings}
                tuningId={tuningId}
                guitarTuningId={guitarTuningId}
                darkMode={darkMode}
                presetRequest={pitchTrainerPresetReq}
                onActivePresetChange={setPitchTrainerPreset}
              />
            ) : activePart === 10 ? (
              <MetalMasterclassPart10
                instrument={instrument}
                bassStrings={bassStrings}
                tuningId={tuningId}
                pianoOctaves={pianoOctaves}
                keyPc={keyPc}
                viewMode={viewMode}
                darkMode={darkMode}
                activeSectionId={activeSectionId}
                onJumpToSection={handleJumpToSection}
              />
            ) : activePart === 11 ? (
              <EducationTheoryPart11
                instrument={instrument}
                bassStrings={bassStrings}
                tuningId={tuningId}
                pianoOctaves={pianoOctaves}
                keyPc={keyPc}
                onKeyPcChange={setKeyPc}
                viewMode={viewMode}
                darkMode={darkMode}
                activeSectionId={activeSectionId}
                onJumpToSection={handleJumpToSection}
              />
            ) : activePart === 12 ? (
              <LinearHarmonyPart12
                instrument={instrument}
                bassStrings={bassStrings}
                tuningId={tuningId}
                pianoOctaves={pianoOctaves}
                keyPc={keyPc}
                viewMode={viewMode}
                darkMode={darkMode}
                activeSectionId={activeSectionId}
                onJumpToSection={handleJumpToSection}
                onOpenScaleInPart7={handleOpenScaleInPart7}
                onOpenScaleInExplorer={handleOpenScaleInExplorer}
                onOpenChordInPart3={handleOpenChordInPart3}
                onOpenChordInExplorer={handleOpenChordInExplorer}
              />
            ) : activePart === 13 ? (
              <ModernMethodPart13
                instrument={instrument}
                bassStrings={bassStrings}
                tuningId={tuningId}
                pianoOctaves={pianoOctaves}
                keyPc={keyPc}
                viewMode={viewMode}
                darkMode={darkMode}
                highlightIntervals={highlightIntervals}
                activeSectionId={activeSectionId}
                onJumpToSection={handleJumpToSection}
                onOpenChordInExplorer={handleOpenLeavittChordInExplorer}
                onOpenFingeringInExplorer={handleOpenLeavittFingeringInExplorer}
              />
            ) : (
              <BookStage
                activePart={activePart}
                keyPc={keyPc}
                instrument={instrument}
                bassStrings={bassStrings}
                tuningId={tuningId}
                pianoOctaves={pianoOctaves}
                viewMode={viewMode}
                darkMode={darkMode}
                highlightKey={highlightKey}
                activeSectionId={activeSectionId}
                onJumpToSection={handleJumpToSection}
                onKeyPcChange={setKeyPc}
                onOpenChordInExplorer={handleOpenChordInExplorer}
                onOpenScaleInPart7={handleOpenScaleInPart7}
                onSidebarRefresh={() => setSidebarVersion((v) => v + 1)}
              />
            )}
          </div>
        </main>
      </div>

      <MetronomeWidget instrument={instrument} />
      <PdfsModal
        open={pdfsOpen}
        onClose={() => setPdfsOpen(false)}
        onSelectPart={handleSelectPart}
        onOpenPart10={() => handleSelectPart(10)}
        onOpenPart11={() => handleSelectPart(11)}
        onOpenPart12={() => handleSelectPart(12)}
        onOpenPart13={() => handleSelectPart(13)}
      />
    </div>
  );
}
