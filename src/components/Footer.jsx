export default function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-12 py-16">
        <div className="grid grid-cols-2 gap-x-24 mb-16">
          {/* Left Column - Company Info */}
          <div className="space-y-12">
            <button 
              className="text-[28px] font-light hover:text-purple-400 transition-colors"
              onClick={() => {/* Add navigation logic */}}
            >
              Corporate info
            </button>
            <button 
              className="text-[28px] font-light hover:text-purple-400 transition-colors block"
              onClick={() => {/* Add navigation logic */}}
            >
              Legal & Privacy
            </button>
          </div>

          {/* Right Column - Contact */}
          <div>
            <button 
              className="text-[28px] font-light hover:text-purple-400 transition-colors mb-4"
              onClick={() => {/* Add navigation logic */}}
            >
              Contact us
            </button>
            <p className="text-xl font-light">Is there something that we can improve?</p>
          </div>
        </div>

        {/* Copyright Bar */}
        <div className="border-t border-white/20">
          <div className="flex items-center justify-center gap-3 pt-8">
            <span className="text-2xl">©</span>
            <p className="text-lg font-light">The content of this website is copyright-protected and is the property of ADAPTIQ</p>
          </div>
        </div>
      </div>
    </footer>
  );
} 