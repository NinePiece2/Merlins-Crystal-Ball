import type { Metadata } from "next";
import { cookies } from "next/headers";
import Script from "next/script";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import UmamiAnalytics from "@/components/umami-analytics";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Merlins Crystal Ball",
  description: "Merlins Crystal Ball - Table Top RPG Campaign Manager",
  keywords: ["Merlins Crystal Ball"],
  authors: [{ name: "Merlins Crystal Ball", url: "https://merlinscrystalball.romitsagu.com" }],
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const savedTheme = (await cookies()).get("merlins-crystal-ball-theme")?.value;
  const initialTheme = savedTheme === "light" || savedTheme === "system" ? savedTheme : "dark";
  const initialThemeClass = initialTheme === "light" ? "light" : "dark";

  return (
    <html lang="en" className={`${inter.variable} ${initialThemeClass}`} suppressHydrationWarning>
      <head>
        <UmamiAnalytics />
        <Script id="theme-initializer" strategy="beforeInteractive">
          {`
              (function() {
                function getTheme() {
                  const cookies = document.cookie.split('; ');
                  const themeCookie = cookies.find(row => row.startsWith('merlins-crystal-ball-theme='));
                  const savedTheme = themeCookie?.split('=')[1];
                  
                  if (savedTheme === 'dark') {
                    return 'dark';
                  }
                  
                  if (savedTheme === 'light') {
                    return 'light';
                  }
                  
                  if (savedTheme === 'system') {
                    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  
                  return 'dark';
                }
                
                const theme = getTheme();
                document.documentElement.classList.toggle('dark', theme === 'dark');
                document.documentElement.classList.toggle('light', theme === 'light');
              })();
          `}
        </Script>
      </head>
      <body className={`antialiased`}>
        <ThemeProvider defaultTheme={initialTheme}>
          {children}
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
