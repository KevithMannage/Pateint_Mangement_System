import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "../components/Login/LoginForm";
import BackgroundDecorations from "../components/Login/BackgroundDecorations";
import LoginHeader from "../components/Login/LoginHeader";

type LoginProps = {
  initialUserType?: 'doctor' | 'patient' | 'nurse';
};

const Login = ({ initialUserType = 'doctor' }: LoginProps) => {
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const navigateToDashboard = (role: 'doctor' | 'patient' | 'nurse') => {
    const target = role === 'nurse' ? '/nurse/dashboard' : '/dashboard';
    navigate(target, { replace: true });
  };

  const handleForgetPassword = () => {
    navigate("/forgetpassword");
  };

  const handleSignupNavigate = () => {
    const target = initialUserType === 'nurse'
      ? '/nurse/signup'
      : initialUserType === 'patient'
        ? '/patient/signup'
        : '/doctor/signup';
    navigate(target);
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 flex items-center justify-center relative overflow-hidden">
      <BackgroundDecorations />
      <div className={`flex flex-col items-center justify-center px-6 py-8 mx-auto w-full max-w-md relative z-10 transform transition-all duration-1000 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <LoginHeader />
        <LoginForm
          handleForgetPassword={handleForgetPassword as () => void}
          handleSignupNavigate={handleSignupNavigate as () => void}
          navigateToDashboard={navigateToDashboard}
          userType={initialUserType}
        />
      </div>
    </section>
  );
};

export default Login;

