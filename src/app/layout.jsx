import { Suspense } from "react";
import { Fraunces, Work_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import RegisterSW from "@/components/RegisterSW";
import Footer from "@/components/Footer";
import ClientOverlays from "@/components/ClientOverlays";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
  display: "swap",
});

export const metadata = {
  title: "Yourdreamland | Verified Properties Across India",
  description: "Buy, rent or list verified plots, homes, shops and offices across India.",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icon-192.png",
  },
};

export const viewport = {
  themeColor: "#c41920",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`h-full font-body ${fraunces.variable} ${workSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink antialiased pb-16 md:pb-0">
        <RegisterSW />
        <AuthProvider>
          <SmoothScroll>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            {children}
            <Footer />
            <ClientOverlays />
          </SmoothScroll>
        </AuthProvider>
      </body>
    </html>
  );
}
