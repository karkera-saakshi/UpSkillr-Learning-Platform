
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import generateOtp from "../utils/generateOtp.js";
import sendEmail from "../utils/sendEmail.js";

// ================= REGISTER USER =================
export const registerUser = async (req, res) => {
  try {
    const { name, email, mobile, password, role } = req.body;

    if (!name || !email || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, mobile and password are required",
      });
    }

    const allowedRoles = ["learner", "instructor"];
    const safeRole = allowedRoles.includes(role) ? role : "learner";

    const existingEmail = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const existingMobile = await User.findOne({ mobile });

    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: "Mobile number already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.trim().toLowerCase(),
      mobile,
      password: hashedPassword,
      role: safeRole,
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during registration",
    });
  }
};


// ================= LOGIN USER - SEND OTP =================
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const otp = generateOtp();

    user.loginOtp = await bcrypt.hash(otp, 10);
    user.loginOtpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.loginOtpAttempts = 0;

    await user.save();

    try {
      await sendEmail(
        user.email,
        "UpSkillr Login OTP",
        `Hello ${user.name},

Your UpSkillr login OTP is: ${otp}

This OTP is valid for 5 minutes.

Please do not share this OTP with anyone.

If you did not request this OTP, please ignore this email.

Regards,
UpSkillr Team`
      );
    } catch (emailError) {
      console.error("Login OTP Email Error:", emailError);

      user.loginOtp = null;
      user.loginOtpExpiry = null;
      user.loginOtpAttempts = 0;
      await user.save();

      return res.status(502).json({
        success: false,
        message: "Unable to send OTP email. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      otpRequired: true,
      message: "OTP sent to your registered email address",
      email: user.email,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};


// ================= VERIFY LOGIN OTP =================
export const verifyLoginOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !user.loginOtp || !user.loginOtpExpiry) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please login again.",
      });
    }

    if (user.loginOtpAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many attempts. Please login again.",
      });
    }

    if (new Date() > user.loginOtpExpiry) {
      user.loginOtp = null;
      user.loginOtpExpiry = null;
      user.loginOtpAttempts = 0;
      await user.save();

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please login again.",
      });
    }

    user.loginOtpAttempts += 1;

    const otpMatch = await bcrypt.compare(
      String(otp),
      user.loginOtp
    );

    if (!otpMatch) {
      await user.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    user.loginOtp = null;
    user.loginOtpExpiry = null;
    user.loginOtpAttempts = 0;

    await user.save();

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Verify Login OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while verifying login OTP",
    });
  }
};


// ================= FORGOT PASSWORD - SEND OTP =================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists, an OTP has been sent to its registered email.",
      });
    }

    const otp = generateOtp();

    user.resetOtp = await bcrypt.hash(otp, 10);
    user.resetOtpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.resetOtpAttempts = 0;
    user.resetVerified = false;

    await user.save();

    try {
      await sendEmail(
        user.email,
        "UpSkillr Password Reset OTP",
        `Hello ${user.name},

Your password reset OTP is: ${otp}

This OTP is valid for 5 minutes.

Please do not share this OTP with anyone.

If you did not request a password reset, please ignore this email.

Regards,
UpSkillr Team`
      );
    } catch (emailError) {
      console.error("Forgot Password Email Error:", emailError);

      user.resetOtp = null;
      user.resetOtpExpiry = null;
      user.resetOtpAttempts = 0;
      user.resetVerified = false;

      await user.save();

      return res.status(502).json({
        success: false,
        message: "Unable to send OTP email. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "If an account exists, an OTP has been sent to its registered email.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while requesting password reset",
    });
  }
};


// ================= VERIFY FORGOT PASSWORD OTP =================
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !user.resetOtp || !user.resetOtpExpiry) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP.",
      });
    }

    if (user.resetOtpAttempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many OTP attempts. Please request a new OTP.",
      });
    }

    if (new Date() > user.resetOtpExpiry) {
      user.resetOtp = null;
      user.resetOtpExpiry = null;
      user.resetOtpAttempts = 0;
      user.resetVerified = false;

      await user.save();

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    user.resetOtpAttempts += 1;

    const otpMatch = await bcrypt.compare(
      String(otp),
      user.resetOtp
    );

    if (!otpMatch) {
      await user.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    user.resetVerified = true;
    user.resetOtp = null;
    user.resetOtpExpiry = null;
    user.resetOtpAttempts = 0;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while verifying OTP",
    });
  }
};


// ================= RESET PASSWORD =================
export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || !user.resetVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify OTP before resetting password",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.resetVerified = false;
    user.resetOtp = null;
    user.resetOtpExpiry = null;
    user.resetOtpAttempts = 0;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now login.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while resetting password",
    });
  }
};


// ================= REGISTER ADMIN =================
export const registerAdmin = async (req, res) => {
  try {
    const {
      name,
      email,
      mobile,
      password,
      adminKey,
    } = req.body;

    if (!name || !email || !mobile || !password || !adminKey) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email, mobile, password and admin key are required",
      });
    }

    if (adminKey !== process.env.ADMIN_REGISTRATION_KEY) {
      return res.status(403).json({
        success: false,
        message: "Invalid admin registration key",
      });
    }

    const existingEmail = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const existingMobile = await User.findOne({ mobile });

    if (existingMobile) {
      return res.status(409).json({
        success: false,
        message: "Mobile number already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await User.create({
      name,
      email: email.trim().toLowerCase(),
      mobile,
      password: hashedPassword,
      role: "admin",
    });

    const token = generateToken(admin);

    return res.status(201).json({
      success: true,
      message: "Admin registration successful",
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        mobile: admin.mobile,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during admin registration",
    });
  }
};
