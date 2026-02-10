import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "REI Subagent – AFH Pipeline",
  description: "Master agent + sub-agents for AFH real estate: search, remodel, WABO, market, lease.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
