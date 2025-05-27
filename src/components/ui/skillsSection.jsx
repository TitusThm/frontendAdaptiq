export default function SkillsSection() {
    return (
      <div className="px-6 py-12 bg-white text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-10">
          Improve your skills – fast, easy and safe
        </h2>
  
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Swimming */}
          <div className="rounded-xl overflow-hidden shadow-md">
            <img
              src="/images/swimming.jpg" // replace with your actual image path
              alt="Swimming"
              className="w-full h-64 object-cover"
            />
            <div className="p-4 text-left">
              <h3 className="text-lg font-semibold">Swimming</h3>
              <p className="text-gray-600">
                Build endurance, technique, and confidence—one stroke at a time.
              </p>
            </div>
          </div>
  
          {/* Card 2: Cycling */}
          <div className="rounded-xl overflow-hidden shadow-md">
            <img
              src="/images/cycling.jpg"
              alt="Cycling"
              className="w-full h-64 object-cover"
            />
            <div className="p-4 text-left">
              <h3 className="text-lg font-semibold">Cycling</h3>
              <p className="text-gray-600">
                Power your ride with structured plans for speed, strength, and stamina.
              </p>
            </div>
          </div>
  
          {/* Card 3: Running */}
          <div className="rounded-xl overflow-hidden shadow-md">
            <img
              src="/images/running.jpg"
              alt="Running"
              className="w-full h-64 object-cover"
            />
            <div className="p-4 text-left">
              <h3 className="text-lg font-semibold">Running</h3>
              <p className="text-gray-600">
                From your first mile to your fastest finish—run with purpose.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  