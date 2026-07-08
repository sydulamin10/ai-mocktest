import { Inter } from 'next/font/google';
import QueryProvider from '@/components/providers/QueryProvider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'AI Mock Interview — Practice with confidence',
  description:
    'Real-time AI mock interviews with voice, video, and personalized feedback. Ace your next interview.',
  keywords: ['mock interview', 'AI interview', 'interview practice', 'career'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${inter.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
