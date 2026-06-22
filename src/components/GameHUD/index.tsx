import { Heart, Zap, Trophy, Coins, Pause } from 'lucide-react';

interface GameHUDProps {
  floor: number;
  score: number;
  coins: number;
  stamina: number;
  maxStamina: number;
  dashCooldown: number;
  onPause: () => void;
}

export default function GameHUD({
  floor,
  score,
  coins,
  stamina,
  maxStamina,
  dashCooldown,
  onPause,
}: GameHUDProps) {
  const staminaPercent = (stamina / maxStamina) * 100;
  const dashReady = dashCooldown <= 0;

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      <div className="absolute top-4 left-1/2 -translate-x-1/2 glass rounded-xl px-6 py-3 pointer-events-auto">
        <div className="flex items-center gap-6 font-mono">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-neon-yellow" />
            <span className="text-neon-cyan text-lg font-bold">{floor}</span>
            <span className="text-gray-400 text-sm">层</span>
          </div>
          <div className="w-px h-6 bg-gray-600" />
          <div className="text-white text-lg font-bold">
            {score.toLocaleString()}
            <span className="text-gray-400 text-sm ml-1">分</span>
          </div>
          <div className="w-px h-6 bg-gray-600" />
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-neon-yellow" />
            <span className="text-neon-yellow text-lg font-bold">{coins}</span>
          </div>
        </div>
      </div>

      <div className="absolute top-4 left-4 w-56">
        <div className="glass rounded-xl p-3 pointer-events-auto">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-4 h-4 text-neon-orange" />
            <span className="text-xs text-gray-300 font-mono">体力</span>
          </div>
          <div className="h-3 bg-space-900 rounded-full overflow-hidden border border-gray-700">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${staminaPercent}%`,
                background: staminaPercent > 50
                  ? 'linear-gradient(90deg, #6bcb77, #4ade80)'
                  : staminaPercent > 25
                  ? 'linear-gradient(90deg, #ffd93d, #ff6b35)'
                  : 'linear-gradient(90deg, #ff6b35, #ff2e93)',
                boxShadow: staminaPercent > 25 ? '0 0 10px currentColor' : '0 0 15px #ff2e93',
              }}
            />
          </div>
          <div className="text-right text-xs text-gray-400 mt-1 font-mono">
            {Math.floor(stamina)} / {maxStamina}
          </div>
        </div>
      </div>

      <div className="absolute top-4 right-4 flex items-center gap-3">
        <div className="glass rounded-xl p-3 pointer-events-auto">
          <div className="flex items-center gap-2 mb-2">
            <Zap className={`w-4 h-4 ${dashReady ? 'text-neon-cyan' : 'text-gray-500'}`} />
            <span className="text-xs text-gray-300 font-mono">冲刺</span>
          </div>
          <div className="w-16 h-16 relative">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="none"
                stroke="#1a1744"
                strokeWidth="3"
              />
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="none"
                stroke={dashReady ? '#00f5ff' : '#666'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${(1 - dashCooldown) * 100}, 100`}
                style={{ filter: dashReady ? 'drop-shadow(0 0 5px #00f5ff)' : 'none', transition: 'stroke-dasharray 0.1s' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap className={`w-6 h-6 ${dashReady ? 'text-neon-cyan animate-pulse' : 'text-gray-600'}`} />
            </div>
          </div>
        </div>

        <button
          onClick={onPause}
          className="glass rounded-xl p-4 pointer-events-auto hover:bg-space-800 transition-colors border border-gray-700 hover:border-neon-cyan group"
        >
          <Pause className="w-6 h-6 text-gray-300 group-hover:text-neon-cyan transition-colors" />
        </button>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass rounded-xl px-5 py-2 pointer-events-auto">
        <div className="flex items-center gap-4 text-xs text-gray-400 font-mono">
          <span><kbd className="text-neon-cyan">A/D</kbd> 或 <kbd className="text-neon-cyan">←/→</kbd> 移动</span>
          <span className="text-gray-600">|</span>
          <span><kbd className="text-neon-cyan">W/↑/空格</kbd> 跳跃 (二段跳)</span>
          <span className="text-gray-600">|</span>
          <span><kbd className="text-neon-cyan">Shift/J</kbd> 冲刺</span>
          <span className="text-gray-600">|</span>
          <span><kbd className="text-neon-cyan">ESC</kbd> 暂停</span>
        </div>
      </div>
    </div>
  );
}
