import { Barlow_Condensed, Inter } from "next/font/google";
import Providers from "@/components/Providers";
import { siteUrl } from "@/lib/utils";
import "./globals.css";

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Motorcycle Parts & Accessories",
};
export const viewport = { themeColor: "#08080a" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
