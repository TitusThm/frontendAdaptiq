import HomeHeader from "../navigation/HomeHeader";
import Footer from "../navigation/Footer";
import { Toaster } from "../ui/sonner";

export default function HomeLayout({ children }) {
  return (
    <div className="min-h-screen h-screen flex flex-col">
      <Toaster />
      <HomeHeader />
      <main className="flex-1 w-full h-full">{children}</main>
      <Footer />
    </div>
  );
}
