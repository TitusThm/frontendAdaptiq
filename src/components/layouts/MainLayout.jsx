import MainHeader from "../navigation/MainHeader";
import Footer from "../navigation/Footer";
import { Toaster } from "../ui/sonner";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen h-screen flex flex-col">
      <Toaster />
      <MainHeader />
      <main className="flex-1 w-full h-full">{children}</main>
      <Footer />
    </div>
  );
}
