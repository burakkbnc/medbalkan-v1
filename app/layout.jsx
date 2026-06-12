import "./globals.css";

export const metadata = {
  title: "MedBalkan",
  description: "Healthcare search network for the Balkans",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}