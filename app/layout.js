import './globals.css';

export const metadata = {
  title: 'Wonderhow — Technical Consulting',
  description: 'Wonderhow is a technical consultancy for software engineering, cloud infrastructure, and technology strategy.',
};

export const viewport = {
  themeColor: '#f9faff',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
