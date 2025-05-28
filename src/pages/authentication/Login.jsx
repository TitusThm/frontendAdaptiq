import { loginUser } from "@/api/auth/auth";
import AuthenticationForm from "@/components/AuthenticationForm";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function Login() {
  const { user, login } = useAuth();
  //const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get("token");

    if (token) {
      login(token); // Save token
    }
  }, []);

  if (user) {
    console.log("User is already logged in:", user);
    return <Navigate to="/questionnaire" />;
  }

  const handleLoginWithGoogle = async () => {
    const redirectUri = "http://localhost:3000/auth/login"; // The callback URI on your backend
    const scope = "email profile"; // Requesting email and profile access

    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?` +
      `response_type=code&` + // OAuth flow type: authorization code
      `client_id=${googleClientId}&` + // Your client ID
      `redirect_uri=${redirectUri}&` + // Your redirect URL
      `scope=${scope}&` + // Scopes for accessing user data
      `access_type=offline`; // To get a refresh token (optional, based on your needs)

    // Redirect user to Google OAuth page
    window.location.href = authUrl;
  };

  const handleLoginWithPassword = async (e) => {
    e.preventDefault();

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const { token } = await loginUser({ email, password });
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
        handleGoogle={handleLoginWithGoogle}
      />
    </div>
  );
}
