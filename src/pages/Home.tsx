import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainMenu from '@/components/MainMenu';
import { useMetaStore } from '@/store/metaStore';

export default function Home() {
  const navigate = useNavigate();
  const init = useMetaStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <MainMenu
      onPlay={() => navigate('/play')}
      onDaily={() => navigate('/daily')}
      onLeaderboard={() => navigate('/leaderboard')}
      onShop={() => navigate('/shop')}
    />
  );
}
