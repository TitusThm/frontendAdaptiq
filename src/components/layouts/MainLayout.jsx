import MainHeader from "../navigation/MainHeader";
import Footer from "../navigation/Footer";
import { Toaster } from "../ui/sonner";

export default function MainLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Toaster />
      <MainHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
