import { useEffect } from 'react';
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
import { ManagePage } from './pages/ManagePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <SiteConfigProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/menu" element={<FoodMenuPage />} />
              <Route path="/venues" element={<VenuesPage />} />
              <Route path="/moments" element={<EventsPage />} />
              <Route path="/corporates" element={<CorporatesPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/manage" element={<ManagePage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </SiteConfigProvider>
  );
}

export default App;
