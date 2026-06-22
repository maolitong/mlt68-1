import { ArrowLeft, Trophy, Medal, Coins, ArrowUp, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';
import { loadLeaderboard } from '@/utils/storage';
import type { LeaderboardEntry } from '@/game/types';

interface LeaderboardProps {
  onBack: () => void;
}

export default function Leaderboard({ onBack }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    setEntries(loadLeaderboard());
  }, []);

  const getRankStyle = (rank: number) => {
    if (rank === 1) return { bg: 'bg-gradient-to-br from-yellow-500 to-yellow-700', text: 'text-yellow-200', icon: '🥇' };
    if (rank === 2) return { bg: 'bg-gradient-to-br from-gray-300 to-gray-500', text: 'text-gray-200', icon: '🥈' };
    if (rank === 3) return { bg: 'bg-gradient-to-br from-orange-600 to-orange-800', text: 'text-orange-200', icon: '🥉' };
    return { bg: 'bg-space-700', text: 'text-gray-400', icon: `${rank}` };
  };

  return (
    <div className="min-h-screen w-full flex flex-col p-8">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={onBack}
          className="glass rounded-xl p-3 hover:bg-space-800 transition-colors border border-gray-700 hover:border-neon-cyan group"
        >
          <ArrowLeft className="w-6 h-6 text-gray-300 group-hover:text-neon-cyan transition-colors" />
        </button>
        <div className="flex items-center gap-3">
          <Trophy className="w-8 h-8 text-neon-yellow" />
          <h1 className="font-pixel text-2xl md:text-3xl text-white">
            排行榜
          </h1>
        </div>
      </div>

      <div className="flex-1 max-w-2xl w-full mx-auto">
        {entries.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-mono text-lg mb-2">暂无记录</p>
            <p className="text-gray-500 font-mono text-sm">快去创造你的第一个记录吧！</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {entries.map((entry, index) => {
              const rank = index + 1;
              const style = getRankStyle(rank);
              return (
                <div
                  key={entry.id}
                  className={`glass rounded-2xl p-4 flex items-center gap-4 transition-all hover:scale-[1.02] ${
                    rank <= 3 ? 'border-2 border-neon-yellow/30' : 'border border-gray-700'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-pixel text-lg ${style.bg} ${style.text}`}
                  >
                    {style.icon}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-pixel text-xl text-white">{entry.score.toLocaleString()}</span>
                      <span className="text-gray-400 font-mono text-sm">分</span>
                      {entry.isDaily && (
                        <span className="px-2 py-0.5 bg-neon-orange/20 rounded-full text-neon-orange text-xs font-mono">
                          每日
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm font-mono">
                      <span className="flex items-center gap-1 text-gray-400">
                        <ArrowUp className="w-4 h-4 text-neon-cyan" />
                        <span className="text-neon-cyan">{entry.floor}</span>
                        <span>层</span>
                      </span>
                      <span className="flex items-center gap-1 text-gray-400">
                        <Coins className="w-4 h-4 text-neon-yellow" />
                        <span className="text-neon-yellow">{entry.coins}</span>
                      </span>
                      <span className="flex items-center gap-1 text-gray-500">
                        <Calendar className="w-4 h-4" />
                        {new Date(entry.date).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                  </div>

                  {rank <= 3 && (
                    <Medal
                      className={`w-8 h-8 ${
                        rank === 1 ? 'text-yellow-400' : rank === 2 ? 'text-gray-300' : 'text-orange-400'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
