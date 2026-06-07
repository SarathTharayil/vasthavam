import type { Metadata } from "next";
import { Playfair_Display, Noto_Serif, Manjari } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { LangProvider } from "@/contexts/lang-context";
import { getLang } from "@/lib/lang";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-manjari",
  display: "swap",
});

const notoSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-noto-serif",
  display: "swap",
});

const manjari = Manjari({
  subsets: ["malayalam", "latin"],
  weight: ["100", "400", "700"],
  variable: "--font-manjari",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Vasthavam",
    template: "%s — Vasthavam",
  },
  description:
    "കേരളത്തിലെ മലയാളം വാർത്താ ചാനലുകളും രാഷ്ട്രീയക്കാരും ഉന്നയിക്കുന്ന അവകാശവാദങ്ങൾ പരിശോധിക്കുന്ന ഒരു സ്വതന്ത്ര വേദി.",
  openGraph: {
    siteName: "Vasthavam",
    locale: "ml_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = getLang();

  return (
    <html
      lang={lang}
      className={`${playfair.variable} ${notoSerif.variable} ${manjari.variable}`}
    >
      <body className="min-h-screen bg-minimal-bg text-minimal-text font-manjari antialiased">
        <LangProvider lang={lang}>
          <Navbar />
          <main className="pt-16">{children}</main>
          <Footer />
        </LangProvider>
      </body>
    </html>
  );
}
