import { useState } from "react";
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
import { Eye, EyeOff } from "lucide-react";

// import adaptiq from "@/assets/adaptiq.svg";

// Required label component with red star
const RequiredLabel = ({ children }) => (
  <div className="flex items-center gap-1">
    {children}
    <span className="text-red-500">*</span>
  </div>
);

export default function RegistrationForm({ handleRegisterWithPassword }) {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const validatePassword = (password) => {
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    return "";
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setPasswordError(validatePassword(newPassword));
  };

  const handleSubmit = (e) => {
    const currentPasswordError = validatePassword(password);
    if (currentPasswordError) {
      e.preventDefault();
      setPasswordError(currentPasswordError);
      return;
    }
    handleRegisterWithPassword(e);
  };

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
          <CardTitle className="text-xl">Welcome!</CardTitle>
          <CardDescription>
            Sign up with your email to get started.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid gap-6">
            {/* First Name/Last Name form / gender / age*/}
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <RequiredLabel>
                  <Label htmlFor="email">Email</Label>
                </RequiredLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </div>

              <div className="grid gap-2">
                <RequiredLabel>
                  <Label htmlFor="password">Password</Label>
                </RequiredLabel>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={handlePasswordChange}
                    className={`pr-10 ${passwordError ? "border-red-500" : ""}`}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {passwordError && (
                  <p className="text-sm text-red-500">{passwordError}</p>
                )}
                <p className="text-xs text-gray-500">
                  Password must be at least 8 characters long.
                </p>
              </div>

              <div className="grid gap-2">
                <RequiredLabel>
                  <Label htmlFor="first-name">First Name</Label>
                </RequiredLabel>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  placeholder="John"
                  required
                />
              </div>

              <div className="grid gap-2">
                <RequiredLabel>
                  <Label htmlFor="last-name">Last Name</Label>
                </RequiredLabel>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  placeholder="Doe"
                  required
                />
              </div>

              <Button type="submit" className="w-full">
                Sign up
              </Button>

              {/* Toggle login/registration */}
              <div className="text-center text-sm">
                Already have an account?{" "}
                <a href="/login" className="underline underline-offset-4">
                  Login
                </a>
              </div>
            </form>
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
