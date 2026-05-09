import Signup from './Signup';
import { apiUrl } from '../lib/api';

const DoctorSignup = () => {
  return <Signup signupEndpoint={apiUrl("/doctor/signup")} loginPath="/doctor/login" />;
};

export default DoctorSignup;


