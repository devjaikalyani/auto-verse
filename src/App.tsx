import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Shell from './components/layout/Shell';

const Landing     = lazy(() => import('./pages/Landing'));
const CarDetail   = lazy(() => import('./pages/CarDetail'));
const Compare     = lazy(() => import('./pages/Compare'));
const Collection  = lazy(() => import('./pages/Collection'));
const Registry    = lazy(() => import('./pages/Registry'));
const RegistryCar = lazy(() => import('./pages/RegistryCar'));

const RouteLoader = () => (
  <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-carbon-950">
    <div className="w-9 h-9 rounded-full border-2 border-volt/25 border-t-volt animate-spin" />
    <span className="tele-label">Shifting gears</span>
  </div>
);

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<RouteLoader />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Landing />} />
          <Route path="/car/:id" element={<CarDetail />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/registry" element={<Registry />} />
          <Route path="/registry/:makeSlug/:modelSlug" element={<RegistryCar />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <Shell>
        <AnimatedRoutes />
      </Shell>
    </Router>
  );
}

export default App;
