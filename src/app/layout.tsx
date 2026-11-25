import type { Metadata } from "next";
import en from "../../messages/en.json";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: en.home.title,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
