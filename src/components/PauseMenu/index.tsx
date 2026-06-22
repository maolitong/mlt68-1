import { Play, Home, RotateCcw } from 'lucide-react';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export default function PauseMenu({ onResume, onRestart, onHome }: PauseMenuProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center">
      <div className="glass rounded-2xl p-8 max-w-sm w-full mx-4">
        <h2 className="font-pixel text-3xl text-center text-neon-cyan text-shadow-neon mb-8">
          已暂停
        </h2>

        <div className="flex flex-col gap-3">
          <button
            onClick={onResume}
            className="flex items-center justify-center gap-3 bg-neon-cyan/20 hover:bg-neon-cyan/30 border border-neon-cyan rounded-xl py-4 text-neon-cyan font-mono font-bold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(0,245,255,0.3)]"
          >
            <Play className="w-5 h-5" fill="currentColor" />
            继续游戏
          </button>
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-3 bg-neon-orange/20 hover:bg-neon-orange/30 border border-neon-orange rounded-xl py-4 text-neon-orange font-mono font-bold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(255,107,53,0.3)]"
          >
            <RotateCcw className="w-5 h-5" />
            重新开始
          </button>
          <button
            onClick={onHome}
            className="flex items-center justify-center gap-3 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 rounded-xl py-4 text-white font-mono font-bold transition-all hover:scale-105"
          >
            <Home className="w-5 h-5" />
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  );
}
