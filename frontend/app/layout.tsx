import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'QueueLess — Universal Queue Intelligence Platform',
  description: "Don't just wait. Know when to wait. Predict waiting times, reserve your place, join queues remotely, and simulate operational scenarios.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased selection:bg-sky-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
