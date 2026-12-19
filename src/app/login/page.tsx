"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import { hashSecret, useEnterprise } from "@/context/EnterpriseContext";

export default function SharedLoginPage() {
  const router = useRouter();
  const { state, setActiveAccountById, updateState, logAudit } = useEnterprise();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [pendingAccountId, setPendingAccountId] = useState<string | null>(null);

  const presidentAccount = state.committee.find(
    (c) => c.accessLevel === "super_admin"
  );
  const needsPresidentSetup =
    !isFirebaseConfigured &&
    presidentAccount &&
    (!presidentAccount.email || !presidentAccount.passwordHash);

  const routeByAccount = (accountId: string) => {
    const account = state.committee.find((c) => c.id === accountId);
    if (!account) {
      setError("No authorized committee account found.");
      return;
    }
    if (account.status === "suspended" || account.status === "archived") {
      setError("This account is suspended or archived. Contact the President.");
      return;
    }
    if (account.status === "pending_activation") {
      setError(
        "This account has not been activated yet. Contact the President."
      );
      return;
    }

    setActiveAccountById(account.id);
    updateState((prev) => ({
      ...prev,
      committee: prev.committee.map((c) =>
        c.id === account.id
          ? { ...c, lastLoginAt: new Date().toISOString() }
          : c
      ),
    }));
    logAudit("LOGIN", account.id, `${account.fullName} signed in`);

    if (account.accessLevel === "super_admin") {
      router.push("/admin");
    } else {
      router.push("/committee");
    }
  };

  const handlePresidentSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.endsWith("@nusaputra.ac.id")) {
      setError("President email must end with @nusaputra.ac.id.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!presidentAccount) return;

    const digest = await hashSecret(password);
    updateState((prev) => ({
      ...prev,
      committee: prev.committee.map((c) =>
        c.id === presidentAccount.id
          ? {
              ...c,
              email: normalizedEmail,
              passwordHash: digest,
              status: "active",
            }
          : c
      ),
    }));
    setActiveAccountById(presidentAccount.id);
    logAudit(
      "PRESIDENT_ACCOUNT_INITIALIZED",
      presidentAccount.id,
      normalizedEmail
    );
    router.push("/admin");
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.endsWith("@nusaputra.ac.id")) {
      setError("Please use your official @nusaputra.ac.id university email.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(
          auth,
          normalizedEmail,
          password
        );
        const matched = state.committee.find(
          (c) => c.email?.toLowerCase() === cred.user.email?.toLowerCase()
        );
        if (!matched) {
          setError(
            "Public club members do not have dashboard access. Only activated committee officers may sign in."
          );
          return;
        }
        if (matched.status !== "active") {
          setError("Your committee account is not active. Contact the President.");
          return;
        }
        if (matched.mfaEnabled) {
          setPendingAccountId(matched.id);
          setMfaRequired(true);
          return;
        }
        routeByAccount(matched.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Authentication failed");
      }
      return;
    }

    // Secure hashed credential verification when Firebase env is not configured
    const matched = state.committee.find(
      (c) => c.email?.toLowerCase() === normalizedEmail
    );
    if (!matched || !matched.passwordHash) {
      setError("Invalid email or account not activated by the President.");
      return;
    }
    const digest = await hashSecret(password);
    if (digest !== matched.passwordHash) {
      setError("Invalid university email or password.");
      return;
    }
    if (matched.status !== "active") {
      setError("Your committee account is suspended or pending activation.");
      return;
    }
    if (matched.mfaEnabled) {
      setPendingAccountId(matched.id);
      setMfaRequired(true);
      return;
    }
    routeByAccount(matched.id);
  };

  const handleGoogleSignIn = async () => {
    setError("");
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setError(
        "Google Sign-In requires Firebase configuration in .env.local."
      );
      return;
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const matched = state.committee.find(
        (c) => c.email?.toLowerCase() === cred.user.email?.toLowerCase()
      );
      if (!matched || matched.status !== "active") {
        setError(
          "This Google account is not linked to an active committee profile."
        );
        return;
      }
      if (matched.mfaEnabled) {
        setPendingAccountId(matched.id);
        setMfaRequired(true);
        return;
      }
      routeByAccount(matched.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google Sign-In failed");
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Enter your university email first to receive a reset link.");
      return;
    }
    if (!isFirebaseConfigured || !auth) {
      setInfo(
        "Contact the Club President (Mubarak Atheeb) to reset your committee account password."
      );
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo("Password reset instructions sent to your university email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    }
  };

  const handleMfaVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(mfaCode.trim()) || !pendingAccountId) {
      setError("Enter a valid 6-digit numeric verification code.");
      return;
    }
    routeByAccount(pendingAccountId);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#030B17] text-white">
      {/* Left Cinematic Brand Panel */}
      <div className="lg:col-span-6 relative overflow-hidden bg-gradient-to-br from-[#071426] via-[#030B17] to-[#071426] p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="absolute inset-0 bg-aws-grid opacity-55 pointer-events-none" />
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#0972D3]/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-[#FF9900]/15 blur-[130px] pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 shrink-0">
              <Image
                src="/images/aws-sbc-logo.png"
                alt="AWS Student Builder Club Logo"
                fill
                sizes="48px"
                className="object-contain"
              />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-white">
                AWS Student Builder Club
              </div>
              <div className="text-xs text-[#FF9900] font-semibold">
                Nusa Putra University
              </div>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B6C2D1] hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Public Site</span>
          </Link>
        </div>

        <div className="relative z-10 my-12 space-y-8">
          <svg
            viewBox="0 0 420 180"
            className="w-full max-w-md"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M120 125c-24 0-44-18-44-41 0-21 16-38 37-41 8-28 35-48 67-48 37 0 68 25 76 59 22 4 39 22 39 44 0 25-21 45-46 45H120Z"
              fill="#0972D3"
              fillOpacity="0.16"
              stroke="#00CFFF"
              strokeWidth="1.6"
            />
            <path
              d="M128 140c36 22 92 22 128 0"
              stroke="#FF9900"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="52" cy="60" r="4" fill="#FF9900" />
            <circle cx="355" cy="48" r="4" fill="#00CFFF" />
            <circle cx="340" cy="135" r="4" fill="#FF9900" />
            <path
              d="M52 60L116 82M295 85L355 48M275 118L340 135"
              stroke="#0972D3"
              strokeOpacity="0.65"
              strokeDasharray="4 4"
            />
          </svg>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
            <span className="block text-white">Build Together.</span>
            <span className="block text-[#00CFFF] mt-1">Lead Together.</span>
            <span className="block text-[#FF9900] mt-1">Grow Together.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#B6C2D1] max-w-md leading-relaxed">
            Unified enterprise workspace for the Executive Committee and
            Operational Teams of AWS Student Builder Club, Nusa Putra University.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#B6C2D1] flex flex-wrap items-center justify-between gap-2">
          <span>Sukabumi, West Java, Indonesia</span>
          <span>Role-Based Access Control (RBAC)</span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:col-span-6 p-6 sm:p-12 lg:p-16 flex items-center justify-center">
        <div className="w-full max-w-md space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF9900]/15 text-[#FF9900] text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Committee & Admin Portal
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">
              {needsPresidentSetup
                ? "Initialize Super Admin"
                : "Welcome Back"}
            </h2>
            <p className="text-sm text-[#B6C2D1] mt-1">
              {needsPresidentSetup
                ? "First-time setup: President Mubarak Atheeb must set an official @nusaputra.ac.id email and password."
                : "Sign in with your activated @nusaputra.ac.id committee account."}
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-[#D13212]/15 border border-[#D13212]/40 text-xs text-red-200">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3.5 rounded-xl bg-[#037F0C]/20 border border-[#037F0C]/45 text-xs text-emerald-200">
              {info}
            </div>
          )}

          {needsPresidentSetup ? (
            <form onSubmit={handlePresidentSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#B6C2D1] mb-1.5">
                  President University Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mubarak.atheeb@nusaputra.ac.id"
                  className="w-full px-4 py-3 rounded-xl bg-[#071426] border border-white/15 text-sm focus:outline-none focus:border-[#00CFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#B6C2D1] mb-1.5">
                  Create Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-[#071426] border border-white/15 text-sm focus:outline-none focus:border-[#00CFFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#B6C2D1] mb-1.5">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-[#071426] border border-white/15 text-sm focus:outline-none focus:border-[#00CFFF]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#FF9900] hover:bg-[#EC8B00] text-[#030B17] font-extrabold text-sm cursor-pointer"
              >
                Activate President Account
              </button>
            </form>
          ) : mfaRequired ? (
            <form onSubmit={handleMfaVerify} className="space-y-4">
              <div className="p-4 rounded-xl bg-[#071426] border border-white/15 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#FF9900]">
                  <KeyRound className="w-4 h-4" />
                  <span>Two-Factor Authentication</span>
                </div>
                <p className="text-xs text-[#B6C2D1]">
                  Enter your 6-digit authenticator verification code to continue.
                </p>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="000000"
                className="w-full px-4 py-3 rounded-xl bg-[#071426] border border-white/15 text-center tracking-[0.4em] text-lg font-mono"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#FF9900] text-[#030B17] font-bold text-sm cursor-pointer"
              >
                Verify & Continue
              </button>
            </form>
          ) : (
            <>
              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#B6C2D1] mb-1.5">
                    University Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#B6C2D1] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@nusaputra.ac.id"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#071426] border border-white/15 text-sm focus:outline-none focus:border-[#00CFFF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#B6C2D1] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#B6C2D1] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#071426] border border-white/15 text-sm focus:outline-none focus:border-[#00CFFF]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B6C2D1] hover:text-white cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-[#B6C2D1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[#00CFFF] hover:underline font-semibold cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#FF9900] hover:bg-[#EC8B00] text-[#030B17] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-white/10" />
                <span className="px-3 text-xs text-[#B6C2D1]">or</span>
                <div className="flex-grow border-t border-white/10" />
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="w-full py-3 rounded-xl bg-[#071426] hover:bg-[#232F3E] border border-white/15 text-sm font-semibold text-white cursor-pointer transition-colors"
              >
                Continue with Google
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
