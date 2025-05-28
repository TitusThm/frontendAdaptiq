import { registerUser } from "@/api/auth/auth";
import AuthenticationFrom from "@/components/AuthenticationForm";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Registration() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  if (user) {
    console.log("User is already logged in:", user);
    return <Navigate to="/questionnaire" />;
  }

  const handleRegisterWithPassword = async (e) => {
    e.preventDefault();

    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const { token } = await registerUser({ email, password });
      login(token);
    } catch (err) {
      if (err.code === "USER_ALREADY_EXISTS") {
        toast.error("A user with this email already exists.", {
          action: {
            label: "Login",
            onClick: () => navigate("/login"),
          },
        });
      } else {
        toast.error("Something went wrong during registration.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      <AuthenticationFrom
        title="Welcome!"
        type="registration"
        handlePassword={handleRegisterWithPassword}
      />
    </div>
  );
}
