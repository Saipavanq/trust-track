import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TrustGuard GRC | Continuous Evidence-Driven Compliance Platform',
  description: 'From Compliance Documents to Continuous Trust. AI-Powered GRC, continuous control testing, risk matrix, evidence repository & remediation tracking.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-[#0B0F19] text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
