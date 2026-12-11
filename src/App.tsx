import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { AccessibilityToolbar } from './components/AccessibilityToolbar.tsx';
import { ChatWidget } from './components/ChatWidget.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { FloatingContact } from './components/FloatingContact.tsx';
import { Footer } from './components/Footer.tsx';
import { GlobalModals } from './components/GlobalModals.tsx';
import { Header } from './components/Header.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { ArticleDetail } from './pages/ArticleDetail.tsx';
import { Cart } from './pages/Cart.tsx';
import { CatalogPage } from './pages/CatalogPage.tsx';
import { CataloguePage } from './pages/CataloguePage.tsx';
import { Checkout } from './pages/Checkout.tsx';
import { DealerRegistration } from './pages/DealerRegistration.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { KnowledgeCenter } from './pages/KnowledgeCenter.tsx';
import { NeedSolutionPage } from './pages/NeedSolutionPage.tsx';
import { PriceTable } from './pages/PriceTable.tsx';
import { ProductCompare } from './pages/ProductCompare.tsx';
import { ProductDetail } from './pages/ProductDetail.tsx';
import { ServiceBooking } from './pages/ServiceBooking.tsx';
import {
  AboutPage,
  ContactPage,
  FavoritesPage,
  NotFoundPage,
  PolicyPage,
  SearchPage,
} from './pages/UtilityPages.tsx';
import { WarrantyLookup } from './pages/WarrantyLookup.tsx';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#172B3A]">
      <ScrollManager />
      {!isAdminRoute && <Header />}

      <div className={`flex-1 ${!isAdminRoute ? 'pb-14 md:pb-0' : ''}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/xe-lan-dien" element={<CatalogPage />} />
          <Route path="/xe-lan-dien/:slug" element={<ProductDetail />} />
          <Route path="/catalogue-xe-lan-dien-hakasi" element={<CataloguePage />} />
          <Route path="/giai-phap/:slug" element={<NeedSolutionPage />} />
          <Route path="/so-sanh-xe-lan-dien" element={<ProductCompare />} />
          <Route path="/bang-gia-xe-lan-dien" element={<PriceTable />} />
          <Route path="/gio-hang" element={<Cart />} />
          <Route path="/thanh-toan" element={<Checkout />} />
          <Route path="/tra-cuu-don-hang" element={<WarrantyLookup mode="order" />} />
          <Route path="/tra-cuu-bao-hanh" element={<WarrantyLookup mode="warranty" />} />
          <Route path="/bao-hanh-ky-thuat" element={<ServiceBooking />} />
          <Route path="/dang-ky-dai-ly" element={<DealerRegistration />} />
          <Route path="/kien-thuc" element={<KnowledgeCenter />} />
          <Route path="/kien-thuc/danh-muc/:categorySlug" element={<KnowledgeCenter />} />
          <Route path="/kien-thuc/:slug" element={<ArticleDetail />} />
          <Route path="/tim-kiem" element={<SearchPage />} />
          <Route path="/yeu-thich" element={<FavoritesPage />} />
          <Route path="/gioi-thieu" element={<AboutPage />} />
          <Route path="/lien-he" element={<ContactPage />} />
          <Route path="/chinh-sach/:slug" element={<PolicyPage />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>

      {!isAdminRoute && (
        <>
          <Footer />
          <FloatingContact />
          <ChatWidget />
          <AccessibilityToolbar />
        </>
      )}
      <GlobalModals />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
