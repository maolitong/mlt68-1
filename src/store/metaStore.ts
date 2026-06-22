import { create } from 'zustand';
import type { MetaProgress } from '@/game/types';
import { loadMetaProgress, saveMetaProgress } from '@/utils/storage';
import { SKINS, BUFFS, getSkin } from '@/game/config';

interface MetaState extends MetaProgress {
  init: () => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  unlockSkin: (skinId: string) => boolean;
  equipSkin: (skinId: string) => void;
  unlockBuff: (buffId: string) => boolean;
  toggleBuff: (buffId: string) => void;
  updateHighScore: (score: number, isDaily?: boolean) => void;
  addStats: (floors: number) => void;
}

export const useMetaStore = create<MetaState>((set, get) => ({
  coins: 0,
  unlockedSkins: ['default'],
  equippedSkin: 'default',
  unlockedBuffs: [],
  selectedBuffs: [],
  highScore: 0,
  dailyBestScore: 0,
  totalFloors: 0,
  playCount: 0,

  init: () => {
    const saved = loadMetaProgress();
    set(saved);
  },

  addCoins: (amount) => {
    set((s) => {
      const newCoins = s.coins + amount;
      const updated = { ...s, coins: newCoins };
      saveMetaProgress(updated);
      return updated;
    });
  },

  spendCoins: (amount) => {
    const { coins } = get();
    if (coins < amount) return false;
    set((s) => {
      const updated = { ...s, coins: s.coins - amount };
      saveMetaProgress(updated);
      return updated;
    });
    return true;
  },

  unlockSkin: (skinId) => {
    const skin = getSkin(skinId);
    if (!skin) return false;
    const { coins, unlockedSkins } = get();
    if (unlockedSkins.includes(skinId)) return false;
    if (coins < skin.price) return false;

    set((s) => {
      const updated = {
        ...s,
        coins: s.coins - skin.price,
        unlockedSkins: [...s.unlockedSkins, skinId],
      };
      saveMetaProgress(updated);
      return updated;
    });
    return true;
  },

  equipSkin: (skinId) => {
    const { unlockedSkins } = get();
    if (!unlockedSkins.includes(skinId)) return;
    set((s) => {
      const updated = { ...s, equippedSkin: skinId };
      saveMetaProgress(updated);
      return updated;
    });
  },

  unlockBuff: (buffId) => {
    const buff = BUFFS.find((b) => b.id === buffId);
    if (!buff) return false;
    const { coins, unlockedBuffs } = get();
    if (unlockedBuffs.includes(buffId)) return false;
    if (coins < buff.price) return false;

    set((s) => {
      const updated = {
        ...s,
        coins: s.coins - buff.price,
        unlockedBuffs: [...s.unlockedBuffs, buffId],
      };
      saveMetaProgress(updated);
      return updated;
    });
    return true;
  },

  toggleBuff: (buffId) => {
    const { unlockedBuffs, selectedBuffs } = get();
    if (!unlockedBuffs.includes(buffId)) return;

    set((s) => {
      const newSelected = s.selectedBuffs.includes(buffId)
        ? s.selectedBuffs.filter((b) => b !== buffId)
        : s.selectedBuffs.length < 2
        ? [...s.selectedBuffs, buffId]
        : s.selectedBuffs;
      const updated = { ...s, selectedBuffs: newSelected };
      saveMetaProgress(updated);
      return updated;
    });
  },

  updateHighScore: (score, isDaily = false) => {
    set((s) => {
      const updated = {
        ...s,
        highScore: Math.max(s.highScore, score),
        dailyBestScore: isDaily ? Math.max(s.dailyBestScore, score) : s.dailyBestScore,
      };
      saveMetaProgress(updated);
      return updated;
    });
  },

  addStats: (floors) => {
    set((s) => {
      const updated = {
        ...s,
        totalFloors: s.totalFloors + floors,
        playCount: s.playCount + 1,
      };
      saveMetaProgress(updated);
      return updated;
    });
  },
}));
