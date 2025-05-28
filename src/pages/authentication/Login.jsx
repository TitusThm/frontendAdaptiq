import { loginUser } from "@/api/auth/auth";
import AuthenticationForm from "@/components/AuthenticationForm";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";

export default function Login() {
  const { user, login } = useAuth();
  //const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get("token");
    console.log("TOKEN", token);
    if (token) {
      login(token); // Save token
    }
  }, []);

  if (user) {
    console.log("User is already logged in:", user);
    return <Navigate to="/questionnaire" />;
  }

  const handleLoginWithPassword = async (e) => {
    e.preventDefault();

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const { token } = await loginUser({ email, password });
      console.log("TOKEN", token);
      login(token);
    } catch (error) {
      switch (error.code) {
        case "USER_NOT_FOUND":
          toast.error("No account found with that email.");
          break;
        case "INVALID_CREDENTIALS":
          toast.error("Incorrect password.");
          break;
        default:
          toast.error(error.message || "Unexpected error during login.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      <AuthenticationForm
        title="Welcome back"
        type="login"
        handlePassword={handleLoginWithPassword}
      />
    </div>
  );
}
