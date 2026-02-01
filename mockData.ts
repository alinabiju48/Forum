
import { Question, User, LeaderboardEntry, Challenge } from './types';

export const currentUser: User = {
  id: 'u1',
  name: 'Alex Rivera',
  avatar: 'https://picsum.photos/seed/alex/200',
  points: 345,
  badges: [],
  expertTags: ['Programming'],
  streak: 3,
  level: 'Bronze',
};

export const leaderboardData: LeaderboardEntry[] = [
  { rank: 1, name: 'Elena Gilbert', avatar: 'https://picsum.photos/seed/elena/100', points: 2850, streak: 14, level: 'Gold' },
  { rank: 2, name: 'Marcus Aurelius', avatar: 'https://picsum.photos/seed/marcus/100', points: 2420, streak: 8, level: 'Gold' },
  { rank: 3, name: 'Sarah Smith', avatar: 'https://picsum.photos/seed/sarah/100', points: 1980, streak: 5, level: 'Silver' },
  { rank: 4, name: 'Dave Dev', avatar: 'https://picsum.photos/seed/dave/100', points: 1540, streak: 12, level: 'Silver' },
  { rank: 5, name: 'History Buff', avatar: 'https://picsum.photos/seed/history/100', points: 1210, streak: 4, level: 'Silver' },
  { rank: 6, name: 'Alex Rivera', avatar: 'https://picsum.photos/seed/alex/100', points: 345, streak: 3, level: 'Bronze' },
];

export const challengesData: Challenge[] = [
  { id: 'c1', title: 'The Daily Helper', description: 'Answer 3 questions in any subject today.', progress: 1, target: 3, reward: 50, type: 'daily', icon: '✍️' },
  { id: 'c2', title: 'Math Maestro', description: 'Get an answer accepted in the Math category.', progress: 0, target: 1, reward: 100, type: 'achievement', icon: '📐' },
  { id: 'c3', title: 'Weekly Warrior', description: 'Maintain a 7-day study streak.', progress: 3, target: 7, reward: 200, type: 'weekly', icon: '🔥' },
  { id: 'c4', title: 'Top Voted', description: 'Accumulate 10 upvotes on your answers this week.', progress: 4, target: 10, reward: 150, type: 'weekly', icon: '⭐' },
];

export const mockQuestions: Question[] = [
  {
    id: 'q1',
    title: 'How to understand Redux toolkit async thunks?',
    content: 'I am struggling with the state management flow when handling API calls. Can someone explain it like I am five?',
    authorId: 'u2',
    authorName: 'Sarah Smith',
    subject: 'Programming',
    difficulty: 'Intermediate',
    type: 'Concept Question',
    urgency: 'General discussion',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    upvotes: 24,
    views: 156,
    tags: ['react', 'redux', 'frontend'],
    answers: [
      {
        id: 'a1',
        authorId: 'u3',
        authorName: 'Dave Dev',
        content: 'Think of an async thunk as a delivery person. You send them to a store (API), and they bring back either the item (Success) or an excuse (Error).',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
        upvotes: 12,
        isAccepted: true
      }
    ]
  },
  {
    id: 'q2',
    title: 'Solving quadratic equations using completing the square',
    content: 'I need help with the steps for x^2 + 6x - 7 = 0. My exam is tomorrow morning!',
    authorId: 'u4',
    authorName: 'John Doe',
    subject: 'Math',
    difficulty: 'Beginner',
    type: 'Homework Help',
    urgency: 'Exam tomorrow',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    upvotes: 5,
    views: 42,
    tags: ['algebra', 'equations'],
    answers: []
  },
  {
    id: 'q3',
    title: 'The impact of the Industrial Revolution on urban planning',
    content: 'Writing a paper on how Victorian cities transformed. Looking for primary sources or key themes.',
    authorId: 'u5',
    authorName: 'History Buff',
    subject: 'History',
    difficulty: 'Advanced',
    type: 'Study Tips',
    urgency: 'Needs answer soon',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    upvotes: 8,
    views: 89,
    tags: ['victorian', 'urbanism', 'industrial'],
    answers: []
  }
];
