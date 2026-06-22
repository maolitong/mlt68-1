import type { MetaProgress, LeaderboardEntry } from '@/game/types';

const META_KEY = 'tower_climb_meta';
const LEADERBOARD_KEY = 'tower_climb_leaderboard';
const MAX_LEADERBOARD = 10;

export function loadMetaProgress(): MetaProgress {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load meta progress', e);
  }
  return {
    coins: 0,
    unlockedSkins: ['default'],
    equippedSkin: 'default',
    unlockedBuffs: [],
    selectedBuffs: [],
    highScore: 0,
    dailyBestScore: 0,
    totalFloors: 0,
    playCount: 0,
  };
}

export function saveMetaProgress(progress: MetaProgress): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save meta progress', e);
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load leaderboard', e);
  }
  return [];
}

export function saveLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const leaderboard = loadLeaderboard();
  leaderboard.push(entry);
  leaderboard.sort((a, b) => b.score - a.score);
  const trimmed = leaderboard.slice(0, MAX_LEADERBOARD);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(trimmed));
  } catch (e) {
    console.error('Failed to save leaderboard', e);
  }
  return trimmed;
}

export function clearLeaderboard(): void {
  localStorage.removeItem(LEADERBOARD_KEY);
}
