import '@/styles/globals.css';
import { Analytics } from '@vercel/analytics/react';
import PageVideoBackdrop from '@/components/PageVideoBackdrop';
import MailModal from '@/components/MailModal';

export const metadata = {
  title: 'Chawdang Chinmoy — Filmmaker & Visual Storyteller',
  description:
    'Portfolio and showreel of Chawdang Chinmoy — Filmmaker, Director, and Visual Storyteller.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

const RootLayout = ({ children }) => {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#050507] text-[#f6f2ec] font-sans antialiased selection:bg-white/20 selection:text-white overflow-x-hidden">
        <PageVideoBackdrop />
        <div className="relative z-10">{children}</div>
        <MailModal />
        <Analytics />
      </body>
    </html>
  );
};

export default RootLayout;
