import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BookWowParty - Uber for Party Services",
  description: "Book chefs, decorators, bartenders, entertainers, and full party setups at home or venue instantly.",
  keywords: ["party services", "event planning", "catering", "chef booking", "party decoration", "bartender hire"],
  authors: [{ name: "BookWowParty Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "BookWowParty - Uber for Party Services",
    description: "Book chefs, decorators, bartenders, entertainers, and full party setups at home or venue instantly.",
    url: "https://bookwowparty.com",
    siteName: "BookWowParty",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BookWowParty - Uber for Party Services",
    description: "Book chefs, decorators, bartenders, entertainers, and full party setups at home or venue instantly.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
