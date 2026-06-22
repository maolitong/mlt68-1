import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from '@/pages/Home';
import Play from '@/pages/Play';
import Daily from '@/pages/Daily';
import Leaderboard from '@/pages/Leaderboard';
import Shop from '@/pages/Shop';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/play" element={<Play />} />
        <Route path="/daily" element={<Daily />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/shop" element={<Shop />} />
      </Routes>
    </Router>
  );
}
