import { loginUser } from "@/api/auth/auth";
import AuthenticationFrom from "@/components/AuthenticationForm";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

export default function Registration() {
  const { user, login } = useAuth();

  if (user) {
    console.log("User is already logged in:", user);
    return <Navigate to="/questionnaire" />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      // Login User with email and password
      const { token } = await loginUser({ email, password });

      // Login user with token and redirect to dashboard
      login(token);
    } catch (error) {
      console.error("Registration failed:", error.message);
      // Show error to the user (e.g., toast or inline message)
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <AuthenticationFrom
        title="Welcome!"
        type="registration"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
