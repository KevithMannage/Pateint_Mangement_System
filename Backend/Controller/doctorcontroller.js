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
import User from '../Models/Doctor.js';
import Patient from '../Models/Patient.js';
import nodemailer from 'nodemailer';
import Parameters from '../Models/parameterss.js';
import Medical from "../Models/MedicalHistory.js";
import Appointment from '../Models/Appoinments.js';
import { submitTx, getOrgConfig } from '../services/fabricService.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET;
let refreshTokens = [];

const resolveOrg = (req) => {
  const msp = req.headers['x-msp-id'] || 'Org1MSP';
  return { orgConfig: getOrgConfig(msp), mspId: msp };
};

const DEFAULT_AVAILABILITY_SLOTS = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '17:30',
];

const formatAvailabilityDate = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
};

const buildDefaultAvailability = (days = 7) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return {
      date: formatAvailabilityDate(date),
      slots: [...DEFAULT_AVAILABILITY_SLOTS],
    };
  });
};

const normalizeAvailability = (availability) => {
  const fallback = buildDefaultAvailability();
  if (!Array.isArray(availability) || availability.length === 0) {
    return fallback;
  }

  const byDate = new Map();

  for (const entry of availability) {
    if (!entry || !entry.date) continue;
    const date = formatAvailabilityDate(entry.date);
    const slots = Array.isArray(entry.slots)
      ? [...new Set(entry.slots.map((slot) => String(slot).trim()).filter(Boolean))].sort()
      : [];
    byDate.set(date, { date, slots });
  }

  return fallback.map((entry) => byDate.get(entry.date) || entry);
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
      availability: buildDefaultAvailability(),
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
  const { fullname, email, phone, national_id, hospital, degree, specialization, description, profileImage, availability } = req.body;

  // Validate required fields
  if (!fullname || !email || !phone || !national_id || !hospital) {
    return res.status(400).json({ message: 'Full name, email, phone, national ID, and hospital are required' });
  }

  try {
    // Find the user by ID from the authenticated token
    const user = await User.findById(req.user?.userId);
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
    if (profileImage !== undefined) user.profileImage = profileImage || "undefined";
    if (availability !== undefined) user.availability = normalizeAvailability(availability);

    // Save the updated user
    await user.save();

    // Fetch the latest user from DB (to ensure all fields are up to date)
    const updatedUser = await User.findById(req.user?.userId).select("-password -resetPasswordToken -resetPasswordExpires -__v");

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
  try {
    console.log(req.user);
    const user = await User.findById(req.user?.userId)
      .select("-password -resetPasswordToken -resetPasswordExpires -__v")
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.availability = normalizeAvailability(user.availability);

    res.json({
      message: 'User profile',
      user,
    });
  } catch (error) {
    console.error('Error fetching doctor profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const doctorId = String(req.user?.userId || '');

    if (!doctorId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const [patientCount, patientsTreated, appointmentsToday] = await Promise.all([
      Patient.countDocuments(),
      Appointment.countDocuments({ doctorId, status: 'COMPLETED' }),
      Appointment.countDocuments({
        doctorId,
        date: {
          $gte: todayStart,
          $lt: todayEnd,
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        patientCount,
        patientsTreated,
        appointmentsToday,
      },
    });
  } catch (error) {
    console.error('Error fetching doctor dashboard stats:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getRecentActivities = async (req, res) => {
  try {
    const doctorId = String(req.user?.userId || '');

    if (!doctorId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const [appointments, medicalHistories, analytics] = await Promise.all([
      Appointment.find({ doctorId })
        .sort({ updatedAt: -1, createdAt: -1 })
        .limit(10)
        .lean(),
      Medical.find({ doctor_id: doctorId })
        .sort({ date: -1, _id: -1 })
        .limit(10)
        .lean(),
      Parameters.find({ updatedBy: doctorId, updatedByRole: 'doctor' })
        .sort({ updatedAt: -1, createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const patientIds = new Set();

    for (const appointment of appointments) {
      if (appointment.patientId) patientIds.add(String(appointment.patientId));
    }
    for (const history of medicalHistories) {
      if (history.patient_id) patientIds.add(String(history.patient_id));
    }
    for (const entry of analytics) {
      if (entry.patient_id) patientIds.add(String(entry.patient_id));
    }

    const patients = await Patient.find({ _id: { $in: Array.from(patientIds) } })
      .select('_id fullname')
      .lean();

    const patientNameById = new Map(
      patients.map((patient) => [String(patient._id), patient.fullname || 'Unknown patient'])
    );

    const appointmentActivities = appointments.map((appointment) => {
      const status = String(appointment.status || 'PENDING').toUpperCase();
      let action = 'New appointment scheduled';
      let type = 'appointment_created';

      if (status === 'COMPLETED') {
        action = 'Completed appointment';
        type = 'appointment_completed';
      } else if (status === 'CONFIRMED') {
        action = 'Confirmed appointment';
        type = 'appointment_confirmed';
      } else if (status === 'CANCELLED') {
        action = 'Cancelled appointment';
        type = 'appointment_cancelled';
      }

      return {
        type,
        action,
        patient: patientNameById.get(String(appointment.patientId)) || 'Unknown patient',
        occurredAt: appointment.updatedAt || appointment.createdAt || appointment.date,
      };
    });

    const medicalActivities = medicalHistories.map((history) => ({
      type: 'medical_history_updated',
      action: 'Updated medical history',
      patient: patientNameById.get(String(history.patient_id)) || 'Unknown patient',
      occurredAt: history.date,
    }));

    const analyticsActivities = analytics.map((entry) => ({
      type: 'patient_analytics_updated',
      action: 'Updated patient analytics',
      patient: patientNameById.get(String(entry.patient_id)) || 'Unknown patient',
      occurredAt: entry.updatedAt || entry.createdAt,
    }));

    const activities = [
      ...appointmentActivities,
      ...medicalActivities,
      ...analyticsActivities,
    ]
      .filter((activity) => activity.occurredAt)
      .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
      .slice(0, 5);

    return res.status(200).json({
      success: true,
      activities,
    });
  } catch (error) {
    console.error('Error fetching doctor recent activities:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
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
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: "Search value is required." });
    }

    const patients = await Patient.find({
      $or: [
        { national_id: { $regex: id, $options: "i" } },
        { fullname: { $regex: id, $options: "i" } },
      ],
    }).select(
      "-password -resetPasswordToken -resetPasswordExpires -__v"
    );
    console.log("Search results:", patients);
    return res.status(200).json(patients);
  } catch (error) {
    console.error("Error searching patient:", error);
    res.status(500).json({ error: "Internal server error." });
  }
};



export const getinformationpatient = async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ message: 'Patient ID is required' });
    }

    const patient = await Patient.findOne({ national_id: id })
      .select('-password -resetPasswordToken -resetPasswordExpires -__v')
      .lean();

    if (!patient) {
      return res.status(404).json({ message: 'No patient found.' });
    }

    const parameterHistory = await Parameters.find({ patient_id: String(patient._id) })
      .sort({ createdAt: 1, date: 1, _id: 1 })
      .lean();
    const parameters = parameterHistory.length > 0 ? parameterHistory[parameterHistory.length - 1] : null;
    const records = await Medical.find({ patient_id: String(patient._id) }).lean();

    return res.json({
      message: "User profile with parameter details and medical records",
      patient,
      parameters,
      parameterHistory,
      records,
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

const pickAnalyticsFields = (body) => {
  const fieldMap = {
    weight: 'weight',
    height: 'height',
    blood_sugar: 'blood_sugar',
    bloodSugar: 'blood_sugar',
    cholesterol_level: 'cholesterol_level',
    cholesterolLevel: 'cholesterol_level',
    Pressure_level: 'Pressure_level',
    pressureLevel: 'Pressure_level',
    notes: 'notes',
  };

  const update = {};
  for (const [incoming, normalized] of Object.entries(fieldMap)) {
    if (body[incoming] !== undefined) {
      update[normalized] = body[incoming];
    }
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

    // Record an on-chain audit log + mirror to Mongo (best-effort)
    try {
      const { orgConfig, mspId } = resolveOrg(req);
      const reason = 'UPSERT_MEDICAL_HISTORY';
      await submitTx(orgConfig, 'logAccess', String(appointment.appointmentId), doctorId, reason);

      await Appointment.findOneAndUpdate(
        { appointmentId: String(appointment.appointmentId) },
        { $push: { accessLog: { accessorId: doctorId, accessorMSP: mspId, reason, accessedAt: new Date() } } }
      );
    } catch (err) {
      console.warn('[fabric] logAccess failed:', err?.message || err);
    }

    return res.status(200).json({
      message: 'Medical history saved',
      record,
      appointment: { appointmentId: appointment.appointmentId, status: appointment.status, date: appointment.date },
    });
  } catch (error) {
    console.error('Error upserting medical history:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const upsertPatientAnalyticsForPatient = async (req, res) => {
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

    const analyticsUpdate = pickAnalyticsFields(req.body);
    const savedAnalytics = {
      weight: analyticsUpdate.weight ?? 'undefined',
      height: analyticsUpdate.height ?? 'undefined',
      blood_sugar: analyticsUpdate.blood_sugar ?? 'undefined',
      cholesterol_level: analyticsUpdate.cholesterol_level ?? 'undefined',
      Pressure_level: analyticsUpdate.Pressure_level ?? 'undefined',
      notes: analyticsUpdate.notes ?? 'undefined',
    };

    if (!doctorId) {
      return res.status(401).json({ message: 'Doctor authentication is required' });
    }

    const { orgConfig, mspId } = resolveOrg(req);
    const onChain = await submitTx(
      orgConfig,
      'upsertPatientAnalytics',
      patientId,
      doctorId,
      String(appointment.appointmentId),
      String(savedAnalytics.weight || ''),
      String(savedAnalytics.height || ''),
      String(savedAnalytics.blood_sugar || ''),
      String(savedAnalytics.cholesterol_level || ''),
      String(savedAnalytics.Pressure_level || ''),
      String(savedAnalytics.notes || '')
    );

    const record = await Parameters.create({
      ...savedAnalytics,
      patient_id: patientId,
      appointmentId: String(appointment.appointmentId),
      updatedBy: doctorId,
      updatedByRole: 'doctor',
      blockchainTxId: onChain?.txId || '',
      blockchainStoredAt: onChain?.updatedAt ? new Date(onChain.updatedAt) : new Date(),
    });

    const reason = 'UPSERT_PATIENT_ANALYTICS';
    await Appointment.findOneAndUpdate(
      { appointmentId: String(appointment.appointmentId) },
      { $push: { accessLog: { accessorId: doctorId, accessorMSP: mspId, reason, accessedAt: new Date() } } }
    );

    return res.status(200).json({
      message: 'Patient analytics saved',
      parameters: record,
      appointment: { appointmentId: appointment.appointmentId, status: appointment.status, date: appointment.date },
    });
  } catch (error) {
    console.error('Error upserting patient analytics:', error);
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

    const appointment = await Appointment.findOne(appointmentFilter).sort({ date: -1 }).lean();
    if (!appointment) {
      return res.status(403).json({ message: 'No confirmed appointment found for this patient with you.' });
    }

    const update = pickUpdateFields(req.body);
    const updated = await Medical.findByIdAndUpdate(historyId, { $set: update }, { new: true });

    // Record an on-chain audit log + mirror to Mongo (best-effort)
    try {
      const { orgConfig, mspId } = resolveOrg(req);
      const reason = 'UPDATE_MEDICAL_HISTORY';
      await submitTx(orgConfig, 'logAccess', String(appointment.appointmentId), doctorId, reason);

      await Appointment.findOneAndUpdate(
        { appointmentId: String(appointment.appointmentId) },
        { $push: { accessLog: { accessorId: doctorId, accessorMSP: mspId, reason, accessedAt: new Date() } } }
      );
    } catch (err) {
      console.warn('[fabric] logAccess failed:', err?.message || err);
    }

    return res.status(200).json({ message: 'Medical history updated', record: updated });
  } catch (error) {
    console.error('Error updating medical history:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
