export interface Tab {
  id: string;
  name: string;
}

export interface Exercise {
  id: string;
  tabId: string;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  videoLink: string;
  completedReps?: (number | null)[];
  isDone?: boolean;
}

export interface PR {
  id: string;
  exerciseName: string;
  weight: number;
  completedReps: number[];
  date: string;
}

export interface WorkoutLog {
  id: string;
  date: string;
  exerciseName: string;
  weight: number;
  totalReps: number;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  accentColor: 'emerald' | 'blue' | 'purple' | 'rose' | 'orange';
  textSize: 'small' | 'medium' | 'large';
}
