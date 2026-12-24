import { useCallback, useState } from 'react';
import { AppShell } from './AppShell';
import { Hero } from '../sections/Hero/Hero';
import { About } from '../sections/About/About';
import { Skills } from '../sections/Skills/Skills';
import { Experience } from '../sections/Experience/Experience';
import { Projects } from '../sections/Projects/Projects';
import { Achievements } from '../sections/Achievements/Achievements';
import { Certifications } from '../sections/Certifications/Certifications';
import { Faq } from '../sections/Faq/Faq';
import { Contact } from '../sections/Contact/Contact';

export function App() {
  const [prefillEmail, setPrefillEmail] = useState(null);

  const handleQuickEmailSubmit = useCallback((email) => {
    setPrefillEmail({ email, nonce: Date.now() });
  }, []);

  return (
    <AppShell onQuickEmailSubmit={handleQuickEmailSubmit}>
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Achievements />
      <Certifications />
      <Faq />
      <Contact prefillEmail={prefillEmail} />
    </AppShell>
  );
}

export default App;
