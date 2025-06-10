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
import stravaIcon from "@/assets/connect-with-strava.svg";
import { handleGoogle, handleStrava } from "@/api/auth/auth";
import { Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
// import adaptiq from "@/assets/adaptiq.svg";

export default function AuthenticationForm({ title, type, handlePassword }) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6 h-full justify-center">
      {/* Logo section */}
      {/*
      <div className="flex justify-center">
        <img src={adaptiq} alt="Adaptiq" className="w-20 h-20" />
      </div>
      */}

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
          <div className="grid gap-6">
            {/* OAuth login buttons */}
            <div className="flex flex-col gap-4">
              <Button
                variant="outline"
                className="w-full flex items-center justify-center gap-x-2 hover:bg-transparent hover:border-primary"
                onClick={handleGoogle}
              >
                <img src={googleIcon} alt="Google" className="w-4 h-4" />
                {type === "login"
                  ? "Connect with Google"
                  : "Connect with Google"}
              </Button>

              <Button
                variant="outline"
                className="w-full flex items-center justify-center hover:bg-transparent hover:border-primary"
                onClick={handleStrava}
              >
                <img src={stravaIcon} alt="Strava" className="h-8" />
              </Button>
            </div>

            {/* Divider */}
            <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
              <span className="relative z-10 bg-background px-2 text-muted-foreground">
                {type === "login"
                  ? "Or continue with"
                  : "Or continue with your email"}
              </span>
            </div>

            {/* Email/Password form */}
            {type === "login" && (
              <form onSubmit={handlePassword} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                    {type === "login" && (
                      <a
                        href="#"
                        className="ml-auto text-sm underline-offset-4 hover:underline"
                      >
                        Forgot your password?
                      </a>
                    )}
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                  />
                </div>

                <Button type="submit" className="w-full">
                  Login
                </Button>
              </form>
            )}
            {type === "registration" && (
              <Button
                variant="outline"
                className="w-full flex items-center justify-center gap-x-2"
                onClick={() => navigate("/signup/details")}
              >
                <Mail className="w-4 h-4" />
                Sign up with Email
              </Button>
            )}
            {/* Toggle login/registration */}
            <div className="text-center text-sm">
              {type === "login"
                ? "Don't have an account? "
                : "Already have an account? "}
              <a
                href={type === "login" ? "/signup" : "/login"}
                className="underline underline-offset-4"
              >
                {type === "login" ? "Sign up" : "Login"}
              </a>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Terms and Privacy */}
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </div>
    </div>
  );
}
