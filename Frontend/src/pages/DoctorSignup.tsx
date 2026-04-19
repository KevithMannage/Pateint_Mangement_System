import Signup from './Signup';

const DoctorSignup = () => {
  return <Signup signupEndpoint="http://localhost:3000/doctor/signup" loginPath="/doctor/login" />;
};

export default DoctorSignup;
