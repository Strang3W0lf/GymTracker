import React, { useRef, useState } from 'react';
import { Exercise } from '../types';
import { Edit2, Trash2, Youtube, Dumbbell, ChevronDown, ChevronUp, Plus, Minus, ArrowUp, ArrowDown, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ExerciseCardProps {
  key?: React.Key;
  exercise: Exercise;
  isFirst: boolean;
  isLast: boolean;
  onEdit: (exercise: Exercise) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onUpdateCompletedReps: (id: string, setIndex: number, reps: number | null) => void;
  onToggleDone: (id: string) => void;
}

export function ExerciseCard({ exercise, isFirst, isLast, onEdit, onDelete, onMoveUp, onMoveDown, onUpdateCompletedReps, onToggleDone }: ExerciseCardProps) {
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handlePointerDown = () => {
    isLongPress.current = false;
    timerRef.current = setTimeout(() => {
      isLongPress.current = true;
      if (exercise.videoLink) {
        // Vibrate if supported to give feedback
        if ('vibrate' in navigator) {
          navigator.vibrate(50);
        }
        window.open(exercise.videoLink, '_blank');
      }
    }, 600);
  };

  const cancelLongPress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleClick = () => {
    if (!isLongPress.current) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`border rounded-2xl p-4 flex flex-col gap-4 select-none touch-manipulation cursor-pointer transition-all duration-300 ${
        exercise.isDone ? 'bg-bg-surface-dark/50 border-border-base/50 opacity-60' : 'bg-bg-surface border-border-base'
      }`}
      onPointerDown={handlePointerDown}
      onPointerUp={cancelLongPress}
      onPointerMove={cancelLongPress}
      onPointerLeave={cancelLongPress}
      onClick={handleClick}
      onContextMenu={(e) => e.preventDefault()} // Prevent default context menu on mobile
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleDone(exercise.id);
            }}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors active:scale-95 shrink-0 ${
              exercise.isDone 
                ? 'bg-accent-500 text-black' 
                : 'bg-accent-500/10 text-accent-500 hover:bg-accent-500/20'
            }`}
          >
            {exercise.isDone ? <Check size={20} strokeWidth={3} /> : <Dumbbell size={20} />}
          </button>
          <div>
            <h3 className={`text-lg font-medium transition-colors ${exercise.isDone ? 'text-text-tertiary line-through' : 'text-text-primary'}`}>
              {exercise.name}
            </h3>
            {exercise.videoLink && (
              <div className="flex items-center gap-1 text-xs text-text-tertiary mt-0.5">
                <Youtube size={12} className="text-red-500" />
                <span>Long press for video</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          {!isFirst && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMoveUp(exercise.id);
              }}
              className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-surface-dark rounded-xl transition-colors active:scale-95"
            >
              <ArrowUp size={20} />
            </button>
          )}
          {!isLast && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMoveDown(exercise.id);
              }}
              className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-surface-dark rounded-xl transition-colors active:scale-95"
            >
              <ArrowDown size={20} />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(exercise);
            }}
            className="p-2 text-text-secondary hover:text-accent-400 hover:bg-accent-400/10 rounded-xl transition-colors active:scale-95"
          >
            <Edit2 size={20} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(exercise.id);
            }}
            className="p-2 text-text-secondary hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-colors active:scale-95"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-bg-surface-dark rounded-xl p-3 flex flex-col items-center justify-center border border-border-base/50">
          <span className="text-xs text-text-tertiary font-medium uppercase tracking-wider mb-1">Sets</span>
          <span className="text-xl font-semibold text-text-primary">{exercise.sets}</span>
        </div>
        <div className="bg-bg-surface-dark rounded-xl p-3 flex flex-col items-center justify-center border border-border-base/50">
          <span className="text-xs text-text-tertiary font-medium uppercase tracking-wider mb-1">Reps</span>
          <span className="text-xl font-semibold text-text-primary">{exercise.reps}</span>
        </div>
        <div className="bg-bg-surface-dark rounded-xl p-3 flex flex-col items-center justify-center border border-border-base/50">
          <span className="text-xs text-text-tertiary font-medium uppercase tracking-wider mb-1">Weight</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-semibold text-text-primary">{exercise.weight}</span>
            <span className="text-xs text-text-tertiary">kg</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 border-t border-border-base/50 mt-2 flex flex-col gap-2 cursor-default" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-1">
                <h4 className="text-sm font-medium text-text-secondary">Track Sets</h4>
                <span className="text-xs text-text-tertiary">Target: {exercise.reps} reps</span>
              </div>
              {Array.from({ length: exercise.sets }).map((_, idx) => {
                const completed = exercise.completedReps?.[idx];
                return (
                  <div key={idx} className="flex items-center justify-between bg-bg-surface-dark p-3 rounded-2xl border border-border-base/50">
                    <span className="text-base text-text-secondary font-medium w-16">Set {idx + 1}</span>
                    <div className="flex items-center gap-1 bg-bg-surface border border-border-base rounded-xl p-1">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          const current = completed === null || completed === undefined ? exercise.reps : completed;
                          onUpdateCompletedReps(exercise.id, idx, Math.max(0, current - 1));
                        }}
                        className="p-3 text-text-secondary hover:text-text-primary active:bg-bg-surface-dark rounded-lg"
                      >
                        <Minus size={24} />
                      </button>
                      <input
                        type="number"
                        min="0"
                        placeholder="-"
                        value={completed === null || completed === undefined ? '' : completed}
                        onChange={(e) => {
                          const val = e.target.value ? parseInt(e.target.value) : null;
                          onUpdateCompletedReps(exercise.id, idx, val);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        className="w-14 bg-transparent text-center text-2xl font-semibold text-text-primary focus:outline-none"
                      />
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          const current = completed === null || completed === undefined ? exercise.reps : completed;
                          onUpdateCompletedReps(exercise.id, idx, current + 1);
                        }}
                        className="p-3 text-text-secondary hover:text-text-primary active:bg-bg-surface-dark rounded-lg"
                      >
                        <Plus size={24} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="flex justify-center -mt-2 -mb-2">
        {isExpanded ? (
          <ChevronUp size={16} className="text-text-tertiary" />
        ) : (
          <ChevronDown size={16} className="text-text-tertiary" />
        )}
      </div>
    </motion.div>
  );
}
