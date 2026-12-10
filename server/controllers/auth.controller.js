import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { sendOtpEmail } from "../utils/mailer.js";
import { sendError, sendSuccess } from "../utils/response.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || "");

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const setAuthCookies = (res, user) => {
  const accessToken = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "1d" }
  );
  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );

  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };

  res.cookie("accessToken", accessToken, { ...cookieOpts, maxAge: 24 * 60 * 60 * 1000 });
  res.cookie("refreshToken", refreshToken, { ...cookieOpts, maxAge: 7 * 24 * 60 * 60 * 1000 });
  return accessToken;
};

const sanitizeUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  avatar: u.avatar,
  role: u.role,
  isVerified: u.isVerified,
  addresses: u.addresses || [],
  createdAt: u.createdAt,
});

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.validatedBody;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return sendError(res, 409, "An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const otpCode = generateOtp();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      otpCode,
      otpExpiresAt,
      isVerified: false,
    });

    await sendOtpEmail(user.email, user.name, otpCode);
    return sendSuccess(res, 201, "Registration successful. Please verify the OTP sent to your email.", {
      email: user.email,
      ...(process.env.SMTP_HOST ? {} : { devOtp: otpCode }),
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otpCode } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return sendError(res, 404, "User not found");
    if (user.isVerified) return sendSuccess(res, 200, "Account already verified");

    if (!user.otpCode || user.otpCode !== otpCode) {
      return sendError(res, 400, "Invalid OTP code");
    }
    if (!user.otpExpiresAt || user.otpExpiresAt.getTime() < Date.now()) {
      return sendError(res, 400, "OTP has expired. Please request a new code.");
    }

    user.isVerified = true;
    user.otpCode = "";
    user.otpExpiresAt = null;
    await user.save();

    setAuthCookies(res, user);
    return sendSuccess(res, 200, "Email verified successfully", { user: sanitizeUser(user) });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return sendError(res, 404, "User not found");
    if (user.isVerified) return sendError(res, 400, "Account is already verified");

    const otpCode = generateOtp();
    user.otpCode = otpCode;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendOtpEmail(user.email, user.name, otpCode);
    return sendSuccess(res, 200, "A new OTP has been sent to your email", {
      ...(process.env.SMTP_HOST ? {} : { devOtp: otpCode }),
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.passwordHash) {
      return sendError(res, 401, "Invalid email or password");
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return sendError(res, 401, "Invalid email or password");

    if (!user.isVerified) {
      return sendError(res, 403, "Please verify your email before logging in", {
        needsVerification: true,
        email: user.email,
      });
    }

    setAuthCookies(res, user);
    return sendSuccess(res, 200, "Logged in successfully", { user: sanitizeUser(user) });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { credential, email: devEmail, name: devName, googleId: devGoogleId, avatar: devAvatar } = req.body;
    let email = devEmail;
    let name = devName;
    let googleId = devGoogleId;
    let avatar = devAvatar || "";

    if (credential && process.env.GOOGLE_CLIENT_ID) {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
      googleId = payload.sub;
      avatar = payload.picture || "";
    } else if (process.env.NODE_ENV === "production") {
      return sendError(res, 401, "Google ID token verification is required");
    }

    if (!email) {
      return sendError(res, 400, "Google authentication payload is missing email");
    }

    let user = await User.findOne({ email: email.toLowerCase() });
    if (user && user.role === "admin" && !process.env.GOOGLE_CLIENT_ID) {
      return sendError(res, 403, "Admin accounts must sign in with password or verified Google OAuth");
    }
    if (!user) {
      user = await User.create({
        name: name || email.split("@")[0],
        email: email.toLowerCase(),
        googleId: googleId || `google_${Date.now()}`,
        avatar,
        isVerified: true,
      });
    } else if (!user.isVerified) {
      user.isVerified = true;
      if (googleId) user.googleId = googleId;
      if (avatar) user.avatar = avatar;
      await user.save();
    }

    setAuthCookies(res, user);
    return sendSuccess(res, 200, "Google login successful", { user: sanitizeUser(user) });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const logout = async (_req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  return sendSuccess(res, 200, "Logged out successfully");
};

export const getMe = async (req, res) => {
  return sendSuccess(res, 200, "Authenticated user", { user: sanitizeUser(req.user) });
};

export const getSession = async (req, res) => {
  try {
    const token =
      req.cookies?.accessToken ||
      (req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);
    if (!token) return sendSuccess(res, 200, "No active session", { user: null });

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id).select("-passwordHash -otpCode -otpExpiresAt");
    return sendSuccess(res, 200, "Session checked", { user: user ? sanitizeUser(user) : null });
  } catch {
    return sendSuccess(res, 200, "No active session", { user: null });
  }
};
