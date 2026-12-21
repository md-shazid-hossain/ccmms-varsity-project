import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { Inter, DM_Sans } from "next/font/google";
import { cn } from "@/lib/utils";
import { StoreProvider } from "@/components/providers/store-provider";

const dmSansHeading = DM_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "CCMMS — Community Complaint & Maintenance Management",
  description: "Report, track, and resolve community maintenance complaints.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn("font-sans", inter.variable, dmSansHeading.variable)}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Suspense
          fallback={
            <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-4 text-center">
              <h1 className="text-2xl font-bold tracking-tight">CCMMS</h1>
              <p className="text-sm text-muted-foreground">
                Community Complaint &amp; Maintenance Management
              </p>
              <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
                <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                Loading workspace...
              </div>
            </main>
          }
        >
          <StoreProvider>
            <AuthProvider>
              {children}
              <Toaster richColors position="top-right" />
            </AuthProvider>
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}
