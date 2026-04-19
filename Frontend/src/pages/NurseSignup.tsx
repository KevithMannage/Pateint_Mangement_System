import Signup from './Signup';

const NurseSignup = () => {
  return (
    <Signup
      signupEndpoint="http://localhost:3000/nurse/signup"
      headerVariant="nurse"
      loginPath="/nurse/login"
    />
  );
};

export default NurseSignup;
