import AuthenticationFrom from "@/components/AuthenticationForm";

export default function Login() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <AuthenticationFrom title="Welcome back" type="login" />
    </div>
  );
}
