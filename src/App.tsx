import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { FoodMenuPage } from './pages/FoodMenuPage';
import { VenuesPage } from './pages/VenuesPage';
import { EventsPage } from './pages/EventsPage';
import { CorporatesPage } from './pages/CorporatesPage';
import { ContactPage } from './pages/ContactPage';

const ManagePage = lazy(() =>
  import('./pages/ManagePage').then((mod) => ({ default: mod.ManagePage }))
);

function AppShell() {
  const { pathname } = useLocation();
  const isManageRoute = pathname.startsWith('/manage');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      {!isManageRoute && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/menu" element={<FoodMenuPage />} />
          <Route path="/venues" element={<VenuesPage />} />
          <Route path="/moments" element={<EventsPage />} />
          <Route path="/corporates" element={<CorporatesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/manage"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center text-sm text-[#6B7280]">
                    Loading Site Manager...
                  </div>
                }
              >
                <ManagePage />
              </Suspense>
            }
          />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      {!isManageRoute && <Footer />}
    </div>
  );
}

export function App() {
  return (
    <SiteConfigProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </SiteConfigProvider>
  );
}

export default App;
