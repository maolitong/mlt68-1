import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Game, type GameCallbacks } from '@/game/engine/Game';
import GameHUD from '@/components/GameHUD';
import GameOver from '@/components/GameOver';
import PauseMenu from '@/components/PauseMenu';
import { useMetaStore } from '@/store/metaStore';
import { saveLeaderboardEntry } from '@/utils/storage';
import { generateId } from '@/utils/math';
import { generateDailySeed } from '@/utils/prng';

export default function Daily() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);

  const [score, setScore] = useState(0);
  const [floor, setFloor] = useState(0);
  const [coins, setCoins] = useState(0);
  const [stamina, setStamina] = useState(100);
  const [maxStamina, setMaxStamina] = useState(100);
  const [dashCooldown, setDashCooldown] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOverData, setGameOverData] = useState({ score: 0, floor: 0, coins: 0, isNewHighScore: false, isDaily: true });

  const {
    dailyBestScore,
    equippedSkin,
    selectedBuffs,
    addCoins,
    updateHighScore,
    addStats,
  } = useMetaStore();

  const initGame = useCallback(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const callbacks: GameCallbacks = {
      onScoreUpdate: (s, f, c) => {
        setScore(Math.floor(s));
        setFloor(f);
        setCoins(c);
      },
      onStaminaUpdate: (s, m) => {
        setStamina(s);
        setMaxStamina(m);
      },
      onDashCooldown: (c) => setDashCooldown(c),
      onGameOver: (finalScore, finalFloor, finalCoins, isDaily, seed) => {
        setIsGameOver(true);
        const isNew = finalScore > dailyBestScore;

        saveLeaderboardEntry({
          id: generateId(),
          score: finalScore,
          floor: finalFloor,
          coins: finalCoins,
          date: new Date().toISOString(),
          isDaily,
          seed,
        });

        addCoins(finalCoins);
        updateHighScore(finalScore, isDaily);
        addStats(finalFloor);

        setGameOverData({
          score: finalScore,
          floor: finalFloor,
          coins: finalCoins,
          isNewHighScore: isNew,
          isDaily,
        });
      },
      onPause: (p) => setIsPaused(p),
    };

    gameRef.current = new Game(canvas, callbacks, {
      isDaily: true,
      seed: generateDailySeed(),
      buffIds: selectedBuffs,
      skinId: equippedSkin,
    });
  }, [dailyBestScore, selectedBuffs, equippedSkin, addCoins, updateHighScore, addStats]);

  useEffect(() => {
    initGame();

    const handleResize = () => {
      if (canvasRef.current && gameRef.current) {
        gameRef.current.resize(window.innerWidth, window.innerHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (gameRef.current) {
        gameRef.current.destroy();
        gameRef.current = null;
      }
    };
  }, [initGame]);

  const handlePause = useCallback(() => {
    gameRef.current?.togglePause();
  }, []);

  const handleResume = useCallback(() => {
    gameRef.current?.togglePause();
  }, []);

  const handleRestart = useCallback(() => {
    if (gameRef.current) {
      gameRef.current.destroy();
      gameRef.current = null;
    }
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    setFloor(0);
    setCoins(0);
    setStamina(100);
    setDashCooldown(1);
    initGame();
  }, [initGame]);

  const handleHome = useCallback(() => {
    if (gameRef.current) {
      gameRef.current.destroy();
      gameRef.current = null;
    }
    navigate('/');
  }, [navigate]);

  return (
    <div className="fixed inset-0 w-full h-full bg-space-900">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
      />
      <GameHUD
        floor={floor}
        score={score}
        coins={coins}
        stamina={stamina}
        maxStamina={maxStamina}
        dashCooldown={dashCooldown}
        onPause={handlePause}
      />
      {isPaused && !isGameOver && (
        <PauseMenu
          onResume={handleResume}
          onRestart={handleRestart}
          onHome={handleHome}
        />
      )}
      {isGameOver && (
        <GameOver
          score={gameOverData.score}
          floor={gameOverData.floor}
          coins={gameOverData.coins}
          isNewHighScore={gameOverData.isNewHighScore}
          isDaily={gameOverData.isDaily}
          onRestart={handleRestart}
          onHome={handleHome}
        />
      )}
    </div>
  );
}
