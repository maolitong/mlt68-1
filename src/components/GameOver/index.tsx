import { Trophy, Coins, ArrowUp, RotateCcw, Home, Star } from 'lucide-react';

interface GameOverProps {
  score: number;
  floor: number;
  coins: number;
  isNewHighScore: boolean;
  isDaily: boolean;
  onRestart: () => void;
  onHome: () => void;
}

export default function GameOver({
  score,
  floor,
  coins,
  isNewHighScore,
  isDaily,
  onRestart,
  onHome,
}: GameOverProps) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="glass rounded-2xl p-8 max-w-md w-full mx-4 animate-float" style={{ animationDuration: '2s' }}>
        <div className="text-center mb-6">
          <h2 className="font-pixel text-2xl text-neon-pink text-shadow-neon mb-2" style={{ color: '#ff2e93' }}>
            GAME OVER
          </h2>
          {isDaily && (
            <div className="inline-block px-3 py-1 bg-neon-cyan/20 rounded-full text-neon-cyan text-xs font-mono mb-4">
              每日挑战
            </div>
          )}
          {isNewHighScore && (
            <div className="flex items-center justify-center gap-2 mb-2">
              <Star className="w-6 h-6 text-neon-yellow animate-pulse" fill="currentColor" />
              <span className="font-pixel text-neon-yellow text-lg animate-glow-text" style={{ color: '#ffd93d' }}>
                新纪录！
              </span>
              <Star className="w-6 h-6 text-neon-yellow animate-pulse" fill="currentColor" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="text-center glass rounded-xl p-4">
            <Trophy className="w-8 h-8 text-neon-yellow mx-auto mb-2" />
            <div className="font-pixel text-2xl text-white mb-1">{score.toLocaleString()}</div>
            <div className="text-xs text-gray-400 font-mono">得分</div>
          </div>
          <div className="text-center glass rounded-xl p-4">
            <ArrowUp className="w-8 h-8 text-neon-cyan mx-auto mb-2" />
            <div className="font-pixel text-2xl text-white mb-1">{floor}</div>
            <div className="text-xs text-gray-400 font-mono">层数</div>
          </div>
          <div className="text-center glass rounded-xl p-4">
            <Coins className="w-8 h-8 text-neon-yellow mx-auto mb-2" />
            <div className="font-pixel text-2xl text-neon-yellow mb-1">{coins}</div>
            <div className="text-xs text-gray-400 font-mono">金币</div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="flex-1 flex items-center justify-center gap-2 bg-neon-cyan/20 hover:bg-neon-cyan/30 border border-neon-cyan rounded-xl py-4 text-neon-cyan font-mono font-bold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(0,245,255,0.3)]"
          >
            <RotateCcw className="w-5 h-5" />
            再来一局
          </button>
          <button
            onClick={onHome}
            className="flex-1 flex items-center justify-center gap-2 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 rounded-xl py-4 text-white font-mono font-bold transition-all hover:scale-105"
          >
            <Home className="w-5 h-5" />
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  );
}
