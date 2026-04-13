// import bcrypt from 'bcrypt';
// import jwt from 'jsonwebtoken';
// import dotenv from 'dotenv';
// import User from '../Models/Doctor.js';
// import nodemailer from 'nodemailer';
// dotenv.config();

// const JWT_SECRET = process.env.JWT_SECRET;
// const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
// let refreshTokens = [];

// // Controller for user signup
// export const signupUser = async (req, res) => {
//   const { fullname, email, phone, password, degree, specialization, description, national_id, hospital } = req.body;

//   // Validate required fields
//   if (!fullname || !email || !phone || !password) {
//     return res.status(400).json({ message: 'Full name, email, phone, and password are required' });
//   }

//   try {
//     // Check if the email already exists
//     const existingUser = await User.findOne({ email });
//     if (existingUser) {
//       return res.status(400).json({ message: 'Email is already registered' });
//     }

//     // Hash the password
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // Create the new user

//     const user = new User({
//       fullname,
//       email,
//       phone,
//       password: hashedPassword,
//       role: 'doctor', // Default role
//       degree: degree || undefined,
//       specialization: specialization || undefined,
//       description: description || undefined,
//       national_id: national_id || undefined,
//       hospital: hospital || undefined,
//     });

//     // Save the user to the database
//     await user.save();

//     res.status(201).json({ message: 'User signed up successfully', status: 'ok' });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Error signing up user' });
//   }
// };

// // Controller for user login
// export const loginUser = async (req, res) => {
//   const { email, password } = req.body;

//   // Validate required fields
//   if (!email || !password) {
//     return res.status(400).json({ message: 'Email and password are required' });
//   }

//   try {
//     // Find the user by email
//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.status(401).json({ message: 'Invalid email or password' });
//     }

//     // Compare the provided password with the hashed password
//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Invalid email or password' });
//     }


//     // Generate JWT tokens (include new fields)
//     const payload = {
//       email: user.email,
//       role: user.role,
//       userId: user._id,
//       fullname: user.fullname,
//       phone: user.phone,
//       hospital: user.hospital,
//       national_id: user.national_id,
//       degree: user.degree,
//       specialization: user.specialization,
//       description: user.description,
//     };
//     const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
//     const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });

//     res.status(200).json({
//       message: 'Login successful',
//       accessToken,
//       refreshToken,
//       user,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Error logging in user' });
//   }
// };


//  export const forgetPassword = async (req, res) => {
//   const { email, phone} = req.body;

//   // Validate input
//   if (!email || !phone)  {
//     return res.status(400).json({ message: 'Username, email, and mobile are required' });
//   }

//   try {
//     // Check if a user exists with the provided details
//     const existingUser = await User.findOne({ email, phone});
//     console.log(existingUser);

//     if (!existingUser) {
//       return res.status(404).json({ message: 'User not found with the provided details' });
//     }

//     // Generate a secure token or OTP
//     const resetToken = Math.floor(100000 + Math.random() * 900000);
//     //const resetToken = crypto.randomBytes(32).toString('hex'); 
//     const tokenExpiry = Date.now() + 60000000000; // Token valid for 10 minutes
   
//     // Save the token and expiry in the database
//     existingUser.resetPasswordToken = resetToken;
//     existingUser.resetPasswordExpires = tokenExpiry;
//     console.log(existingUser);
//     await existingUser.save();

//     // Send the reset token to the user's email or mobile
//     sendResetLink(email, resetToken); 
//     return res.status(200).json({ message: 'Password reset link has been sent to your email/mobile' , status: 'ok' });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ message: 'Server error' });
//   }
// };


//  export const resetPassword = async (req, res) => {
//   const { otp, newpassword } = req.body;

//   if (!otp || !newpassword) {
//     return res.status(400).json({ message: 'otp and new password are required' });
//   }

//   try {
//     // Find the user by token and check expiry
//     const user = await User.findOne({
     
//       resetPasswordToken: otp,
//       resetPasswordExpires: { $gt: Date.now() }, // Token should not be expired
//     });

//     if (!user) {
//       console.log(Date.now());
//       return res.status(400).json({ message: 'Invalid or expired token' });
//     }

//     // Update the password and clear the reset fields
//     console.log(user);
//     const hashedPassword = await bcrypt.hash(newpassword, 10);
//     user.password = hashedPassword; // Ensure password is hashed if using bcrypt
//     user.resetPasswordToken = undefined;
//     user.resetPasswordExpires = undefined;
//     await user.save();

