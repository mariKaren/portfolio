import './App.css';
import { useCallback, useState } from 'react';
import { BrowserRouter, Route, Routes} from 'react-router-dom';
import LoadingScreen from './pages/LoadingScreen';
import ProjectDetailPage from './pages/ProjectDetailPage';
import PortfolioPage from './pages/PortfolioPage';
import NotFoundPage from './pages/NotFoundPage';
import MainLayout from './components/layout/MainLayout';

function App() {
  // La pantalla de carga solo se muestra al entrar por la home, no al abrir un proyecto directamente
  const [showLoading, setShowLoading] = useState(() => window.location.pathname === '/');
  const handleLoadingComplete = useCallback(() => setShowLoading(false), []);

  if (showLoading) {
    return <LoadingScreen onComplete={handleLoadingComplete} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App
