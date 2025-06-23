import AuthenticationFrom from "@/components/AuthenticationForm";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

export default function Registration() {
  const { user } = useAuth();

  if (user) {
    console.log("User is already logged in:", user);
    return <Navigate to="/questionnaire" />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      <AuthenticationFrom
        title="Welcome!"
        type="registration"
        //handlePassword={handleRegisterWithPassword}
      />
    </div>
  );
}
