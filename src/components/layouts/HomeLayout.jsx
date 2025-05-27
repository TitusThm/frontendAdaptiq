import HomeHeader from '../navigation/HomeHeader';
import Footer from '../navigation/Footer';

export default function HomeLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <HomeHeader />
      <main className="flex-1 w-full max-w-7xl mx-auto px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
} 