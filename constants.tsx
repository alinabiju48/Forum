
import React from 'react';
import { Subject, Badge } from './types';

export const SUBJECTS: Subject[] = ['Math', 'Science', 'History', 'Programming', 'Literature', 'General'];

export const BADGES: Badge[] = [
  { id: 'first-ans', name: 'Fastest Finger', icon: '⚡', description: 'First answer on a question', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'streak-7', name: 'Week Warrior', icon: '🔥', description: '7-day answer streak', color: 'bg-orange-100 text-orange-700' },
  { id: 'math-expert', name: 'Math Wizard', icon: '📐', description: 'Subject expertise in Mathematics', color: 'bg-blue-100 text-blue-700' },
  { id: 'top-helper', name: 'Top Helper', icon: '🏆', description: 'Highest points in a month', color: 'bg-purple-100 text-purple-700' },
];

export const UNLOCKS = {
  ADVANCED_SEARCH: 200,
  VOICE_NOTES: 500,
  EXPERT_BADGE: 1000,
};
