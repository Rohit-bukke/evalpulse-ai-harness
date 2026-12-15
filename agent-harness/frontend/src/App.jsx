import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import { api } from './services/api';

export default function App() {
  const [health, setHealth] = useState(null);

  const refreshHealth = async () => {
    try {
      const data = await api.getHealth();
      setHealth(data);
    } catch {
      setHealth({ status: 'degraded', evaluatorMode: 'deterministic-harness' });
    }
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  return (
    <>
      <Navbar health={health} />
      <Dashboard health={health} onRefreshHealth={refreshHealth} />
    </>
  );
}
