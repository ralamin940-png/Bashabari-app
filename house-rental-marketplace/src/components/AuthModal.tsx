import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Language, translations } from '../translations';
import { X, User as UserIcon, Shield, Phone, Mail, FileText } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
  lang: Language;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, lang }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(true);
  const [role, setRole] = useState<UserRole>('tenant');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // OTP Verification state
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpNotification, setOtpNotification] = useState('');

  const t = translations[lang];

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError(t.requiredFieldsErr);
      return;
    }

    if (isSignUp && (!name || !phone)) {
      setError(t.namePhoneErr);
      return;
    }

    // Custom realistic validation for Bangladesh phone numbers
    if (isSignUp && phone && !/^01[3-9]\d{8}$/.test(phone.replace(/[- ]/g, ''))) {
      setError(t.invalidPhoneErr);
      return;
    }

    if (isSignUp) {
      // Check if user already exists
      const registeredUsers = JSON.parse(localStorage.getItem('marketplace_registered_users') || '[]');
      if (registeredUsers.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
        setError(lang === 'en' ? 'An account with this email already exists' : 'এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা হয়েছে');
        return;
      }

      // Generate simulated OTP
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setIsVerifyingOtp(true);
      
      // Setup the notification message
      const notificationMsg = t.otpNotification.replace('{code}', code);
      setOtpNotification(notificationMsg);
      return;
    } else {
      // Sign In Logic: check registered users first
      const registeredUsers = JSON.parse(localStorage.getItem('marketplace_registered_users') || '[]');
      const foundUser = registeredUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      
      if (foundUser) {
        onAuthSuccess(foundUser);
        onClose();
        return;
      }

      // Predefined demo accounts
      if (email === 'anisur@example.com') {
        const anisur: User = {
          id: 'l1',
          name: 'Anisur Rahman',
          email: 'anisur@example.com',
          role: 'landlord',
          phone: '01712-345678',
          avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
        };
        onAuthSuccess(anisur);
        onClose();
        return;
      } else if (email === 'sabbir@example.com' || email === 'tenant@example.com') {
        const sabbir: User = {
          id: 't_demo',
          name: 'Sabbir Ahmed',
          email: email,
          role: 'tenant',
          phone: '01700-112233',
          avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        };
        onAuthSuccess(sabbir);
        onClose();
        return;
      }

      setError(lang === 'en' ? 'Invalid email or password' : 'ভুল ইমেইল বা পাসওয়ার্ড');
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (enteredOtp !== generatedOtp) {
      setError(t.invalidOtp);
      return;
    }

    // OTP Verified! Save to localStorage and authenticate
    const newUser: User = {
      id: 'u_' + Date.now(),
      name: name,
      email: email,
      role: role,
      phone: phone,
      avatarUrl: role === 'landlord'
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    };

    // Storing user private field inside list
    const userToStore = {
      ...newUser,
      password: password
    };

    const registeredUsers = JSON.parse(localStorage.getItem('marketplace_registered_users') || '[]');
    registeredUsers.push(userToStore);
    localStorage.setItem('marketplace_registered_users', JSON.stringify(registeredUsers));

    onAuthSuccess(newUser);
    onClose();

    // Reset state
    setIsVerifyingOtp(false);
    setEnteredOtp('');
    setGeneratedOtp('');
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
  };

  const handleQuickLogin = (selectedRole: UserRole) => {
    const quickUser: User = selectedRole === 'landlord' 
      ? {
          id: 'l1',
          name: 'Anisur Rahman',
          email: 'anisur@example.com',
          role: 'landlord',
          phone: '01712-345678',
          avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
        }
      : {
          id: 't_demo',
          name: 'Sabbir Ahmed',
          email: 'sabbir@example.com',
          role: 'tenant',
          phone: '01700-112233',
          avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        };

    onAuthSuccess(quickUser);
    onClose();
  };

  if (isVerifyingOtp) {
    return (
      <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-fade-in text-left">
        <div 
          id="auth-modal-container"
          className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header decoration */}
          <div className="h-2 bg-gradient-to-r from-primary-600 to-primary-500 w-full" />
          
          {/* Close button */}
          <button 
            id="btn-close-auth"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1 bg-slate-50 hover:bg-slate-100 rounded-full cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="p-6 md:p-8">
            <div className="text-center mb-6">
              <h2 id="auth-title" className="text-2xl font-bold tracking-tight text-slate-800 font-sans">
                {t.otpTitle}
              </h2>
              <p className="text-slate-500 text-sm mt-2 font-sans">
                {t.otpSentMsg.replace('{email}', email).replace('{phone}', phone)}
              </p>
            </div>

            {otpNotification && (
              <div id="otp-simulated-notification" className="mb-6 p-4 bg-amber-50 text-amber-800 rounded-xl text-xs font-semibold border border-amber-200 shadow-xs font-mono flex flex-col gap-1.5 animate-pulse">
                <span className="text-[10px] text-amber-600 uppercase tracking-wider font-bold">📲 Simulated SMS & Email Gateway:</span>
                <span>{otpNotification}</span>
              </div>
            )}

            {error && (
              <div id="auth-error-msg" className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-xs font-medium border border-red-100 font-sans">
                {error}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-slate-600 text-xs font-medium mb-1.5 font-sans">{t.otpPlaceholder}</label>
                <input
                  id="auth-input-otp"
                  type="text"
                  maxLength={6}
                  required
                  placeholder="e.g. 123456"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center tracking-widest text-xl font-bold py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-mono"
                />
              </div>

              <button
                id="otp-verify-btn"
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-colors duration-150 shadow-xs hover:shadow-md cursor-pointer font-sans"
              >
                {t.btnVerify}
              </button>

              <button
                id="otp-back-btn"
                type="button"
                onClick={() => {
                  setIsVerifyingOtp(false);
                  setError('');
                  setEnteredOtp('');
                }}
                className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-semibold py-2.5 px-4 rounded-lg text-sm transition-colors duration-150 cursor-pointer font-sans"
              >
                {t.btnChangeRegistration}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 animate-fade-in text-left">
      <div 
        id="auth-modal-container"
        className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header decoration */}
        <div className="h-2 bg-gradient-to-r from-primary-600 to-primary-500 w-full" />
        
        {/* Close button */}
        <button 
          id="btn-close-auth"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1 bg-slate-50 hover:bg-slate-100 rounded-full cursor-pointer"
        >
          <X size={18} />
        </button>

        <div className="p-6 md:p-8">
          <div className="text-center mb-6">
            <h2 id="auth-title" className="text-2xl font-bold tracking-tight text-slate-800 font-sans">
              {isSignUp ? t.createAccount : t.welcomeBack}
            </h2>
            <p className="text-slate-500 text-sm mt-1 font-sans">
              {isSignUp ? t.trustedNetwork : t.signInDesc}
            </p>
          </div>

          {error && (
            <div id="auth-error-msg" className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-xs font-medium border border-red-100 font-sans">
              {error}
            </div>
          )}

          {/* Role selector for registration */}
          {isSignUp && (
            <div className="mb-5">
              <label className="block text-slate-600 text-xs font-semibold uppercase tracking-wider mb-2 font-sans">
                {t.registerAs}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  id="role-btn-tenant"
                  type="button"
                  onClick={() => setRole('tenant')}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border font-medium text-sm transition-all duration-200 cursor-pointer font-sans ${
                    role === 'tenant'
                      ? 'border-primary-600 bg-primary-50/70 text-primary-700 shadow-xs font-bold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <UserIcon size={16} className={role === 'tenant' ? 'text-primary-600' : 'text-slate-400'} />
                  {t.tenant}
                </button>
                <button
                  id="role-btn-landlord"
                  type="button"
                  onClick={() => setRole('landlord')}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border font-medium text-sm transition-all duration-200 cursor-pointer font-sans ${
                    role === 'landlord'
                      ? 'border-primary-600 bg-primary-50/70 text-primary-700 shadow-xs font-bold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Shield size={16} className={role === 'landlord' ? 'text-primary-600' : 'text-slate-400'} />
                  {t.landlord}
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-slate-600 text-xs font-medium mb-1 font-sans">{t.fullName}</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <UserIcon size={16} />
                  </span>
                  <input
                    id="auth-input-name"
                    type="text"
                    required
                    placeholder={t.fullNamePlaceholder}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-slate-600 text-xs font-medium mb-1 font-sans">{t.emailAddress}</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Mail size={16} />
                </span>
                <input
                  id="auth-input-email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-slate-600 text-xs font-medium mb-1 font-sans">{t.phoneNumber}</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Phone size={16} />
                  </span>
                  <input
                    id="auth-input-phone"
                    type="tel"
                    required
                    placeholder="e.g., 01712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-slate-600 text-xs font-medium mb-1 font-sans">{t.password}</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <FileText size={16} />
                </span>
                <input
                  id="auth-input-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 font-sans"
                />
              </div>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-colors duration-150 shadow-xs hover:shadow-md cursor-pointer font-sans"
            >
              {isSignUp ? t.createAccount : t.signInLink}
            </button>
          </form>

          {/* Toggle Login/Sign Up */}
          <div className="mt-5 text-center text-xs text-slate-500 font-sans">
            {isSignUp ? (
              <span>
                {t.alreadyHaveAccount}{' '}
                <button
                  id="auth-toggle-to-login"
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className="text-primary-600 font-semibold hover:underline cursor-pointer"
                >
                  {t.signInLink}
                </button>
              </span>
            ) : (
              <span>
                {t.dontHaveAccount}{' '}
                <button
                  id="auth-toggle-to-signup"
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className="text-primary-600 font-semibold hover:underline cursor-pointer"
                >
                  {t.createOneLink}
                </button>
              </span>
            )}
          </div>

          {/* Quick Sandbox Login Section */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-center text-slate-400 text-[11px] uppercase tracking-wider font-semibold mb-3 font-sans">
              {t.sandboxTitle}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-quick-tenant"
                type="button"
                onClick={() => handleQuickLogin('tenant')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 border border-slate-100 hover:border-slate-200 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-700 text-xs font-semibold transition-all cursor-pointer font-sans"
              >
                <UserIcon size={12} className="text-slate-500" />
                {t.demoTenant}
              </button>
              <button
                id="btn-quick-landlord"
                type="button"
                onClick={() => handleQuickLogin('landlord')}
                className="flex items-center justify-center gap-1.5 py-2 px-3 border border-slate-100 hover:border-slate-200 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-700 text-xs font-semibold transition-all cursor-pointer font-sans"
              >
                <Shield size={12} className="text-slate-500" />
                {t.demoLandlord}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
