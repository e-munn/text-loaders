import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Inkling — text loaders",
  description:
    "Twelve small loading states, inside the text itself. Copyable React and CSS.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
