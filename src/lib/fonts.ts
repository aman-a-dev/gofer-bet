import { Sora, Manrope } from "next/font/google";

export const sora = Sora({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});
