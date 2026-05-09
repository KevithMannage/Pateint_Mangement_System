import Signup from './Signup';
import { apiUrl } from '../lib/api';

const NurseSignup = () => {
  return (
    <Signup
      signupEndpoint={apiUrl("/nurse/signup")}
      headerVariant="nurse"
      loginPath="/nurse/login"
    />
  );
};

export default NurseSignup;


