import MainHeader from '../navigation/MainHeader';
import Footer from '../navigation/Footer';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <MainHeader />
      <main className="flex-1 w-full max-w-7xl mx-auto px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
} 