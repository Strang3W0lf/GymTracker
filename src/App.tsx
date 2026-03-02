import React, { useState, useMemo, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Tab, Exercise, PR, WorkoutLog } from './types';
import { Plus, CalendarDays, Activity, ChevronDown, Edit2, Trophy, Dumbbell, Trash2, Maximize, Minimize, Settings, Download, Upload, TrendingUp, CheckCircle2, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal } from './components/Modal';
import { ExerciseCard } from './components/ExerciseCard';
import { RestTimer } from './components/RestTimer';
import { AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MOTIVATIONAL_QUOTES = [
  "The only bad workout is the one that didn't happen.",
  "It never gets easier, you just get stronger.",
  "What seems impossible today will one day become your warm-up.",
  "Don't stop when you're tired. Stop when you're done.",
  "Discipline is doing what you hate to do, but nonetheless doing it like you love it.",
  "The hard days are what make you stronger.",
  "Push yourself, because no one else is going to do it for you.",
  "Success starts with self-discipline.",
  "Your body can stand almost anything. It's your mind that you have to convince.",
  "Wake up with determination. Go to bed with satisfaction."
];

export default function App() {
  const [tabs, setTabs] = useLocalStorage<Tab[]>('gym-tabs', []);
  const [exercises, setExercises] = useLocalStorage<Exercise[]>('gym-exercises', []);
  const [prs, setPrs] = useLocalStorage<PR[]>('gym-prs', []);
  const [history, setHistory] = useLocalStorage<WorkoutLog[]>('gym-history', []);
  const [activeTabId, setActiveTabId] = useLocalStorage<string | null>('gym-active-tab', null);
  const [currentView, setCurrentView] = useState<'workouts' | 'prs' | 'progress' | 'calendar'>('workouts');

  const [isTabModalOpen, setIsTabModalOpen] = useState(false);
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [isDaySelectorOpen, setIsDaySelectorOpen] = useState(false);
  const [isPrModalOpen, setIsPrModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isClearHistoryModalOpen, setIsClearHistoryModalOpen] = useState(false);
  const [clearHistoryType, setClearHistoryType] = useState<'all' | 'date'>('all');
  const [clearHistoryDate, setClearHistoryDate] = useState(new Date().toISOString().split('T')[0]);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(true);
  const [quote, setQuote] = useState('');
  
  const [themeColor, setThemeColor] = useLocalStorage<'emerald' | 'blue' | 'purple' | 'rose' | 'orange'>('gym-theme', 'emerald');
  const [textSize, setTextSize] = useLocalStorage<'small' | 'medium' | 'large'>('gym-text-size', 'medium');
  const [themeMode, setThemeMode] = useLocalStorage<'dark' | 'light'>('gym-theme-mode', 'dark');

  useEffect(() => {
    setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('theme-emerald', 'theme-blue', 'theme-purple', 'theme-rose', 'theme-orange');
    html.classList.add(`theme-${themeColor}`);
    
    html.classList.remove('text-size-small', 'text-size-medium', 'text-size-large');
    html.classList.add(`text-size-${textSize}`);

    if (themeMode === 'light') {
      html.classList.add('light-theme');
    } else {
      html.classList.remove('light-theme');
    }
  }, [themeColor, textSize, themeMode]);
  
  const [editingTab, setEditingTab] = useState<Tab | null>(null);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [editingPr, setEditingPr] = useState<PR | null>(null);

  // Form states
  const [tabName, setTabName] = useState('');
  
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('10');
  const [exWeight, setExWeight] = useState('20');
  const [exVideo, setExVideo] = useState('');

  // PR Form states
  const [prName, setPrName] = useState('');
  const [prWeight, setPrWeight] = useState('20');
  const [prReps, setPrReps] = useState<string[]>([]);

  const [selectedChartExercise, setSelectedChartExercise] = useState<string>('');

  const [currentMonthDate, setCurrentMonthDate] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(new Date());

  const historyDates = useMemo(() => {
    const dates = new Set<string>();
    history.forEach(log => {
      const d = new Date(log.date);
      dates.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    });
    return dates;
  }, [history]);

  const selectedDateLogs = useMemo(() => {
    const y = selectedCalendarDate.getFullYear();
    const m = selectedCalendarDate.getMonth();
    const d = selectedCalendarDate.getDate();
    return history.filter(log => {
      const logDate = new Date(log.date);
      return logDate.getFullYear() === y && logDate.getMonth() === m && logDate.getDate() === d;
    });
  }, [history, selectedCalendarDate]);

  const uniqueHistoryExercises = useMemo(() => {
    const names = new Set(history.map(h => h.exerciseName));
    return Array.from(names).sort();
  }, [history]);

  useEffect(() => {
    if (!selectedChartExercise && uniqueHistoryExercises.length > 0) {
      setSelectedChartExercise(uniqueHistoryExercises[0]);
    }
  }, [uniqueHistoryExercises, selectedChartExercise]);

  const chartData = useMemo(() => {
    return history
      .filter(h => h.exerciseName === selectedChartExercise)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(h => ({
        date: new Date(h.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        weight: h.weight,
        totalReps: h.totalReps
      }));
  }, [history, selectedChartExercise]);

  const finishWorkout = () => {
    const today = new Date().toISOString();
    const newLogs: WorkoutLog[] = [];
    
    const updatedExercises = exercises.map(ex => {
      if (ex.tabId === activeTabId && ex.isDone) {
        const totalReps = (ex.completedReps || []).reduce((sum, r) => sum + (r || 0), 0);
        newLogs.push({
          id: Date.now().toString() + Math.random().toString(),
          date: today,
          exerciseName: ex.name.trim(),
          weight: ex.weight,
          totalReps: totalReps
        });
        return { ...ex, isDone: false, completedReps: Array(ex.sets).fill(null) };
      }
      return ex;
    });

    if (newLogs.length > 0) {
      setHistory([...history, ...newLogs]);
      setExercises(updatedExercises);
      alert('Workout saved to history!');
    } else {
      alert('No completed exercises to save. Mark exercises as done first.');
    }
  };

  const activeExercises = useMemo(() => {
    const filtered = exercises.filter(e => e.tabId === activeTabId);
    const undone = filtered.filter(e => !e.isDone);
    const done = filtered.filter(e => e.isDone);
    return [...undone, ...done];
  }, [exercises, activeTabId]);

  // Ensure we have an active tab if tabs exist
  if (tabs.length > 0 && !activeTabId) {
    setActiveTabId(tabs[0].id);
  } else if (tabs.length === 0 && activeTabId) {
    setActiveTabId(null);
  }

  // Automatic PR tracking
  useEffect(() => {
    setPrs(prevPrs => {
      let updated = false;
      const newPrs = [...prevPrs];

      exercises.forEach(ex => {
        if (!ex.completedReps || !ex.completedReps.some(r => r !== null)) return;

        const tab = tabs.find(t => t.id === ex.tabId);
        const tabName = tab ? tab.name : 'Unknown Day';
        const prName = `${ex.name.trim()} (${tabName})`;
        const normalizedName = prName.toLowerCase();
        
        const currentTotalReps = ex.completedReps.reduce((sum, r) => sum + (r || 0), 0);
        
        const existingPrIndex = newPrs.findIndex(pr => pr.exerciseName.trim().toLowerCase() === normalizedName);
        
        if (existingPrIndex >= 0) {
          const existingPr = newPrs[existingPrIndex];
          const existingTotalReps = existingPr.completedReps.reduce((sum, r) => sum + (r || 0), 0);
          
          if (ex.weight > existingPr.weight || (ex.weight === existingPr.weight && currentTotalReps > existingTotalReps)) {
            newPrs[existingPrIndex] = {
              id: existingPr.id,
              exerciseName: prName,
              weight: ex.weight,
              completedReps: ex.completedReps.map(r => r || 0),
              date: new Date().toISOString()
            };
            updated = true;
          }
        } else {
          newPrs.push({
            id: Date.now().toString() + Math.random().toString(),
            exerciseName: prName,
            weight: ex.weight,
            completedReps: ex.completedReps.map(r => r || 0),
            date: new Date().toISOString()
          });
          updated = true;
        }
      });

      return updated ? newPrs : prevPrs;
    });
  }, [exercises, tabs, setPrs]);

  const handleSaveTab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tabName.trim()) return;

    if (editingTab) {
      setTabs(tabs.map(t => t.id === editingTab.id ? { ...t, name: tabName } : t));
    } else {
      const newTab: Tab = { id: Date.now().toString(), name: tabName };
      setTabs([...tabs, newTab]);
      setActiveTabId(newTab.id);
    }
    setIsTabModalOpen(false);
    setTabName('');
    setEditingTab(null);
  };

  const handleDeleteTab = (id: string) => {
    setTabs(tabs.filter(t => t.id !== id));
    setExercises(exercises.filter(e => e.tabId !== id));
    if (activeTabId === id) {
      setActiveTabId(tabs[0]?.id || null);
    }
  };

  const handleSaveExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exName.trim() || !activeTabId) return;

    const exerciseData: Exercise = {
      id: editingExercise ? editingExercise.id : Date.now().toString(),
      tabId: activeTabId,
      name: exName,
      sets: parseInt(exSets) || 0,
      reps: parseInt(exReps) || 0,
      weight: parseFloat(exWeight) || 0,
      videoLink: exVideo,
    };

    if (editingExercise) {
      setExercises(exercises.map(ex => ex.id === editingExercise.id ? exerciseData : ex));
    } else {
      setExercises([...exercises, exerciseData]);
    }

    setIsExerciseModalOpen(false);
    resetExerciseForm();
  };

  const resetExerciseForm = () => {
    setExName('');
    setExSets('3');
    setExReps('10');
    setExWeight('20');
    setExVideo('');
    setEditingExercise(null);
  };

  const openEditExercise = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setExName(exercise.name);
    setExSets(exercise.sets.toString());
    setExReps(exercise.reps.toString());
    setExWeight(exercise.weight.toString());
    setExVideo(exercise.videoLink || '');
    setIsExerciseModalOpen(true);
  };

  const deleteExercise = (id: string) => {
    setExercises(exercises.filter(e => e.id !== id));
  };

  const handleUpdateCompletedReps = (exerciseId: string, setIndex: number, reps: number | null) => {
    setExercises(exercises.map(ex => {
      if (ex.id === exerciseId) {
        const newCompleted = [...(ex.completedReps || Array(ex.sets).fill(null))];
        while (newCompleted.length < ex.sets) newCompleted.push(null);
        newCompleted[setIndex] = reps;
        return { ...ex, completedReps: newCompleted };
      }
      return ex;
    }));
  };

  const moveExercise = (id: string, direction: 'up' | 'down') => {
    const activeIndex = activeExercises.findIndex(e => e.id === id);
    if (activeIndex < 0) return;
    
    const targetIndex = direction === 'up' ? activeIndex - 1 : activeIndex + 1;
    if (targetIndex < 0 || targetIndex >= activeExercises.length) return;

    const targetId = activeExercises[targetIndex].id;

    setExercises(prev => {
      const newExercises = [...prev];
      const globalIdx1 = newExercises.findIndex(e => e.id === id);
      const globalIdx2 = newExercises.findIndex(e => e.id === targetId);
      
      if (globalIdx1 >= 0 && globalIdx2 >= 0) {
        const temp = newExercises[globalIdx1];
        newExercises[globalIdx1] = newExercises[globalIdx2];
        newExercises[globalIdx2] = temp;
      }
      
      return newExercises;
    });
  };

  const toggleExerciseDone = (id: string) => {
    setExercises(exercises.map(ex => ex.id === id ? { ...ex, isDone: !ex.isDone } : ex));
  };

  const handleSavePr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPr || !prName.trim()) return;

    const updatedPr: PR = {
      ...editingPr,
      exerciseName: prName,
      weight: parseFloat(prWeight) || 0,
      completedReps: prReps.map(r => parseInt(r) || 0)
    };

    setPrs(prs.map(p => p.id === editingPr.id ? updatedPr : p));
    setIsPrModalOpen(false);
    setEditingPr(null);
  };

  const openEditPr = (pr: PR) => {
    setEditingPr(pr);
    setPrName(pr.exerciseName);
    setPrWeight(pr.weight.toString());
    setPrReps(pr.completedReps.map(r => r.toString()));
    setIsPrModalOpen(true);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleExportData = () => {
    const data = { tabs, exercises, prs, history };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gymtracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.tabs && data.exercises && data.prs) {
          setTabs(data.tabs);
          setExercises(data.exercises);
          setPrs(data.prs);
          setHistory(data.history || []);
          alert('Data imported successfully! (Workout days, exercises, PRs, and history)');
          setIsSettingsModalOpen(false);
        } else {
          alert('Invalid backup file format. Missing required data.');
        }
      } catch (err) {
        alert('Error reading backup file. Make sure it is a valid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleClearHistorySubmit = () => {
    if (clearHistoryType === 'all') {
      setHistory([]);
      alert('All workout history has been cleared.');
    } else {
      if (!clearHistoryDate) {
        alert('Please select a date.');
        return;
      }
      const [year, month, day] = clearHistoryDate.split('-').map(Number);
      
      const newHistory = history.filter(log => {
        const logDate = new Date(log.date);
        return !(logDate.getFullYear() === year && logDate.getMonth() === month - 1 && logDate.getDate() === day);
      });
      
      setHistory(newHistory);
      alert(`Workout history for ${clearHistoryDate} has been cleared.`);
    }
    setIsClearHistoryModalOpen(false);
    setIsSettingsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-bg-base text-text-primary font-sans selection:bg-accent-500/30 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-bg-base/80 backdrop-blur-xl border-b border-border-base pt-safe">
        <div className="px-4 py-4 flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-accent-500 flex items-center justify-center text-black">
              <Activity size={20} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">GymTracker</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="p-2 text-text-secondary hover:text-accent-400 hover:bg-accent-400/10 rounded-full transition-colors"
              aria-label="Settings"
            >
              <Settings size={20} />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2 text-text-secondary hover:text-accent-400 hover:bg-accent-400/10 rounded-full transition-colors"
              aria-label="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
            {currentView === 'workouts' && (
              <button
                onClick={() => {
                  setEditingTab(null);
                  setTabName('');
                  setIsTabModalOpen(true);
                }}
                className="text-sm font-medium text-accent-500 hover:text-accent-400 bg-accent-500/10 hover:bg-accent-500/20 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1"
              >
                <Plus size={16} />
                <span>New Day</span>
              </button>
            )}
          </div>
        </div>

        {/* Current Day Selector Button */}
        {currentView === 'workouts' && (
          <div className="px-4 pb-4 max-w-md mx-auto">
            <button 
              onClick={() => setIsDaySelectorOpen(true)}
              className="w-full bg-bg-surface hover:bg-bg-surface-dark border border-border-base rounded-2xl p-4 flex items-center justify-between transition-colors active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-accent-500/10 flex items-center justify-center text-accent-500">
                  <CalendarDays size={24} />
                </div>
                <div className="text-left">
                  <div className="text-xs text-text-tertiary font-medium uppercase tracking-wider mb-0.5">Current Day</div>
                  <div className="text-lg font-semibold text-text-primary">
                    {tabs.length > 0 && activeTabId ? tabs.find(t => t.id === activeTabId)?.name : 'Select a Day'}
                  </div>
                </div>
              </div>
              <ChevronDown className="text-text-tertiary" size={24} />
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="p-4 max-w-md mx-auto pb-32">
        {currentView === 'workouts' ? (
          tabs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <div className="w-16 h-16 rounded-full bg-bg-surface flex items-center justify-center text-text-tertiary mb-4">
                <CalendarDays size={32} />
              </div>
              <h2 className="text-xl font-semibold mb-2">No workout days yet</h2>
              <p className="text-text-tertiary mb-6 text-sm">Create your first day to start tracking your exercises.</p>
              <button
                onClick={() => setIsTabModalOpen(true)}
                className="bg-accent-500 text-black font-semibold px-8 py-4 rounded-2xl flex items-center gap-2 hover:bg-accent-400 transition-colors active:scale-[0.98]"
              >
                <Plus size={24} />
                Create Workout Day
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {activeExercises.map((exercise, index) => {
                  const isFirst = index === 0 || activeExercises[index - 1].isDone !== exercise.isDone;
                  const isLast = index === activeExercises.length - 1 || activeExercises[index + 1].isDone !== exercise.isDone;
                  
                  return (
                    <ExerciseCard
                      key={exercise.id}
                      exercise={exercise}
                      isFirst={isFirst}
                      isLast={isLast}
                      onEdit={openEditExercise}
                      onDelete={deleteExercise}
                      onMoveUp={(id) => moveExercise(id, 'up')}
                      onMoveDown={(id) => moveExercise(id, 'down')}
                      onUpdateCompletedReps={handleUpdateCompletedReps}
                      onToggleDone={toggleExerciseDone}
                    />
                  );
                })}
              </AnimatePresence>
              
              {activeExercises.length > 0 && (
                <div className="pt-4 pb-8">
                  <button
                    onClick={finishWorkout}
                    className="w-full bg-accent-500/10 text-accent-500 border border-accent-500/20 hover:bg-accent-500/20 font-semibold px-4 py-4 rounded-2xl flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                  >
                    <CheckCircle2 size={24} />
                    Finish Workout & Save History
                  </button>
                </div>
              )}

              {activeExercises.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-text-tertiary">No exercises added for this day.</p>
                </div>
              )}
            </div>
          )
        ) : currentView === 'prs' ? (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold px-2 mb-6">Personal Records</h2>
            {prs.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-bg-surface flex items-center justify-center text-yellow-500/50 mx-auto mb-4">
                  <Trophy size={32} />
                </div>
                <p className="text-text-tertiary">No PRs recorded yet. Complete some exercises to see your all-time bests here!</p>
              </div>
            ) : (
              prs.sort((a, b) => a.exerciseName.localeCompare(b.exerciseName)).map(pr => (
                <div key={pr.id} className="bg-bg-surface border border-border-base rounded-2xl p-4 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500">
                        <Trophy size={24} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-text-primary">{pr.exerciseName}</h3>
                        <div className="text-sm text-text-tertiary">{new Date(pr.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="bg-bg-surface-dark rounded-xl px-3 py-2 border border-border-base/50 flex items-baseline gap-1">
                        <span className="text-xl font-bold text-accent-400">{pr.weight}</span>
                        <span className="text-xs text-text-tertiary">kg</span>
                      </div>
                      <button
                        onClick={() => openEditPr(pr)}
                        className="p-2 text-text-tertiary hover:text-accent-400 hover:bg-accent-400/10 rounded-xl transition-colors active:scale-95"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => setPrs(prs.filter(p => p.id !== pr.id))}
                        className="p-2 text-text-tertiary hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors active:scale-95"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pr.completedReps.map((reps, idx) => (
                      <div key={idx} className="bg-bg-surface-dark px-3 py-2 rounded-xl border border-border-base/50 flex items-center gap-2">
                        <span className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Set {idx + 1}</span>
                        <span className="text-base font-bold text-text-primary">{reps} <span className="text-xs font-normal text-text-tertiary">reps</span></span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : currentView === 'progress' ? (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold px-2 mb-6">Progress</h2>
            {uniqueHistoryExercises.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-bg-surface flex items-center justify-center text-accent-500/50 mx-auto mb-4">
                  <TrendingUp size={32} />
                </div>
                <p className="text-text-tertiary">No workout history yet. Finish a workout to see your progress charts!</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="px-2">
                  <label className="block text-sm font-medium text-text-secondary mb-2">Select Exercise</label>
                  <div className="relative">
                    <select
                      value={selectedChartExercise}
                      onChange={(e) => setSelectedChartExercise(e.target.value)}
                      className="w-full bg-bg-surface border border-border-base rounded-xl px-4 py-3 text-text-primary appearance-none focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all"
                    >
                      {uniqueHistoryExercises.map(name => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" size={20} />
                  </div>
                </div>

                {chartData.length < 2 ? (
                  <div className="text-center py-8 bg-bg-surface/50 rounded-2xl border border-border-base/50">
                    <p className="text-text-tertiary text-sm">Need at least 2 workout sessions to show a trend.</p>
                  </div>
                ) : (
                  <>
                    <div className="bg-bg-surface border border-border-base rounded-2xl p-4">
                      <h3 className="text-sm font-medium text-text-secondary mb-4">Weight Lifted (kg)</h3>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                            <XAxis dataKey="date" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                              itemStyle={{ color: '#10b981' }}
                            />
                            <Line type="monotone" dataKey="weight" name="Weight" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-bg-surface border border-border-base rounded-2xl p-4">
                      <h3 className="text-sm font-medium text-text-secondary mb-4">Total Reps</h3>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                            <XAxis dataKey="date" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                              itemStyle={{ color: '#3b82f6' }}
                            />
                            <Line type="monotone" dataKey="totalReps" name="Total Reps" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-2xl font-bold">Activity Log</h2>
              <div className="flex items-center gap-4">
                <button onClick={() => setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() - 1, 1))} className="p-2 text-text-secondary hover:text-text-primary">
                  <ChevronLeft size={24} />
                </button>
                <span className="text-lg font-medium w-32 text-center">
                  {currentMonthDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
                <button onClick={() => setCurrentMonthDate(new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 1))} className="p-2 text-text-secondary hover:text-text-primary">
                  <ChevronRight size={24} />
                </button>
              </div>
            </div>
            
            <div className="bg-bg-surface border border-border-base rounded-2xl p-4">
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                  <div key={day} className="text-center text-xs font-medium text-text-tertiary py-2">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth(), 1).getDay() }, (_, i) => i).map(b => (
                  <div key={`blank-${b}`} className="aspect-square" />
                ))}
                {Array.from({ length: new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 0).getDate() }, (_, i) => i + 1).map(day => {
                  const year = currentMonthDate.getFullYear();
                  const month = currentMonthDate.getMonth();
                  const isSelected = selectedCalendarDate.getDate() === day && selectedCalendarDate.getMonth() === month && selectedCalendarDate.getFullYear() === year;
                  const hasWorkout = historyDates.has(`${year}-${month}-${day}`);
                  const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;
                  
                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedCalendarDate(new Date(year, month, day))}
                      className={`aspect-square rounded-xl flex items-center justify-center relative transition-all ${
                        isSelected ? 'bg-accent-500 text-black font-bold' : 
                        isToday ? 'bg-bg-surface-dark text-text-primary font-bold' : 'text-text-secondary hover:bg-bg-surface-dark'
                      }`}
                    >
                      {day}
                      {hasWorkout && !isSelected && (
                        <div className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-accent-500" />
                      )}
                      {hasWorkout && isSelected && (
                        <div className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-bg-base" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-semibold px-2">
                {selectedCalendarDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
              </h3>
              {selectedDateLogs.length === 0 ? (
                <div className="text-center py-8 bg-bg-surface/50 rounded-2xl border border-border-base/50">
                  <p className="text-text-tertiary text-sm">No workouts logged on this date.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDateLogs.map(log => (
                    <div key={log.id} className="bg-bg-surface border border-border-base rounded-xl p-4 flex justify-between items-center">
                      <div>
                        <h4 className="font-medium text-text-primary">{log.exerciseName}</h4>
                        <p className="text-sm text-text-tertiary">{log.totalReps} total reps</p>
                      </div>
                      <div className="bg-bg-surface-dark px-3 py-1.5 rounded-lg border border-border-base/50">
                        <span className="font-bold text-accent-400">{log.weight}</span>
                        <span className="text-xs text-text-tertiary ml-1">kg</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* FAB */}
      {currentView === 'workouts' && tabs.length > 0 && (
        <div className="fixed bottom-24 right-6 z-20 md:left-1/2 md:right-auto md:-translate-x-1/2 md:ml-[180px]">
          <button
            onClick={() => {
              resetExerciseForm();
              setIsExerciseModalOpen(true);
            }}
            className="w-16 h-16 bg-accent-500 hover:bg-accent-400 text-black rounded-2xl flex items-center justify-center shadow-lg shadow-accent-500/20 transition-transform hover:scale-105 active:scale-95"
          >
            <Plus size={32} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Day Selector Modal */}
      <Modal
        isOpen={isDaySelectorOpen}
        onClose={() => setIsDaySelectorOpen(false)}
        title="Workout Days"
      >
        <div className="flex flex-col gap-3 pb-4">
          {tabs.length === 0 ? (
            <p className="text-text-tertiary text-center py-4">No days created yet.</p>
          ) : (
            tabs.map(tab => (
              <div key={tab.id} className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveTabId(tab.id);
                    setIsDaySelectorOpen(false);
                  }}
                  className={`flex-1 text-left p-4 rounded-2xl border transition-colors active:scale-[0.98] ${
                    activeTabId === tab.id 
                      ? 'bg-accent-500/10 border-accent-500/50 text-accent-500' 
                      : 'bg-bg-surface border-border-base text-text-primary hover:bg-bg-surface-dark'
                  }`}
                >
                  <span className="text-lg font-medium">{tab.name}</span>
                </button>
                <button
                  onClick={() => {
                    setEditingTab(tab);
                    setTabName(tab.name);
                    setIsTabModalOpen(true);
                    setIsDaySelectorOpen(false);
                  }}
                  className="p-4 bg-bg-surface border border-border-base rounded-2xl text-text-secondary hover:text-text-primary active:scale-[0.98]"
                >
                  <Edit2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>
        <button
          onClick={() => {
            setEditingTab(null);
            setTabName('');
            setIsTabModalOpen(true);
            setIsDaySelectorOpen(false);
          }}
          className="w-full mt-2 bg-accent-500 text-black font-semibold p-4 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        >
          <Plus size={24} />
          Create New Day
        </button>
      </Modal>

      {/* Tab Modal */}
      <Modal
        isOpen={isTabModalOpen}
        onClose={() => setIsTabModalOpen(false)}
        title={editingTab ? 'Edit Day' : 'New Workout Day'}
      >
        <form onSubmit={handleSaveTab} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Day Name</label>
            <input
              type="text"
              value={tabName}
              onChange={(e) => setTabName(e.target.value)}
              placeholder="e.g., Monday - Chest"
              className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all"
              autoFocus
            />
          </div>
          <div className="flex gap-3 pt-2">
            {editingTab && (
              <button
                type="button"
                onClick={() => {
                  handleDeleteTab(editingTab.id);
                  setIsTabModalOpen(false);
                }}
                className="px-4 py-3 rounded-xl font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
              >
                Delete
              </button>
            )}
            <button
              type="submit"
              disabled={!tabName.trim()}
              className="flex-1 bg-accent-500 text-black font-semibold px-4 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent-400 transition-colors"
            >
              Save Day
            </button>
          </div>
        </form>
      </Modal>

      {/* Exercise Modal */}
      <Modal
        isOpen={isExerciseModalOpen}
        onClose={() => setIsExerciseModalOpen(false)}
        title={editingExercise ? 'Edit Exercise' : 'Add Exercise'}
      >
        <form onSubmit={handleSaveExercise} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Exercise Name</label>
            <input
              type="text"
              value={exName}
              onChange={(e) => setExName(e.target.value)}
              placeholder="e.g., Bench Press"
              className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all"
              autoFocus
            />
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Sets</label>
              <input
                type="number"
                value={exSets}
                onChange={(e) => setExSets(e.target.value)}
                min="0"
                className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Reps</label>
              <input
                type="number"
                value={exReps}
                onChange={(e) => setExReps(e.target.value)}
                min="0"
                className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all text-center"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Weight (kg)</label>
              <input
                type="number"
                value={exWeight}
                onChange={(e) => setExWeight(e.target.value)}
                min="0"
                step="0.5"
                className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all text-center"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">YouTube Shorts Link (Optional)</label>
            <input
              type="url"
              value={exVideo}
              onChange={(e) => setExVideo(e.target.value)}
              placeholder="https://youtube.com/shorts/..."
              className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={!exName.trim()}
              className="w-full bg-accent-500 text-black font-semibold px-4 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent-400 transition-colors"
            >
              {editingExercise ? 'Save Changes' : 'Add Exercise'}
            </button>
          </div>
        </form>
      </Modal>

      {/* PR Edit Modal */}
      <Modal
        isOpen={isPrModalOpen}
        onClose={() => setIsPrModalOpen(false)}
        title="Edit Personal Record"
      >
        <form onSubmit={handleSavePr} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Exercise Name</label>
            <input
              type="text"
              value={prName}
              onChange={(e) => setPrName(e.target.value)}
              className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Weight (kg)</label>
            <input
              type="number"
              value={prWeight}
              onChange={(e) => setPrWeight(e.target.value)}
              min="0"
              step="0.5"
              className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Completed Reps (per set)</label>
            <div className="flex flex-wrap gap-2">
              {prReps.map((reps, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-bg-surface-dark p-2 rounded-xl border border-border-base">
                  <span className="text-xs text-text-tertiary w-10">Set {idx + 1}</span>
                  <input
                    type="number"
                    value={reps}
                    onChange={(e) => {
                      const newReps = [...prReps];
                      newReps[idx] = e.target.value;
                      setPrReps(newReps);
                    }}
                    min="0"
                    className="w-16 bg-bg-surface border border-border-base rounded-lg px-2 py-1 text-center text-text-primary focus:outline-none focus:border-accent-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={!prName.trim()}
              className="w-full bg-accent-500 text-black font-semibold px-4 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent-400 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Settings Modal */}
      <Modal
        isOpen={isSettingsModalOpen}
        onClose={() => {
          setIsSettingsModalOpen(false);
        }}
        title="Settings & Backup"
      >
        <div className="space-y-6 py-2">
          <div className="bg-bg-surface border border-border-base rounded-2xl p-4">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Appearance</h3>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-secondary mb-3">Theme Color</label>
              <div className="flex gap-3">
                {(['emerald', 'blue', 'purple', 'rose', 'orange'] as const).map(color => {
                  const bgColors = {
                    emerald: '#10b981',
                    blue: '#3b82f6',
                    purple: '#a855f7',
                    rose: '#f43f5e',
                    orange: '#f97316'
                  };
                  return (
                    <button
                      key={color}
                      onClick={() => setThemeColor(color)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-95 ${themeColor === color ? 'ring-2 ring-text-primary ring-offset-2 ring-offset-bg-surface' : ''}`}
                      style={{ backgroundColor: bgColors[color] }}
                      aria-label={`${color} theme`}
                    >
                      {themeColor === color && <CheckCircle2 size={20} className="text-black" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-text-secondary mb-3">Theme Mode</label>
              <div className="flex gap-2 bg-bg-surface-dark p-1 rounded-xl border border-border-base">
                {(['dark', 'light'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setThemeMode(mode)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${themeMode === mode ? 'bg-bg-surface text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-3">Text Size</label>
              <div className="flex gap-2 bg-bg-surface-dark p-1 rounded-xl border border-border-base">
                {(['small', 'medium', 'large'] as const).map(size => (
                  <button
                    key={size}
                    onClick={() => setTextSize(size)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${textSize === size ? 'bg-bg-surface text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-bg-surface border border-border-base rounded-2xl p-4">
            <h3 className="text-lg font-semibold text-text-primary mb-2">Backup Data</h3>
            <p className="text-sm text-text-secondary mb-4">
              Export your workout days, exercises, personal records, progress, and calendar history to a file so you can restore them later or transfer them to another device.
            </p>
            <button
              onClick={handleExportData}
              className="w-full bg-bg-surface-dark hover:bg-bg-surface-dark text-text-primary font-medium px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
            >
              <Download size={20} />
              Export Backup File
            </button>
          </div>

          <div className="bg-bg-surface border border-border-base rounded-2xl p-4">
            <h3 className="text-lg font-semibold text-text-primary mb-2">Restore Data</h3>
            <p className="text-sm text-text-secondary mb-4">
              Import a previously saved backup file. Warning: This will overwrite your current data.
            </p>
            <label className="w-full bg-accent-500 hover:bg-accent-400 text-black font-semibold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-[0.98] cursor-pointer">
              <Upload size={20} />
              Import Backup File
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleImportData}
                className="hidden"
              />
            </label>
          </div>

          <div className="bg-bg-surface border border-red-900/30 rounded-2xl p-4">
            <h3 className="text-lg font-semibold text-red-400 mb-2">Clear History</h3>
            <p className="text-sm text-text-secondary mb-4">
              Delete your saved workout history. You can choose to clear all history or just a specific date.
            </p>
            <button
              onClick={() => setIsClearHistoryModalOpen(true)}
              className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
            >
              <Trash2 size={20} />
              Clear Workout History
            </button>
          </div>
        </div>
      </Modal>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-bg-surface-dark/90 backdrop-blur-xl border-t border-border-base pb-safe z-40">
        <div className="flex items-center justify-around p-2 max-w-md mx-auto">
          <button 
            onClick={() => setCurrentView('workouts')} 
            className={`flex flex-col items-center p-3 rounded-2xl w-24 transition-colors active:scale-95 ${currentView === 'workouts' ? 'text-accent-500 bg-accent-500/10' : 'text-text-tertiary hover:text-text-secondary'}`}
          >
            <Dumbbell size={24} />
            <span className="text-[11px] font-semibold mt-1.5">Workouts</span>
          </button>
          <button 
            onClick={() => setCurrentView('prs')} 
            className={`flex flex-col items-center p-3 rounded-2xl w-24 transition-colors active:scale-95 ${currentView === 'prs' ? 'text-yellow-500 bg-yellow-500/10' : 'text-text-tertiary hover:text-text-secondary'}`}
          >
            <Trophy size={24} />
            <span className="text-[11px] font-semibold mt-1.5">PRs</span>
          </button>
          <button 
            onClick={() => setCurrentView('progress')} 
            className={`flex flex-col items-center p-3 rounded-2xl w-20 transition-colors active:scale-95 ${currentView === 'progress' ? 'text-blue-500 bg-blue-500/10' : 'text-text-tertiary hover:text-text-secondary'}`}
          >
            <TrendingUp size={24} />
            <span className="text-[11px] font-semibold mt-1.5">Progress</span>
          </button>
          <button 
            onClick={() => setCurrentView('calendar')} 
            className={`flex flex-col items-center p-3 rounded-2xl w-20 transition-colors active:scale-95 ${currentView === 'calendar' ? 'text-purple-500 bg-purple-500/10' : 'text-text-tertiary hover:text-text-secondary'}`}
          >
            <Calendar size={24} />
            <span className="text-[11px] font-semibold mt-1.5">Calendar</span>
          </button>
        </div>
      </nav>

      {/* Rest Timer */}
      <RestTimer />

      {/* Quote Modal */}
      <Modal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        title="Daily Motivation"
      >
        <div className="py-6 text-center">
          <p className="text-lg font-medium text-text-primary italic">"{quote}"</p>
          <button
            onClick={() => setIsQuoteModalOpen(false)}
            className="mt-8 w-full bg-accent-500 text-black font-semibold px-4 py-3 rounded-xl hover:bg-accent-400 transition-colors active:scale-[0.98]"
          >
            Let's Go!
          </button>
        </div>
      </Modal>

      {/* Clear History Modal */}
      <Modal
        isOpen={isClearHistoryModalOpen}
        onClose={() => setIsClearHistoryModalOpen(false)}
        title="Clear Workout History"
      >
        <div className="space-y-6 py-2">
          <div className="flex gap-2 bg-bg-surface-dark p-1 rounded-xl border border-border-base">
            <button
              onClick={() => setClearHistoryType('all')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${clearHistoryType === 'all' ? 'bg-bg-surface text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}
            >
              All History
            </button>
            <button
              onClick={() => setClearHistoryType('date')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${clearHistoryType === 'date' ? 'bg-bg-surface text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}
            >
              Specific Date
            </button>
          </div>

          {clearHistoryType === 'date' && (
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Select Date</label>
              <input
                type="date"
                value={clearHistoryDate}
                onChange={(e) => setClearHistoryDate(e.target.value)}
                className="w-full bg-bg-surface-dark border border-border-base rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-500/50 focus:border-accent-500 transition-all"
              />
            </div>
          )}

          <div className="bg-red-500/10 border border-red-900/30 rounded-xl p-4">
            <p className="text-sm text-red-400">
              {clearHistoryType === 'all' 
                ? 'Warning: This will permanently delete ALL your workout history, progress charts, and calendar data. This action cannot be undone.'
                : 'Warning: This will permanently delete all workout history for the selected date. This action cannot be undone.'}
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setIsClearHistoryModalOpen(false)}
              className="flex-1 bg-bg-surface-dark hover:bg-bg-surface-dark text-text-primary font-semibold px-4 py-3 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleClearHistorySubmit}
              className="flex-1 bg-red-500 text-white font-semibold px-4 py-3 rounded-xl hover:bg-red-600 transition-colors"
            >
              Clear History
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
