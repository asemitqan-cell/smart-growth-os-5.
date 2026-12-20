import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مربط آل يعقوب | AL YAQOUB ARABIAN HORSE STUD",
  description: "حيث تلتقي الأصالة بالجمال — مربط آل يعقوب للخيول العربية الأصيلة.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
