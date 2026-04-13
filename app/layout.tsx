import './globals.css';

export const metadata = {
  title: 'The Masterclass Vault',
  description: 'A community library of transformative masterclasses.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
