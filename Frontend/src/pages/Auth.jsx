
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { useToast } from "../Toast.jsx";
import { homeFor } from "../roles.js";
import { api } from "../api";
import Logo from "../components/Logo.jsx";

export default function Auth({ mode }) {
  const isLogin = mode === "login";
  const { login, verifyLoginOtp, register } = useAuth();
  const notify = useToast();
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    role: new URLSearchParams(window.location.search).get("role") || "learner",
    adminKey: "",
  });

  const [otp, setOtp] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [forgotStep, setForgotStep] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  // Login and Registration
  const submit = async (e) => {
    e.preventDefault();

    if (!isLogin && form.password.length < 8) {
      return notify("Password must be at least 8 characters", "error");
    }

    setBusy(true);

    try {
      if (isLogin) {
        const result = await login(form.email, form.password);

        if (result.otpRequired) {
          setOtpStep(true);
          notify("OTP sent to your registered email");
        } else {
          notify("Welcome back!");
          nav(homeFor(result.user.role), { replace: true });
        }
      } else {
        const user = await register(form);
        notify("Account created");
        nav(homeFor(user.role), { replace: true });
      }
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // Verify Login OTP
  const verifyLogin = async (e) => {
    e.preventDefault();

    if (!otp.trim()) {
      return notify("Please enter the OTP", "error");
    }

    setBusy(true);

    try {
      const user = await verifyLoginOtp(form.email, otp);
      notify("Login successful!");
      nav(homeFor(user.role), { replace: true });
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // Send Forgot Password OTP using email
  const sendForgotOtp = async (e) => {
    e.preventDefault();

    if (!form.email.trim()) {
      return notify("Please enter your registered email", "error");
    }

    setBusy(true);

    try {
      const result = await api("/auth/forgot-password", {
        method: "POST",
        body: { email: form.email.trim() },
      });

      notify(result.message || "OTP sent to your registered email");
      setForgotStep("verify");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // Verify Forgot Password OTP using email
  const verifyForgotOtp = async (e) => {
    e.preventDefault();

    if (!otp.trim()) {
      return notify("Please enter the OTP", "error");
    }

    setBusy(true);

    try {
      const result = await api("/auth/verify-otp", {
        method: "POST",
        body: { email: form.email.trim(), otp },
      });

      notify(result.message || "OTP verified successfully");
      setForgotStep("reset");
      setOtp("");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  // Reset Password using email
  const resetPassword = async (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      return notify("Password must be at least 8 characters", "error");
    }

    if (newPassword !== confirmPassword) {
      return notify("Passwords do not match", "error");
    }

    setBusy(true);

    try {
      const result = await api("/auth/reset-password", {
        method: "POST",
        body: {
          email: form.email.trim(),
          newPassword,
        },
      });

      notify(result.message || "Password reset successfully");

      setForgotStep("");
      setNewPassword("");
      setConfirmPassword("");
      setOtp("");
      setForm((prev) => ({
        ...prev,
        password: "",
      }));
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const goBackToLogin = () => {
    setForgotStep("");
    setOtpStep(false);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="auth-wrap">
      <form
        className="card auth-card"
        onSubmit={
          forgotStep === "request"
            ? sendForgotOtp
            : forgotStep === "verify"
              ? verifyForgotOtp
              : forgotStep === "reset"
                ? resetPassword
                : otpStep
                  ? verifyLogin
                  : submit
        }
      >
        <div className="center">
          <Logo />
        </div>

        <h1 className="center">
          {forgotStep === "request"
            ? "Forgot Password"
            : forgotStep === "verify"
              ? "Verify OTP"
              : forgotStep === "reset"
                ? "Reset Password"
                : otpStep
                  ? "Verify your email"
                  : isLogin
                    ? "Welcome back"
                    : "Create your account"}
        </h1>

        {forgotStep === "request" && (
          <>
            <p className="muted center">
              Enter your registered email address. We'll send an OTP to it.
            </p>

            <label>
              Registered Email
              <input
                type="email"
                required
                value={form.email}
                onChange={set("email")}
                placeholder="Enter your registered email"
              />
            </label>

            <button className="btn teal" disabled={busy}>
              {busy ? "Sending OTP..." : "Send OTP"}
            </button>

            <button
              type="button"
              className="btn"
              onClick={goBackToLogin}
              disabled={busy}
            >
              Back to Login
            </button>
          </>
        )}

        {forgotStep === "verify" && (
          <>
            <p className="muted center">
              Enter the OTP sent to {form.email}.
            </p>

            <label>
              Enter OTP
              <input
                required
                inputMode="numeric"
                maxLength="6"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
              />
            </label>

            <button className="btn teal" disabled={busy}>
              {busy ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => {
                setForgotStep("request");
                setOtp("");
              }}
              disabled={busy}
            >
              Back
            </button>
          </>
        )}

        {forgotStep === "reset" && (
          <>
            <p className="muted center">
              Enter your new password.
            </p>

            <label>
              New Password
              <input
                type="password"
                required
                minLength="8"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </label>

            <label>
              Confirm New Password
              <input
                type="password"
                required
                minLength="8"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </label>

            <button className="btn teal" disabled={busy}>
              {busy ? "Resetting..." : "Reset Password"}
            </button>
          </>
        )}

        {!forgotStep && otpStep && (
          <>
            <p className="muted center">
              Enter the OTP sent to your registered email address:
              <br />
              <strong>{form.email}</strong>
            </p>

            <label>
              Enter OTP
              <input
                type="text"
                inputMode="numeric"
                maxLength="6"
                required
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
              />
            </label>

            <button className="btn teal" disabled={busy}>
              {busy ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => {
                setOtpStep(false);
                setOtp("");
              }}
            >
              Back to login
            </button>
          </>
        )}

        {!forgotStep && !otpStep && (
          <>
            {!isLogin && (
              <>
                <label>
                  Full name
                  <input
                    required
                    value={form.name}
                    onChange={set("name")}
                  />
                </label>

                <label>
                  Mobile
                  <input
                    required
                    inputMode="tel"
                    value={form.mobile}
                    onChange={set("mobile")}
                  />
                </label>
              </>
            )}

            <label>
              Email
              <input
                type="email"
                required
                value={form.email}
                onChange={set("email")}
              />
            </label>

            <label>
              Password
              <input
                type="password"
                required
                value={form.password}
                onChange={set("password")}
              />
            </label>

            {isLogin && (
              <p className="muted">
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setForgotStep("request")}
                >
                  Forgot Password?
                </button>
              </p>
            )}

            {!isLogin && (
              <>
                <label>
                  I am a
                  <select value={form.role} onChange={set("role")}>
                    <option value="learner">Learner</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>

                {form.role === "admin" && (
                  <label>
                    Admin Registration Key
                    <input
                      type="password"
                      required
                      value={form.adminKey}
                      onChange={set("adminKey")}
                      placeholder="Enter admin key"
                    />
                  </label>
                )}
              </>
            )}

            <button className="btn teal" disabled={busy}>
              {busy
                ? "Please wait..."
                : isLogin
                  ? "Log in"
                  : "Sign up"}
            </button>

            <p className="muted center">
              {isLogin ? (
                <>
                  New here? <Link to="/register">Create an account</Link>
                </>
              ) : (
                <>
                  Have an account? <Link to="/login">Log in</Link>
                </>
              )}
            </p>
          </>
        )}
      </form>
    </div>
  );
}
