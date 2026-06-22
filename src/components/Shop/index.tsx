import { ArrowLeft, Coins, Check, Lock } from 'lucide-react';
import { useMetaStore } from '@/store/metaStore';
import { SKINS, BUFFS } from '@/game/config';

interface ShopProps {
  onBack: () => void;
}

export default function Shop({ onBack }: ShopProps) {
  const {
    coins,
    unlockedSkins,
    equippedSkin,
    unlockSkin,
    equipSkin,
    unlockedBuffs,
    selectedBuffs,
    unlockBuff,
    toggleBuff,
  } = useMetaStore();

  return (
    <div className="min-h-screen w-full flex flex-col p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="glass rounded-xl p-3 hover:bg-space-800 transition-colors border border-gray-700 hover:border-neon-cyan group"
          >
            <ArrowLeft className="w-6 h-6 text-gray-300 group-hover:text-neon-cyan transition-colors" />
          </button>
          <h1 className="font-pixel text-2xl md:text-3xl text-white">
            商店
          </h1>
        </div>
        <div className="glass rounded-xl px-5 py-3 flex items-center gap-2">
          <Coins className="w-6 h-6 text-neon-yellow" />
          <span className="font-pixel text-xl text-neon-yellow" style={{ color: '#ffd93d' }}>{coins}</span>
        </div>
      </div>

      <div className="flex-1 max-w-5xl w-full mx-auto">
        <h2 className="font-pixel text-xl text-neon-cyan mb-4" style={{ color: '#00f5ff' }}>
          皮肤
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
          {SKINS.map((skin) => {
            const isUnlocked = unlockedSkins.includes(skin.id);
            const isEquipped = equippedSkin === skin.id;
            const canAfford = coins >= skin.price;

            return (
              <div
                key={skin.id}
                className={`glass rounded-2xl p-4 border-2 transition-all ${
                  isEquipped
                    ? 'border-neon-cyan shadow-[0_0_20px_rgba(0,245,255,0.3)]'
                    : isUnlocked
                    ? 'border-gray-600 hover:border-neon-cyan/50'
                    : 'border-gray-700'
                }`}
              >
                <div className="aspect-square rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20" style={{ background: `radial-gradient(circle, ${skin.glowColor}, transparent 70%)` }} />
                  <div
                    className="w-16 h-16 rounded-lg"
                    style={{
                      backgroundColor: skin.color,
                      boxShadow: `0 0 20px ${skin.glowColor}`,
                    }}
                  />
                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <Lock className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                </div>

                <h3 className="font-pixel text-sm text-white mb-1">{skin.name}</h3>
                <p className="text-xs text-gray-400 font-mono mb-3 h-8">{skin.description}</p>

                {isUnlocked ? (
                  <button
                    onClick={() => equipSkin(skin.id)}
                    disabled={isEquipped}
                    className={`w-full rounded-xl py-2.5 font-mono text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                      isEquipped
                        ? 'bg-neon-cyan/30 text-neon-cyan border border-neon-cyan'
                        : 'bg-gray-700 hover:bg-gray-600 text-white'
                    }`}
                  >
                    {isEquipped ? (
                      <>
                        <Check className="w-4 h-4" />
                        已装备
                      </>
                    ) : (
                      '装备'
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => unlockSkin(skin.id)}
                    disabled={!canAfford}
                    className={`w-full rounded-xl py-2.5 font-mono text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                      canAfford
                        ? 'bg-neon-yellow/20 text-neon-yellow border border-neon-yellow hover:bg-neon-yellow/30'
                        : 'bg-gray-800 text-gray-500 border border-gray-700 cursor-not-allowed'
                    }`}
                    style={{ color: canAfford ? '#ffd93d' : undefined }}
                  >
                    <Coins className="w-4 h-4" />
                    {skin.price}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <h2 className="font-pixel text-xl mb-4" style={{ color: '#ff2e93' }}>
          起始增益 <span className="text-sm text-gray-400 font-mono ml-2">（最多选择 2 个）</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BUFFS.map((buff) => {
            const isUnlocked = unlockedBuffs.includes(buff.id);
            const isSelected = selectedBuffs.includes(buff.id);
            const canAfford = coins >= buff.price;

            return (
              <div
                key={buff.id}
                className={`glass rounded-2xl p-5 border-2 transition-all ${
                  isSelected
                    ? 'border-neon-pink shadow-[0_0_20px_rgba(255,46,147,0.3)]'
                    : isUnlocked
                    ? 'border-gray-600 hover:border-neon-pink/50'
                    : 'border-gray-700'
                }`}
                style={isSelected ? { borderColor: '#ff2e93' } : undefined}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${
                      isUnlocked ? 'bg-neon-pink/20' : 'bg-gray-800'
                    }`}
                  >
                    {buff.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-pixel text-base text-white mb-1">{buff.name}</h3>
                    <p className="text-sm text-gray-400 font-mono mb-3">{buff.description}</p>

                    {isUnlocked ? (
                      <button
                        onClick={() => toggleBuff(buff.id)}
                        className={`rounded-xl px-5 py-2 font-mono text-sm font-bold transition-all flex items-center gap-2 ${
                          isSelected
                            ? 'bg-neon-pink/30 text-neon-pink border border-neon-pink'
                            : 'bg-gray-700 hover:bg-gray-600 text-white'
                        }`}
                        style={isSelected ? { color: '#ff2e93', borderColor: '#ff2e93' } : undefined}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-4 h-4" />
                            已选择
                          </>
                        ) : (
                          '选择'
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={() => unlockBuff(buff.id)}
                        disabled={!canAfford}
                        className={`rounded-xl px-5 py-2 font-mono text-sm font-bold transition-all flex items-center gap-2 ${
                          canAfford
                            ? 'bg-neon-yellow/20 text-neon-yellow border border-neon-yellow hover:bg-neon-yellow/30'
                            : 'bg-gray-800 text-gray-500 border border-gray-700 cursor-not-allowed'
                        }`}
                        style={{ color: canAfford ? '#ffd93d' : undefined }}
                      >
                        <Coins className="w-4 h-4" />
                        {buff.price}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
