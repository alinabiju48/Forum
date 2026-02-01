
export type Subject = 'Math' | 'Science' | 'History' | 'Programming' | 'Literature' | 'General';
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type QuestionType = 'Homework Help' | 'Concept Question' | 'Study Tips';
export type Urgency = 'Needs answer soon' | 'Exam tomorrow' | 'General discussion';

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  points: number;
  badges: Badge[];
  expertTags: Subject[];
  streak: number;
  level: 'Bronze' | 'Silver' | 'Gold';
}

export interface Answer {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  upvotes: number;
  isAccepted: boolean;
  voiceNoteUrl?: string;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  subject: Subject;
  difficulty: Difficulty;
  type: QuestionType;
  urgency: Urgency;
  createdAt: string;
  upvotes: number;
  views: number;
  answers: Answer[];
  tags: string[];
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar: string;
  points: number;
  streak: number;
  level: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  reward: number;
  type: 'daily' | 'weekly' | 'achievement';
  icon: string;
}
