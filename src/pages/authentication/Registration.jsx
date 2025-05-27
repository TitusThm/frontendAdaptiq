import AuthenticationFrom from "@/components/AuthenticationForm";

export default function Registration() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <AuthenticationFrom title="Welcome!" type="registration" />
    </div>
  );
}
