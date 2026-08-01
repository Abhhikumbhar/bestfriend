import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';

// Code splitting: each page is loaded on demand via React.lazy, so the
// initial bundle only contains what's needed for the first paint.
const Home = lazy(() => import('./pages/Home/Home'));
const FoodDetails = lazy(() => import('./pages/FoodDetails/FoodDetails'));
const Cart = lazy(() => import('./pages/Cart/Cart'));
const Checkout = lazy(() => import('./pages/Checkout/Checkout'));
const OrderHistory = lazy(() => import('./pages/OrderHistory/OrderHistory'));
const NotFound = lazy(() => import('./pages/NotFound/NotFound'));

/**
 * App
 * ---------------------------------------------------------------------------
 * Root component. Composition order matters here:
 *   ThemeProvider  — sets the light/dark data-theme attribute early
 *     ToastProvider  — must wrap CartProvider, since CartContext calls
 *                      useToastContext() to show "added to cart" toasts
 *       CartProvider — global cart state, persisted to localStorage
 *         BrowserRouter — client-side routing
 *
 * Navbar/Footer are rendered outside <Routes> so they persist across
 * page transitions (shared layout), while page content is swapped via
 * <Suspense> + lazy-loaded route components.
 * ---------------------------------------------------------------------------
 */
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <CartProvider>
          <BrowserRouter>
            <a href="#main-content" className="skip-link">Skip to main content</a>
            <Navbar />
            <main id="main-content">
              <Suspense fallback={<LoadingSpinner variant="fullpage" label="Loading page…" />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/food/:id" element={<FoodDetails />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/orders" element={<OrderHistory />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <ScrollToTop />
          </BrowserRouter>
        </CartProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
