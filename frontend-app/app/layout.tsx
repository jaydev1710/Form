import type { Metadata } from 'next';
import './globals.css';
import Navbar from './MyComponents/Navbar/Navbar';

export const metadata: Metadata = {
  title: 'My App',
  description: 'Application management system',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100">
        <Navbar/>
        <main className="container mx-auto p-4">
          {children}
        </main>
      </body>
    </html>
  );
}