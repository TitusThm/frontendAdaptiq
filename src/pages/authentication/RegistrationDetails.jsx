import RegistrationForm from "@/components/RegistrationForm";
import { registerUser } from "@/api/auth/auth";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Navigate, useNavigate } from "react-router-dom";

export default function RegistrationDetails() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // check if user is already logged in
  if (user) {
    console.log("User is already logged in:", user);
    return <Navigate to="/dashboard" />;
  }

  // handle registration with password
  const handleRegisterWithPassword = async (e) => {
    e.preventDefault();

    const email = e.target.email.value;
    const password = e.target.password.value;
    const firstName = e.target.firstName.value;
    const lastName = e.target.lastName.value;

    try {
      const { token } = await registerUser({
        email,
        password,
        firstName,
        lastName,
      });
      console.log("SIGNUP AND REDIRECT TO DETAILS");
      login(token); // Let AuthContext handle redirect logic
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
      <RegistrationForm
        handleRegisterWithPassword={handleRegisterWithPassword}
      />
    </div>
  );
}
