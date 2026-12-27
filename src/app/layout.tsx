import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/source-serif-4";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/config/site";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, siteName: site.name, type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