//     return res.status(200).json({ message: 'Password successfully updated' , status: 'ok'});
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ message: 'Server error' });
//   }
// };


//  export const sendResetLink = async (email, resetToken) => {
//   try {
//     // Configure the SMTP transport
//     const transporter = nodemailer.createTransport({
//       service: 'Gmail', // Use your email provider
//       auth: {
//         user: process.env.Email, // Your email address
//         pass: process.env.Emailpassword, // Your email password (use app password if using Gmail)
//       },
//     });

//     // Email content
//     const resetLink = `http://localhost:3000/auth/reset-password?token=${resetToken}`;
//     const mailOptions = {
//       from: 'm.mannage@gmail.com', // Sender address
//       to: email, // Receiver address
//       subject: 'Password Reset Request',
//       html: `
//   <html>
//     <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f9; color: #333;">
//       <div style="max-width: 600px; margin: 20px auto; padding: 20px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
//         <h2 style="text-align: center; color: #333; font-size: 24px;">Password Reset Request</h2>
//         <p style="font-size: 16px; color: #555;">Hello,</p>
//         <p style="font-size: 16px; color: #555;">You have requested to reset your password.Below is your Resetting otp</p>
        
//         <p style="text-align: center; margin-top: 20px;">
//           <p style="background-color: #4CAF50; color: white; padding: 12px 20px; font-size: 16px; text-decoration: none; border-radius: 5px; display: inline-block;">${resetToken}</p>
//         </p>
        
//         <p style="font-size: 14px; color: #777; text-align: center; margin-top: 30px;">If you did not request this, please ignore this email.</p>
//       </div>
//     </body>
//   </html>
// `,
//     };

//     // Send the email
//     await transporter.sendMail(mailOptions);
//     console.log('Password reset email sent successfully.');
//   } catch (err) {
//     console.error('Error sending password reset email:', err);
//     throw new Error('Could not send email');
//   }
// };



// export const updateinformation = async (req, res) => {
//   const { fullname, email, phone, national_id, hospital, degree, specialization, description } = req.body;

//   // Validate required fields
//   if (!fullname || !email || !phone || !national_id || !hospital) {
//     return res.status(400).json({ message: 'Full name, email, phone, national ID, and hospital are required' });
//   }

//   try {
//     // Find the user by email
//     const user = await User.findOne({ email });
//     console.log(user);
//     if (!user) {
//       return res.status(404).json({ message: 'User not found' });
//     }


//     // Update user information
//     user.fullname = fullname;
//     user.phone = phone;
//     user.national_id = national_id;
//     user.hospital = hospital;
//     user.email = email; // Update email if provided
//     if (degree !== undefined) user.degree = degree;
//     if (specialization !== undefined) user.specialization = specialization;
//     if (description !== undefined) user.description = description;

//     // Save the updated user
//     await user.save();

//     // Fetch the latest user from DB (to ensure all fields are up to date)
//     const updatedUser = await User.findOne({ email });

//     res.status(200).json({
//       message: 'User information updated successfully',
//       status: 'ok',
//       success: true,
//       user: updatedUser,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Error updating user information' });
//   }
// }


// export const getinformation = async (req, res) => {
//   // Middleware should have already authenticated the user
//   console.log(req.user);
//   const user = req.user; // this contains { id, email, role, ... }
//   res.json({
//     message: 'User profile',
//     user,
//   });
// };


// export const refreshToken = (req, res) => {
//   const { refreshToken } = req.body;

//   if (!refreshToken) {
//     return res.status(401).json({ message: 'Refresh token required' });
//   }

//   if (!refreshTokens.includes(refreshToken)) {
//     return res.status(403).json({ message: 'Invalid refresh token' });
//   }

//   jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err, user) => {
//     if (err) {
//       return res.status(403).json({ message: 'Invalid or expired refresh token' });
//     }

//     const payload = {
//       email: user.email,
//       phone: user.phone,
//       role: user.role,
//       userId: user.userId,
//       fullname: user.fullname,
//       hospital: user.hospital,
//       national_id: user.national_id,
//       degree: user.degree,
//       specialization: user.specialization,
//       description: user.description,
//     };

//     const newAccessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '150m' });

//     res.status(200).json({
//       message: 'Access token refreshed',
//       accessToken: newAccessToken,
//     });
//   });
// };


