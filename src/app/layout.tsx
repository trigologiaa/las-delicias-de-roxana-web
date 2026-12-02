import type { Metadata } from "next";
import { Geist } from "next/font/google";
import type { ReactNode } from "react";
import type { JSX } from "react/jsx-runtime";
import { cn } from "@/lib/utils";
import "./globals.css";

const geist: Readonly<{ variable: string }> = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Las Delicias de Roxana",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>): JSX.Element {
  return (
    <html className={cn("font-sans", geist.variable)} lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
