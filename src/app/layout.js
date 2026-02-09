import "./globals.css";
import SideNav from "@/components/common/side-nav";
import Header from "@/components/common/header";

export const metadata = {
  title: "OMKNEESENSE",
  description: "Prototype UI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-gray-50 text-gray-900 p-6 flex flex-col">
        <Header />
        <div className="mx-auto flex w-full gap-5 flex-1 min-h-0">
          <SideNav />
          <main className="flex-1 min-h-0 overflow-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