import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import crypto from 'crypto';
import User from '../Models/Doctor.js';
import Patient from '../Models/Patient.js';
import nodemailer from 'nodemailer';
import Parameters from '../Models/parameterss.js';
import Medical from "../Models/MedicalHistory.js";
import Appointment from '../Models/Appoinments.js';
import { submitTx, evaluateTx, getOrgConfig } from '../services/fabricService.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET;
let refreshTokens = [];

const resolveOrg = (req) => {
  const msp = req.headers['x-msp-id'] || 'Org1MSP';
  return { orgConfig: getOrgConfig(msp), mspId: msp };
};

const stableStringify = (value) => {
  if (value === null || value === undefined) return 'null';
  if (value instanceof Date) return JSON.stringify(value.toISOString());
  const t = typeof value;
  if (t === 'number' || t === 'boolean' || t === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (t !== 'object') return JSON.stringify(String(value));
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
};

const buildMedicalHistoryHashPayload = (record) => {
  const followUp = record?.followUpDate ? new Date(record.followUpDate).toISOString() : null;
  const date = record?.date ? new Date(record.date).toISOString() : null;

  return {
    _id: record?._id ? String(record._id) : '',
    patient_id: record?.patient_id ? String(record.patient_id) : '',
    doctor_id: record?.doctor_id ? String(record.doctor_id) : '',
    appointmentId: record?.appointmentId ? String(record.appointmentId) : '',

    identifications: record?.identifications ?? '',
    prescriptions: record?.prescriptions ?? '',
    notes: record?.notes ?? '',
    riskLevel: record?.riskLevel ?? 'LOW',
    chiefComplaint: record?.chiefComplaint ?? '',
    treatmentPlan: record?.treatmentPlan ?? '',
    followUpDate: followUp,
    chronicDiseases: Array.isArray(record?.chronicDiseases) ? record.chronicDiseases : [],
    allergies: Array.isArray(record?.allergies) ? record.allergies : [],
    date,
  };
};

const hashMedicalHistory = (record) => {
  const payload = buildMedicalHistoryHashPayload(record);
  return crypto.createHash('sha256').update(stableStringify(payload)).digest('hex');
};

// Controller for user signup
export const signupUser = async (req, res) => {
  const { fullname, email, phone, password, degree, specialization, description, national_id, hospital } = req.body;

  // Validate required fields
  if (!fullname || !email || !phone || !password) {
    return res.status(400).json({ message: 'Full name, email, phone, and password are required' });
  }

  try {
    // Check if the email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the new user

    const user = new User({
      fullname,
      email,
      phone,
      password: hashedPassword,
      role: 'doctor', // Default role
      degree: degree || undefined,
      specialization: specialization || undefined,
      description: description || undefined,
      national_id: national_id || undefined,
      hospital: hospital || undefined,
    });

    // Save the user to the database
    await user.save();

    res.status(201).json({ message: 'User signed up successfully', status: 'ok' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error signing up user' });
  }
};

// Controller for user login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare the provided password with the hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }


    // Generate JWT tokens (include new fields)
    const payload = {
      email: user.email,
      role: user.role,
      userId: user._id,
      fullname: user.fullname,
      phone: user.phone,
      hospital: user.hospital,
      national_id: user.national_id,
      degree: user.degree,
      specialization: user.specialization,
      description: user.description,
    };
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error logging in user' });
  }
};


 export const forgetPassword = async (req, res) => {
  const { email, phone} = req.body;

  // Validate input
  if (!email || !phone)  {
    return res.status(400).json({ message: 'Username, email, and mobile are required' });
  }

  try {
    // Check if a user exists with the provided details
    const existingUser = await User.findOne({ email, phone});
    console.log(existingUser);

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found with the provided details' });
    }

    // Generate a secure token or OTP
    const resetToken = Math.floor(100000 + Math.random() * 900000);
    //const resetToken = crypto.randomBytes(32).toString('hex'); 
    const tokenExpiry = Date.now() + 60000000000; // Token valid for 10 minutes
   
    // Save the token and expiry in the database
    existingUser.resetPasswordToken = resetToken;
    existingUser.resetPasswordExpires = tokenExpiry;
    console.log(existingUser);
    await existingUser.save();

    // Send the reset token to the user's email or mobile
    sendResetLink(email, resetToken); 
    return res.status(200).json({ message: 'Password reset link has been sent to your email/mobile' , status: 'ok' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};


 export const resetPassword = async (req, res) => {
  const { otp, newpassword } = req.body;

  if (!otp || !newpassword) {
    return res.status(400).json({ message: 'otp and new password are required' });
  }

  try {
    // Find the user by token and check expiry
    const user = await User.findOne({
     
      resetPasswordToken: otp,
      resetPasswordExpires: { $gt: Date.now() }, // Token should not be expired
    });

    if (!user) {
      console.log(Date.now());
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    // Update the password and clear the reset fields
    console.log(user);
    const hashedPassword = await bcrypt.hash(newpassword, 10);
    user.password = hashedPassword; // Ensure password is hashed if using bcrypt
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({ message: 'Password successfully updated' , status: 'ok'});
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};


 export const sendResetLink = async (email, resetToken) => {
  try {
    // Configure the SMTP transport
    const transporter = nodemailer.createTransport({
      service: 'Gmail', // Use your email provider
      auth: {
        user: process.env.Email, // Your email address
        pass: process.env.Emailpassword, // Your email password (use app password if using Gmail)
      },
    });

    // Email content
    const resetLink = `http://localhost:3000/auth/reset-password?token=${resetToken}`;
    const mailOptions = {
      from: 'm.mannage@gmail.com', // Sender address
      to: email, // Receiver address
      subject: 'Password Reset Request',
      html: `
  <html>
    <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f9; color: #333;">
      <div style="max-width: 600px; margin: 20px auto; padding: 20px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="text-align: center; color: #333; font-size: 24px;">Password Reset Request</h2>
        <p style="font-size: 16px; color: #555;">Hello,</p>
        <p style="font-size: 16px; color: #555;">You have requested to reset your password.Below is your Resetting otp</p>
        
        <p style="text-align: center; margin-top: 20px;">
          <p style="background-color: #4CAF50; color: white; padding: 12px 20px; font-size: 16px; text-decoration: none; border-radius: 5px; display: inline-block;">${resetToken}</p>
        </p>
        
        <p style="font-size: 14px; color: #777; text-align: center; margin-top: 30px;">If you did not request this, please ignore this email.</p>
      </div>
    </body>
  </html>
`,
    };

    // Send the email
    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent successfully.');
  } catch (err) {
    console.error('Error sending password reset email:', err);
    throw new Error('Could not send email');
  }
};



export const updateinformation = async (req, res) => {
  const { fullname, email, phone, national_id, hospital, degree, specialization, description } = req.body;

  // Validate required fields
  if (!fullname || !email || !phone || !national_id || !hospital) {
    return res.status(400).json({ message: 'Full name, email, phone, national ID, and hospital are required' });
  }

  try {
    // Find the user by email
    const user = await User.findOne({ email });
    console.log(user);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }


    // Update user information
    user.fullname = fullname;
    user.phone = phone;
    user.national_id = national_id;
    user.hospital = hospital;
    user.email = email; // Update email if provided
    if (degree !== undefined) user.degree = degree;
    if (specialization !== undefined) user.specialization = specialization;
    if (description !== undefined) user.description = description;

    // Save the updated user
    await user.save();

    // Fetch the latest user from DB (to ensure all fields are up to date)
    const updatedUser = await User.findOne({ email });

    res.status(200).json({
      message: 'User information updated successfully',
      status: 'ok',
      success: true,
      user: updatedUser,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating user information' });
  }
}


export const getinformation = async (req, res) => {
  // Middleware should have already authenticated the user
  console.log(req.user);
  const user = req.user; // this contains { id, email, role, ... }
  res.json({
    message: 'User profile',
    user,
  });
};


export const refreshToken = (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token required' });
  }

  if (!refreshTokens.includes(refreshToken)) {
    return res.status(403).json({ message: 'Invalid refresh token' });
  }

  jwt.verify(refreshToken, JWT_REFRESH_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired refresh token' });
    }

    const payload = {
      email: user.email,
      phone: user.phone,
      role: user.role,
      userId: user.userId,
      fullname: user.fullname,
      hospital: user.hospital,
      national_id: user.national_id,
      degree: user.degree,
      specialization: user.specialization,
      description: user.description,
    };

    const newAccessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '150m' });

    res.status(200).json({
      message: 'Access token refreshed',
      accessToken: newAccessToken,
    });
  });
};

 export const searchPatient = async (req, res) => {
  try {
      const doctorId = String(req.user?.userId || '');
      const { id } = req.query;

      if (!id) {
          return res.status(400).json({ error: "Patient ID is required." });
      }

      // Only allow searching among patients who have a CONFIRMED/COMPLETED appointment with this doctor
      const appointmentPatientIds = await Appointment.distinct('patientId', {
        doctorId,
        status: { $in: ['CONFIRMED', 'COMPLETED'] },
      });

      const patientObjectIds = appointmentPatientIds
        .filter((pid) => mongoose.isValidObjectId(pid))
        .map((pid) => new mongoose.Types.ObjectId(pid));

      if (patientObjectIds.length === 0) {
        return res.status(200).json([]);
      }

      const patients = await Patient.find({
        _id: { $in: patientObjectIds },
        national_id: { $regex: String(id), $options: "i" },
      }).select('-password -resetPasswordToken -resetPasswordExpires -__v');

      return res.status(200).json(patients);
  } catch (error) {
      console.error("Error searching patient:", error);
      res.status(500).json({ error: "Internal server error." });
  }
};


export const getinformationpatient = async (req, res) => {
  try {
    const doctorId = String(req.user?.userId || '');
    const { id } = req.query;
    const validate = String(req.query.validate || '').toLowerCase() === 'true';

    if (!id) {
      return res.status(400).json({ message: 'Patient ID is required' });
    }

    const patient = await Patient.findOne({ national_id: id })
      .select('-password -resetPasswordToken -resetPasswordExpires -__v')
      .lean();

    if (!patient) {
      return res.status(404).json({ message: 'No patient found.' });
    }

    const hasConfirmed = await Appointment.exists({
      patientId: String(patient._id),
      doctorId,
      status: { $in: ['CONFIRMED', 'COMPLETED'] },
    });

    if (!hasConfirmed) {
      return res.status(403).json({ message: 'You can only view/update patients who have a confirmed appointment with you.' });
    }

    const parameters = await Parameters.findOne({ patient_id: String(patient._id) }).lean();
    const records = await Medical.find({ patient_id: String(patient._id) }).lean();

    const recordsOut = validate
      ? records.map((r) => {
          const computedHash = hashMedicalHistory(r);
          const storedHash = r.blockchainHash || null;
          return {
            ...r,
            integrity: {
              computedHash,
              storedHash,
              matchesStored: storedHash ? computedHash === storedHash : false,
            },
          };
        })
      : records;

    return res.json({
      message: "User profile with parameter details and medical records",
      patient,
      parameters,
      records: recordsOut,
    });
  } catch (error) {
    console.error("Error fetching user information:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const pickUpdateFields = (body) => {
  const allowed = [
    'identifications',
    'prescriptions',
    'notes',
    'riskLevel',
    'chiefComplaint',
    'treatmentPlan',
    'followUpDate',
    'chronicDiseases',
    'allergies',
    'date',
  ];
  const update = {};
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }
  return update;
};

// POST /doctor/medicalhistory
// Creates or updates medical history for a patient, only if there's a CONFIRMED/COMPLETED appointment with this doctor.
export const upsertMedicalHistoryForPatient = async (req, res) => {
  try {
    const doctorId = String(req.user?.userId || '69d3be4a7b116760e18df84c');

    const {
      patient_id,
      patientNationalId,
      appointmentId,
    } = req.body;

    let patientId = patient_id ? String(patient_id) : '';
    if (!patientId && patientNationalId) {
      const patient = await Patient.findOne({ national_id: patientNationalId }).select('_id').lean();
      if (!patient) return res.status(404).json({ message: 'No patient found.' });
      patientId = String(patient._id);
    }

    if (!patientId) {
      return res.status(400).json({ message: 'patient_id or patientNationalId is required' });
    }

    const appointmentFilter = {
      patientId,
      doctorId,
      status: { $in: ['CONFIRMED', 'COMPLETED'] },
    };

    if (appointmentId) appointmentFilter.appointmentId = String(appointmentId);

    const appointment = await Appointment.findOne(appointmentFilter).sort({ date: -1 }).lean();
    if (!appointment) {
      return res.status(403).json({ message: 'No confirmed appointment found for this patient with you.' });
    }

    const update = pickUpdateFields(req.body);
    const upsertFilter = {
      patient_id: patientId,
      doctor_id: doctorId,
      appointmentId: appointment.appointmentId,
    };

    const record = await Medical.findOneAndUpdate(
      upsertFilter,
      {
        $set: {
          ...update,
          patient_id: patientId,
          doctor_id: doctorId,
          appointmentId: appointment.appointmentId,
        },
      },
      { upsert: true, new: true }
    );

    const recordHash = hashMedicalHistory(record);

    try {
      const { orgConfig } = resolveOrg(req);
      await submitTx(
        orgConfig,
        'storeMedicalHistoryHash',
        record._id.toString(),
        patientId,
        doctorId,
        appointment.appointmentId,
        recordHash,
        new Date().toISOString()
      );

      await Medical.findByIdAndUpdate(record._id, {
        blockchainHash: recordHash,
        blockchainStoredAt: new Date(),
      });
      record.blockchainHash = recordHash;
      record.blockchainStoredAt = new Date();
    } catch (chainErr) {
      console.warn('[blockchain] medical history hash store failed:', chainErr?.message || chainErr);
    }

    return res.status(200).json({
      message: 'Medical history saved',
      record,
      blockchainHash: recordHash,
      appointment: { appointmentId: appointment.appointmentId, status: appointment.status, date: appointment.date },
    });
  } catch (error) {
    console.error('Error upserting medical history:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PUT /doctor/medicalhistory/:id
// Updates an existing medical history entry (doctor can only update their own, and only if appointment is confirmed).
export const updateMedicalHistoryById = async (req, res) => {
  try {
    const doctorId = String(req.user?.userId || '');
    const historyId = req.params.id;

    const existing = await Medical.findById(historyId);
    if (!existing) return res.status(404).json({ message: 'Medical history not found' });

    if (String(existing.doctor_id) !== doctorId) {
      return res.status(403).json({ message: 'You can only update your own medical history entries.' });
    }

    const patientId = String(existing.patient_id);
    const appointmentFilter = {
      patientId,
      doctorId,
      status: { $in: ['CONFIRMED', 'COMPLETED'] },
    };
    if (existing.appointmentId) appointmentFilter.appointmentId = String(existing.appointmentId);

    const ok = await Appointment.exists(appointmentFilter);
    if (!ok) {
      return res.status(403).json({ message: 'No confirmed appointment found for this patient with you.' });
    }

    const update = pickUpdateFields(req.body);
    const updated = await Medical.findByIdAndUpdate(historyId, { $set: update }, { new: true });

    const recordHash = hashMedicalHistory(updated);

    try {
      const { orgConfig } = resolveOrg(req);
      await submitTx(
        orgConfig,
        'storeMedicalHistoryHash',
        updated._id.toString(),
        String(updated.patient_id),
        String(updated.doctor_id),
        String(updated.appointmentId || ''),
        recordHash,
        new Date().toISOString()
      );

      await Medical.findByIdAndUpdate(updated._id, {
        blockchainHash: recordHash,
        blockchainStoredAt: new Date(),
      });
      updated.blockchainHash = recordHash;
      updated.blockchainStoredAt = new Date();
    } catch (chainErr) {
      console.warn('[blockchain] medical history hash update failed:', chainErr?.message || chainErr);
    }

    return res.status(200).json({ message: 'Medical history updated', record: updated, blockchainHash: recordHash });
  } catch (error) {
    console.error('Error updating medical history:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /doctor/medicalhistory/:id/verify
// Verifies a Mongo medical history record against the hash anchored on Fabric.
export const verifyMedicalHistoryById = async (req, res) => {
  try {
    const doctorId = String(req.user?.userId || '69d3be4a7b116760e18df84c');
    const historyId = String(req.params.id || '');
    if (!historyId) return res.status(400).json({ message: 'historyId is required' });

    const record = await Medical.findById(historyId).lean();
    if (!record) return res.status(404).json({ message: 'Medical history not found' });
    if (String(record.doctor_id) !== doctorId) {
      return res.status(403).json({ message: 'You can only verify your own medical history entries.' });
    }

    const computedHash = hashMedicalHistory(record);
    const mongoHash = record.blockchainHash || null;

    let onChain = null;
    let onChainHash = null;
    try {
      const { orgConfig } = resolveOrg(req);
      onChain = await evaluateTx(orgConfig, 'getMedicalHistoryHash', historyId);
      if (typeof onChain === 'string') {
        try { onChain = JSON.parse(onChain); } catch (e) { /* ignore */ }
      }
      onChainHash = onChain?.recordHash || null;
    } catch (err) {
      // Fabric unavailable or chaincode not deployed
      onChain = null;
      onChainHash = null;
    }

    return res.status(200).json({
      historyId,
      computedHash,
      mongoHash,
      onChainHash,
      matchesMongoHash: mongoHash ? computedHash === mongoHash : false,
      matchesOnChain: onChainHash ? computedHash === onChainHash : false,
      onChain,
    });
  } catch (error) {
    console.error('Error verifying medical history:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};