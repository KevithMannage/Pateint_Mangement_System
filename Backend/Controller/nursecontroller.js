import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import User from '../Models/Nurse.js';
import Patient from '../Models/Patient.js';
import Parameters from '../Models/parameterss.js';
import MedicalRecord from '../Models/MedicalRecord.js';
import { submitTx, getOrgConfig } from '../services/fabricService.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET;
let refreshTokens = [];

const resolveOrg = (req) => {
  const msp = req.headers['x-msp-id'] || 'Org1MSP';
  return { orgConfig: getOrgConfig(msp), mspId: msp };
};

export const signupUser = async (req, res) => {
  const {
    fullname,
    email,
    phone,
    password,
    department,
    specialization,
    description,
    national_id,
    hospital,
  } = req.body;

  if (!fullname || !email || !phone || !password) {
    return res.status(400).json({ message: 'Full name, email, phone, and password are required' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      fullname,
      email,
      phone,
      password: hashedPassword,
      role: 'nurse',
      department: department || undefined,
      specialization: specialization || undefined,
      description: description || undefined,
      national_id: national_id || undefined,
      hospital: hospital || undefined,
    });

    await user.save();
    res.status(201).json({ message: 'Nurse signed up successfully', status: 'ok' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error signing up nurse' });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const payload = {
      email: user.email,
      role: user.role,
      userId: user._id,
      fullname: user.fullname,
      phone: user.phone,
      hospital: user.hospital,
      national_id: user.national_id,
      department: user.department,
      specialization: user.specialization,
      description: user.description,
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
    refreshTokens.push(refreshToken);

    res.status(200).json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error logging in nurse' });
  }
};

export const forgetPassword = async (req, res) => {
  const { email, phone } = req.body;

  if (!email || !phone) {
    return res.status(400).json({ message: 'Username, email, and mobile are required' });
  }

  try {
    const existingUser = await User.findOne({ email, phone });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found with the provided details' });
    }

    const resetToken = Math.floor(100000 + Math.random() * 900000);
    const tokenExpiry = Date.now() + 60000000000;

    existingUser.resetPasswordToken = resetToken;
    existingUser.resetPasswordExpires = tokenExpiry;
    await existingUser.save();

    sendResetLink(email, resetToken);
    return res.status(200).json({ message: 'Password reset link has been sent to your email/mobile', status: 'ok' });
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
    const user = await User.findOne({
      resetPasswordToken: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const hashedPassword = await bcrypt.hash(newpassword, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({ message: 'Password successfully updated', status: 'ok' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const sendResetLink = async (email, resetToken) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.Email,
        pass: process.env.Emailpassword,
      },
    });

    const mailOptions = {
      from: 'm.mannage@gmail.com',
      to: email,
      subject: 'Password Reset Request',
      html: `
  <html>
    <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f9; color: #333;">
      <div style="max-width: 600px; margin: 20px auto; padding: 20px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="text-align: center; color: #333; font-size: 24px;">Password Reset Request</h2>
        <p style="font-size: 16px; color: #555;">Hello,</p>
        <p style="font-size: 16px; color: #555;">You have requested to reset your password. Below is your resetting OTP.</p>
        <p style="text-align: center; margin-top: 20px;">
          <span style="background-color: #4CAF50; color: white; padding: 12px 20px; font-size: 16px; border-radius: 5px; display: inline-block;">${resetToken}</span>
        </p>
        <p style="font-size: 14px; color: #777; text-align: center; margin-top: 30px;">If you did not request this, please ignore this email.</p>
      </div>
    </body>
  </html>
`,
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Error sending password reset email:', err);
    throw new Error('Could not send email');
  }
};

export const updateinformation = async (req, res) => {
  const {
    fullname,
    email,
    phone,
    national_id,
    hospital,
    department,
    specialization,
    description,
    profileImage,
  } = req.body;

  if (!fullname || !email || !phone || !national_id || !hospital) {
    return res.status(400).json({ message: 'Full name, email, phone, national ID, and hospital are required' });
  }

  try {
    const user = await User.findById(req.user?.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.fullname = fullname;
    user.phone = phone;
    user.national_id = national_id;
    user.hospital = hospital;
    user.email = email;
    if (department !== undefined) user.department = department;
    if (specialization !== undefined) user.specialization = specialization;
    if (description !== undefined) user.description = description;
    if (profileImage !== undefined) user.profileImage = profileImage || 'undefined';

    await user.save();

    const updatedUser = await User.findById(req.user?.userId).select('-password -resetPasswordToken -resetPasswordExpires -__v');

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
};

export const getinformation = async (req, res) => {
  try {
    const user = await User.findById(req.user?.userId)
      .select('-password -resetPasswordToken -resetPasswordExpires -__v')
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User profile',
      user,
    });
  } catch (error) {
    console.error('Error fetching nurse profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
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
      department: user.department,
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
      return res.status(400).json({ error: 'Search value is required.' });
    }

    const patients = await Patient.find({
      $or: [
        { national_id: { $regex: id, $options: 'i' } },
        { fullname: { $regex: id, $options: 'i' } },
      ],
    }).select('-password -resetPasswordToken -resetPasswordExpires -__v');

    return res.status(200).json(patients);
  } catch (error) {
    console.error('Error searching patient:', error);
    res.status(500).json({ error: 'Internal server error.' });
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
    const reports = await MedicalRecord.find({ patientId: String(patient._id) })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      message: 'Patient profile with parameter details and reports',
      patient,
      parameters,
      parameterHistory,
      reports,
    });
  } catch (error) {
    console.error('Error fetching patient information:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const upsertPatientAnalyticsForPatient = async (req, res) => {
  try {
    const nurseId = String(req.user?.userId || '69e4a7b448b12a93326cd65f');
    const { patient_id, patientNationalId, weight, height, blood_sugar, cholesterol_level, Pressure_level, notes } = req.body;

    let patientId = patient_id ? String(patient_id) : '';
    if (!patientId && patientNationalId) {
      const patient = await Patient.findOne({ national_id: patientNationalId }).select('_id').lean();
      if (!patient) return res.status(404).json({ message: 'No patient found.' });
      patientId = String(patient._id);
    }

    if (!patientId) {
      return res.status(400).json({ message: 'patient_id or patientNationalId is required' });
    }

    if (!nurseId) {
      return res.status(401).json({ message: 'Nurse authentication is required' });
    }

    const { orgConfig } = resolveOrg(req);
    const onChain = await submitTx(
      orgConfig,
      'upsertPatientAnalytics',
      patientId,
      nurseId,
      '',
      String(weight ?? ''),
      String(height ?? ''),
      String(blood_sugar ?? ''),
      String(cholesterol_level ?? ''),
      String(Pressure_level ?? ''),
      String(notes ?? ''),
      'NURSE'
    );

    const record = await Parameters.create({
      patient_id: patientId,
      weight: weight ?? 'undefined',
      height: height ?? 'undefined',
      blood_sugar: blood_sugar ?? 'undefined',
      cholesterol_level: cholesterol_level ?? 'undefined',
      Pressure_level: Pressure_level ?? 'undefined',
      notes: notes ?? 'undefined',
      updatedBy: nurseId,
      updatedByRole: 'nurse',
      blockchainTxId: onChain?.txId || '',
      blockchainStoredAt: onChain?.updatedAt ? new Date(onChain.updatedAt) : new Date(),
    });

    return res.status(200).json({
      message: 'Patient analytics saved',
      parameters: record,
      blockchain: onChain,
    });
  } catch (error) {
    console.error('Error upserting patient analytics:', error);
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
