import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Staffbook | Employee directory',
  description: 'A Next.js employee directory powered by an Express API.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
