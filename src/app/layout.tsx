import "./globals.css";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toast";
import { ThemeProvider } from "@/components/common/provider";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { PageLoader } from "@/components/common/page-loader";
import { sora, manrope } from "@/lib/fonts";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${APP_NAME} — Play & Win in Birr`,
  description: "Mini games, slots and live casino. Deposit with Telebirr, withdraw in ETB.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${manrope.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full bg-background font-sans text-foreground">
        <ThemeProvider>
          <PageLoader />
          {children}
          <AuthDialog />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
