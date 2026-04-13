import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "../components/Login/LoginForm";
import BackgroundDecorations from "../components/Login/BackgroundDecorations";
import LoginHeader from "../components/Login/LoginHeader";

const Login = () => {
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const navigateToDashboard = () => {
  
    navigate("/dashboard", { replace: true });
  };

  const handleForgetPassword = () => {
    navigate("/forgetpassword");
  };

  const handleSignupNavigate = () => {
    navigate("/signup");
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 flex items-center justify-center relative overflow-hidden">
      <BackgroundDecorations />
      <div className={`flex flex-col items-center justify-center px-6 py-8 mx-auto w-full max-w-md relative z-10 transform transition-all duration-1000 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <LoginHeader />
        <LoginForm
          handleForgetPassword={handleForgetPassword as () => void}
          handleSignupNavigate={handleSignupNavigate as () => void}
          navigateToDashboard={navigateToDashboard as () => void}
        />
      </div>
    </section>
  );
};

export default Login;

