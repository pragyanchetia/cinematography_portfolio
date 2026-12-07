import '@/styles/globals.css';
import { Analytics } from '@vercel/analytics/react';
import PageVideoBackdrop from '@/components/PageVideoBackdrop';

export const metadata = {
  title: 'Chawdang Chinmoy — Filmmaker & Visual Storyteller',
  description:
    'Portfolio and showreel of Chawdang Chinmoy — Filmmaker, Director, and Visual Storyteller.',
};

const RootLayout = ({ children }) => {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#0b0b0f] text-[#f2f2f3] font-sans antialiased selection:bg-white/20 selection:text-white overflow-x-hidden">
        <PageVideoBackdrop />
        <div className="relative z-10">{children}</div>
        <Analytics />
      </body>
    </html>
  );
};

export default RootLayout;
