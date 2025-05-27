import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import googleIcon from "@/assets/googleIcon.svg";
import stravaIcon from "@/assets/stravaIcon.svg";
import adaptiq from "@/assets/adaptiq.svg";

/**
 * AuthenticationForm Component
 * A reusable form component for both login and registration
 * @param {string} title - The title to display at the top of the form
 * @param {string} type - Either "login" or "registration" to determine form behavior
 */
export default function AuthenticationForm({ title, type, onSubmit }) {
  return (
    <div>
      {/* Logo section */}
      <div className="flex justify-center">
        <img src={adaptiq} alt="Adaptiq" className="w-20 h-20" />
      </div>

      {/* Main form container */}
      <div className="flex flex-col gap-6">
        {/* Card component containing the form */}
        <Card className="border-primary border-2">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">{title}</CardTitle>
            <CardDescription>
              {type === "login"
                ? "Login with your Strava or Google Account"
                : "Sign up with your Strava or Google Account"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={onSubmit}>
              <div className="grid gap-6">
                {/* OAuth login buttons */}
                <div className="flex flex-col gap-4">
                  <Button variant="outline" className="w-full">
                    <img src={googleIcon} alt="Google" className="w-4 h-4" />
                    {type === "login"
                      ? "Login with Google"
                      : "Sign up with Google"}
                  </Button>
                  <Button variant="outline" className="w-full">
                    <img src={stravaIcon} alt="Strava" className="w-4 h-4" />
                    {type === "login"
                      ? "Login with Strava"
                      : "Sign up with Strava"}
                  </Button>
                </div>

                {/* Divider with "Or continue with" text */}
                <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                  <span className="relative z-10 bg-background px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>

                {/* Email and password form fields */}
                <div className="grid gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-center">
                      <Label htmlFor="password">Password</Label>
                      {/* Show "Forgot password" link only on login form */}
                      {type === "login" ? (
                        <a
                          href="#"
                          className="ml-auto text-sm underline-offset-4 hover:underline"
                        >
                          Forgot your password?
                        </a>
                      ) : null}
                    </div>
                    <Input
                      id="password"
                      type="password"
                      required
                      //minLength={8}
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    {type === "login" ? "Login" : "Sign up"}
                  </Button>
                </div>

                {/* Toggle between login and registration */}
                <div className="text-center text-sm">
                  {type === "login"
                    ? "Don't have an account? "
                    : "Already have an account? "}
                  <a
                    href={type === "login" ? "/registration" : "/login"}
                    className="underline underline-offset-4"
                  >
                    {type === "login" ? "Sign up" : "Login"}
                  </a>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Terms and Privacy Policy footer */}
        <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary">
          By clicking continue, you agree to our{" "}
          <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
        </div>
      </div>
    </div>
  );
}
