import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Invoice Auditor',
  description: 'Upload an invoice PDF and extract key fields.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
