import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Shop from '@/components/Shop';
import { useMetaStore } from '@/store/metaStore';

export default function ShopPage() {
  const navigate = useNavigate();
  const init = useMetaStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return <Shop onBack={() => navigate('/')} />;
}
