/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StudentProfile {
  name: string;
  avatar: string;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  badges: Badge[];
  studyHours: number;
  totalNotes: number;
  totalQuizzes: number;
  coins: number;
  username?: string;
  bio?: string;
  country?: string;
  preferredLanguage?: StudyLanguage;
  university?: string;
  college?: string;
  semester?: string;
  course?: string;
  subjects?: string;
  studyGoal?: string;
  learningStyle?: string;
  theme?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  targetXP: number;
}

export type NoteType = 'text' | 'voice' | 'canvas';

export interface Note {
  id: string;
  title: string;
  content: string; // HTML, voice URL string, or canvas JSON/dataURL
  type: NoteType;
  folder: string;
  tags: string[];
  isPinned: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  duration?: number; // for voice notes
}

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  deadline: string;
  isCompleted: boolean;
  isRecurring: boolean;
  recurringDays?: string[]; // e.g., ['Mon', 'Wed']
}

export interface Habit {
  id: string;
  title: string;
  streak: number;
  completions: string[]; // ISO Dates
  goal: 'daily' | 'weekly' | 'monthly';
  target: number;
}

export interface MCQ {
  id: string;
  question: string;
  options: string[];
  answer: string; // The correct option
  explanation: string;
  selectedAnswer?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  interval: number; // in days for Spaced Repetition
  easeFactor: number;
  nextReviewDate: string;
  timesReviewed: number;
}

export interface PYQ {
  id: string;
  subject: string;
  university: string;
  semester: string;
  year: number;
  question: string;
  sampleSolution?: string;
  isBookmarked: boolean;
}

export interface ExamCountdown {
  id: string;
  subject: string;
  date: string;
}

export type StudyLanguage = 'English' | 'Hindi' | 'Hinglish';
export type AppTheme = 'Cosmic Slate' | 'Amethyst Violet' | 'Emerald Forest';

export interface AppSettings {
  isDarkMode: boolean;
  language: StudyLanguage;
  theme: AppTheme;
  isFocusModeActive: boolean;
  notificationsEnabled: boolean;
}
