import { Play, Calendar, Trophy, Store, Coins, ChevronRight } from 'lucide-react';
import { useMetaStore } from '@/store/metaStore';

interface MainMenuProps {
  onPlay: () => void;
  onDaily: () => void;
  onLeaderboard: () => void;
  onShop: () => void;
}

export default function MainMenu({ onPlay, onDaily, onLeaderboard, onShop }: MainMenuProps) {
  const { highScore, coins, dailyBestScore } = useMetaStore();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.7 + 0.3,
              animation: `star-twinkle ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center mb-16">
        <h1
          className="font-pixel text-4xl md:text-6xl text-neon-cyan mb-4 animate-glow-text"
          style={{ color: '#00f5ff' }}
        >
          垂直塔爬
        </h1>
        <p className="font-pixel text-lg md:text-2xl text-neon-orange text-shadow-neon" style={{ color: '#ff6b35' }}>
          无限攀登
        </p>
        <div className="mt-6 flex items-center justify-center gap-8">
          <div className="glass rounded-xl px-6 py-3">
            <div className="text-xs text-gray-400 font-mono mb-1">最高纪录</div>
            <div className="font-pixel text-xl text-neon-yellow" style={{ color: '#ffd93d' }}>
              {highScore.toLocaleString()}
            </div>
          </div>
          <div className="glass rounded-xl px-6 py-3">
            <div className="text-xs text-gray-400 font-mono mb-1">每日最佳</div>
            <div className="font-pixel text-xl text-neon-cyan" style={{ color: '#00f5ff' }}>
              {dailyBestScore.toLocaleString()}
            </div>
          </div>
          <div className="glass rounded-xl px-6 py-3 flex items-center gap-2">
            <Coins className="w-6 h-6 text-neon-yellow" />
            <div className="font-pixel text-xl text-neon-yellow" style={{ color: '#ffd93d' }}>
              {coins}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex flex-col gap-4 w-full max-w-md">
        <button
          onClick={onPlay}
          className="group flex items-center justify-between glass rounded-2xl px-6 py-5 border-2 border-neon-cyan/50 hover:border-neon-cyan transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(0,245,255,0.3)]"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neon-cyan/20 flex items-center justify-center group-hover:bg-neon-cyan/30 transition-colors">
              <Play className="w-6 h-6 text-neon-cyan" fill="currentColor" />
            </div>
            <div className="text-left">
              <div className="font-pixel text-lg text-white mb-1">开始游戏</div>
              <div className="text-sm text-gray-400 font-mono">无尽挑战模式</div>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-gray-500 group-hover:text-neon-cyan transition-colors" />
        </button>

        <button
          onClick={onDaily}
          className="group flex items-center justify-between glass rounded-2xl px-6 py-5 border-2 border-neon-orange/50 hover:border-neon-orange transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,107,53,0.3)]"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neon-orange/20 flex items-center justify-center group-hover:bg-neon-orange/30 transition-colors">
              <Calendar className="w-6 h-6 text-neon-orange" />
            </div>
            <div className="text-left">
              <div className="font-pixel text-lg text-white mb-1">每日挑战</div>
              <div className="text-sm text-gray-400 font-mono">使用今日固定种子</div>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-gray-500 group-hover:text-neon-orange transition-colors" />
        </button>

        <button
          onClick={onLeaderboard}
          className="group flex items-center justify-between glass rounded-2xl px-6 py-5 border-2 border-neon-yellow/50 hover:border-neon-yellow transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,217,61,0.3)]"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neon-yellow/20 flex items-center justify-center group-hover:bg-neon-yellow/30 transition-colors">
              <Trophy className="w-6 h-6 text-neon-yellow" />
            </div>
            <div className="text-left">
              <div className="font-pixel text-lg text-white mb-1">排行榜</div>
              <div className="text-sm text-gray-400 font-mono">查看历史最高记录</div>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-gray-500 group-hover:text-neon-yellow transition-colors" />
        </button>

        <button
          onClick={onShop}
          className="group flex items-center justify-between glass rounded-2xl px-6 py-5 border-2 border-neon-pink/50 hover:border-neon-pink transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(255,46,147,0.3)]"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neon-pink/20 flex items-center justify-center group-hover:bg-neon-pink/30 transition-colors">
              <Store className="w-6 h-6" style={{ color: '#ff2e93' }} />
            </div>
            <div className="text-left">
              <div className="font-pixel text-lg text-white mb-1">商店</div>
              <div className="text-sm text-gray-400 font-mono">解锁皮肤与起始增益</div>
            </div>
          </div>
          <ChevronRight className="w-6 h-6 text-gray-500 group-hover:text-neon-pink transition-colors" style={{ color: '#ff2e93' }} />
        </button>
      </div>

      <div className="relative z-10 mt-12 text-center">
        <p className="text-xs text-gray-500 font-mono">
          使用键盘 WASD / 方向键控制 · 空格跳跃 · Shift 冲刺
        </p>
      </div>
    </div>
  );
}
