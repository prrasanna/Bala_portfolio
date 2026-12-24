import { Header } from '../components/layout/Header/Header';
import { Footer } from '../components/layout/Footer/Footer';

export function AppShell({ children, onQuickEmailSubmit }) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer onQuickEmailSubmit={onQuickEmailSubmit} />
    </>
  );
}
