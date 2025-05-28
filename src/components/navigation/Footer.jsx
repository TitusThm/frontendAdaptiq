import { Button } from "../ui/button";

export default function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 ">
          {/* Company Info */}

          <Button
            variant={"link"}
            className="text-sm font-light text-white hover:text-purple-400 transition-colors"
            onClick={() => {
              /* Add navigation logic */
            }}
          >
            Corporate info
          </Button>
          <Button
            variant={"link"}
            className="text-sm font-light text-white hover:text-purple-400 transition-colors block"
            onClick={() => {
              /* Add navigation logic */
            }}
          >
            Legal & Privacy
          </Button>

          {/*  Contact */}

          <Button
            variant={"link"}
            className="text-sm font-light text-white hover:text-purple-400 transition-colors mb-4"
            onClick={() => {
              /* Add navigation logic */
            }}
          >
            Contact us
          </Button>
          {/*<p className="text-xl font-light">
      Is there something that we can improve?
    </p>*/}
        </div>

        {/* Copyright Bar */}
        <div className="border-t border-white/20">
          <div className="flex items-center justify-center gap-3 pt-4">
            <span className="text-md">©</span>
            <p className="text-sm font-light">
              The content of this website is copyright-protected and is the
              property of ADAPTIQ
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
