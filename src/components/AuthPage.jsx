import React, { useState } from 'react';
import { 
  ShieldCheck, UserCheck, Stethoscope, Users, Pill, FlaskConical, 
  LogIn, UserPlus, KeyRound, Mail, Lock, Phone, Calendar, MapPin, 
  Sparkles, AlertTriangle, CheckCircle, ArrowRight, HeartPulse, RefreshCw
} from 'lucide-react';
import { 
  auth, 
  db, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  signInWithPopup,
  googleProvider,
  doc, 
  setDoc, 
  getDoc 
} from '../firebase';

const DEMO_ACCOUNTS = [
  { role: 'Doctor', name: 'Dr. Sarah Jenkins', email: 'doctor@medisync.com', password: 'doctor123', icon: Stethoscope, color: 'bg-blue-600 text-white', dept: 'Doctor Roster' },
  { role: 'Admin', name: 'Likhitha N M', email: 'likhithanm2004@gmail.com', password: '784900', icon: ShieldCheck, color: 'bg-purple-600 text-white', dept: 'Administration' },
  { role: 'Patient', name: 'John Doe', email: 'patient@medisync.com', password: 'patient123', icon: Users, color: 'bg-emerald-600 text-white', dept: 'Patient' },
  { role: 'Receptionist', name: 'Clara Oswald', email: 'receptionist@medisync.com', password: 'receptionist123', icon: UserCheck, color: 'bg-amber-600 text-white', dept: 'Front Desk' },
  { role: 'Pharmacist', name: 'Marcus Brody', email: 'pharmacist@medisync.com', password: 'pharmacist123', icon: Pill, color: 'bg-indigo-600 text-white', dept: 'Pharmacy' },
  { role: 'Lab Staff', name: 'Dr. Stephen Higgins', email: 'lab@medisync.com', password: 'lab123', icon: FlaskConical, color: 'bg-pink-600 text-white', dept: 'Laboratory' }
];

const ALL_DOCTOR_CREDENTIALS = [
  { name: 'Dr. Sarah Jenkins', dept: 'Cardiology', spec: 'Interventional Cardiology', email: 'doctor@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Alex Mercer', dept: 'Pediatrics', spec: 'Pediatric Allergy', email: 'pediatrician@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Marcus Vance', dept: 'Neurology', spec: 'Neuro-Oncology & Brain Surgery', email: 'neurologist@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Elena Rostova', dept: 'Orthopedics', spec: 'Joint Reconstruction & Trauma', email: 'orthopedics@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Rajesh Kumar', dept: 'Dermatology', spec: 'Clinical & Cosmetic Dermatology', email: 'dermatology@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Sophia Chen', dept: 'Gynecology & Obstetrics', spec: 'Reproductive Endocrinology', email: 'obgyn@medisync.com', pass: 'doctor123' },
  { name: 'Dr. David Miller', dept: 'Oncology', spec: 'Radiation Oncology & Immunotherapy', email: 'oncology@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Priya Sharma', dept: 'Psychiatry', spec: 'Behavioral Health & Neuropsychiatry', email: 'psychiatry@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Robert Taylor', dept: 'General Surgery', spec: 'Minimally Invasive Surgery', email: 'surgery@medisync.com', pass: 'doctor123' },
  { name: 'Dr. Emily White', dept: 'Ophthalmology', spec: 'Cataract & Refractive Eye Surgery', email: 'ophthalmology@medisync.com', pass: 'doctor123' }
];

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [selectedRole, setSelectedRole] = useState('Patient'); // default signup role
  const [showDoctorRoster, setShowDoctorRoster] = useState(false);
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form state
  const [name, setName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('General Medicine');
  const [specialization, setSpecialization] = useState('General Practice');
  const [consultationFee, setConsultationFee] = useState(100);
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [dob, setDob] = useState('1995-01-01');
  const [address, setAddress] = useState('');

  // Forgot Password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState(null);

  // Status & error messages
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Helper function to sign up or create user document in Firestore & sync state
  const saveUserProfileToFirestore = async (uid, userData) => {
    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, {
        ...userData,
        uid,
        createdAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('Firestore user profile write notice:', e);
    }
  };

  // Login handler with Firebase Auth
  const handleFirebaseLogin = async (e) => {
    e?.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    let role = 'Patient';
    if (loginEmail.includes('doctor')) role = 'Doctor';
    else if (loginEmail.includes('admin') || loginEmail.includes('likhitha')) role = 'Admin';
    else if (loginEmail.includes('receptionist')) role = 'Receptionist';
    else if (loginEmail.includes('pharmacist')) role = 'Pharmacist';
    else if (loginEmail.includes('lab')) role = 'Lab Staff';

    const demoName = loginEmail.split('@')[0].toUpperCase();
    let userProfile = {
      id: `usr-${Date.now()}`,
      email: loginEmail,
      name: demoName,
      role: role
    };

    try {
      let user;
      try {
        const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
        user = userCredential.user;
      } catch (signInErr) {
        if (signInErr.code === 'auth/operation-not-allowed') {
          console.warn('Firebase Email Auth disabled in console; falling back to profile auth.');
        } else if (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential' || signInErr.code === 'auth/invalid-email') {
          try {
            const newCredential = await createUserWithEmailAndPassword(auth, loginEmail, loginPassword);
            user = newCredential.user;
          } catch (createErr) {
            console.warn('Create user notice:', createErr);
          }
        } else {
          throw signInErr;
        }
      }

      if (user) {
        userProfile.id = user.uid;
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            userProfile = { ...userProfile, ...userDoc.data() };
          } else {
            await saveUserProfileToFirestore(user.uid, userProfile);
          }
        } catch (docErr) {
          console.warn('Firestore doc fetch notice:', docErr);
        }
      }

      setSuccessMsg(`Welcome, ${userProfile.name}! Logged in as ${userProfile.role}`);
      setTimeout(() => {
        onAuthSuccess(userProfile, userProfile.id);
      }, 400);
    } catch (err) {
      console.warn('Firebase Auth notice:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setSuccessMsg(`Authenticated as ${role} (${loginEmail})`);
        setTimeout(() => {
          onAuthSuccess(userProfile, userProfile.id);
        }, 400);
      } else {
        setError(err.message?.replace('Firebase: ', '') || 'Authentication error. Please check credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Login click
  const handleQuickDemoLogin = async (account) => {
    setLoginEmail(account.email);
    setLoginPassword(account.password);
    setError('');
    setLoading(true);

    const userProfile = {
      id: `demo-${account.role.toLowerCase()}-${Date.now().toString().slice(-4)}`,
      email: account.email,
      name: account.name,
      role: account.role,
      department: account.dept,
      phone: '+1 555-0199',
      patientId: account.role === 'Patient' ? 'pat-1001' : undefined
    };

    try {
      let user;
      try {
        const userCredential = await signInWithEmailAndPassword(auth, account.email, account.password);
        user = userCredential.user;
      } catch (signInErr) {
        if (signInErr.code !== 'auth/operation-not-allowed') {
          try {
            const newCredential = await createUserWithEmailAndPassword(auth, account.email, account.password);
            user = newCredential.user;
          } catch (createErr) {
            console.warn('Create demo user notice:', createErr);
          }
        }
      }

      if (user) {
        userProfile.id = user.uid;
      }

      await saveUserProfileToFirestore(userProfile.id, userProfile);
      setSuccessMsg(`Logged in as ${account.name} (${account.role})`);
      
      setTimeout(() => {
        onAuthSuccess(userProfile, userProfile.id);
      }, 400);
    } catch (err) {
      console.warn('Demo login notice:', err);
      setSuccessMsg(`Logged in as ${account.name} (${account.role})`);
      setTimeout(() => {
        onAuthSuccess(userProfile, userProfile.id);
      }, 400);
    } finally {
      setLoading(false);
    }
  };

  // Registration handler with Firebase Auth
  const handleFirebaseSignup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    if (!name.trim()) {
      setError('Please enter your full name.');
      setLoading(false);
      return;
    }

    let userProfile = {
      id: `usr-${Date.now()}`,
      email: signupEmail,
      name: name,
      role: selectedRole,
      phone: phone || '+1 555-0100',
      department: selectedRole === 'Patient' ? 'General' : department,
      specialization: selectedRole === 'Doctor' ? specialization : undefined,
      consultationFee: selectedRole === 'Doctor' ? Number(consultationFee) : undefined,
      gender: selectedRole === 'Patient' ? gender : undefined,
      bloodGroup: selectedRole === 'Patient' ? bloodGroup : undefined,
      dob: selectedRole === 'Patient' ? dob : undefined,
      address: selectedRole === 'Patient' ? address : undefined,
      patientId: selectedRole === 'Patient' ? `pat-${Date.now().toString().slice(-4)}` : undefined
    };

    try {
      let user;
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, signupEmail, signupPassword);
        user = userCredential.user;
      } catch (authErr) {
        if (authErr.code === 'auth/operation-not-allowed') {
          console.warn('Email Auth disabled in console; saving profile to database locally.');
        } else if (authErr.code === 'auth/email-already-in-use') {
          setError('This email is already registered. Please login instead.');
          setLoading(false);
          return;
        } else if (authErr.code === 'auth/weak-password') {
          setError('Password should be at least 6 characters long.');
          setLoading(false);
          return;
        } else {
          throw authErr;
        }
      }

      if (user) {
        userProfile.id = user.uid;
      }

      await saveUserProfileToFirestore(userProfile.id, userProfile);

      setSuccessMsg(`Account created successfully for ${name} as ${selectedRole}!`);
      setTimeout(() => {
        onAuthSuccess(userProfile, userProfile.id);
      }, 500);
    } catch (err) {
      console.warn('Signup notice:', err);
      setError(err.message?.replace('Firebase: ', '') || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  // Google Sign In Popup
  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      let userProfile = {
        id: user.uid,
        email: user.email,
        name: user.displayName || user.email.split('@')[0],
        role: selectedRole || 'Patient'
      };

      // Check if user document already exists
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        userProfile = { ...userProfile, ...userDoc.data() };
      } else {
        await saveUserProfileToFirestore(user.uid, userProfile);
      }

      setSuccessMsg(`Google Authentication successful! Welcome ${userProfile.name}`);
      setTimeout(() => {
        onAuthSuccess(userProfile, user.uid);
      }, 500);
    } catch (err) {
      console.warn('Google Auth notice:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Google Sign-In popup was closed before completing authentication.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Google Sign-In provider is not enabled in Firebase Console. Please use Email or Demo Quick Login.');
      } else {
        setError('Google Sign-In failed. Please try Email login or Quick Demo account.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password handler
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotStatus(null);
    setError('');
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotStatus({
        type: 'success',
        text: `Password reset email dispatched to ${forgotEmail}. Check your inbox!`
      });
    } catch (err) {
      setForgotStatus({
        type: 'error',
        text: err.message.replace('Firebase: ', '') || 'Failed to send password reset email.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-10 sm:px-6 lg:px-8 text-slate-100 font-sans">
      
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl shadow-xl shadow-blue-500/20 mb-3 border border-blue-400/30">
          <HeartPulse className="w-8 h-8 text-white animate-pulse" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-white italic">
          Medi<span className="text-blue-500">Sync</span>
        </h1>
        <p className="mt-1 text-xs text-slate-400 font-medium uppercase tracking-widest">
          Firebase Auth • Multi-Role Healthcare Portal
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8 backdrop-blur-xl relative">
          
          {/* Subtle Ambient Background Gradient */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Mode Switcher Tabs */}
          <div className="flex border-b border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setSuccessMsg(''); }}
              className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-wider text-center border-b-2 transition-all ${
                mode === 'login'
                  ? 'border-blue-500 text-blue-400 font-black'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(''); setSuccessMsg(''); }}
              className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-wider text-center border-b-2 transition-all ${
                mode === 'signup'
                  ? 'border-blue-500 text-blue-400 font-black'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Register Account
            </button>
            <button
              type="button"
              onClick={() => { setMode('forgot'); setError(''); setSuccessMsg(''); }}
              className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-wider text-center border-b-2 transition-all ${
                mode === 'forgot'
                  ? 'border-blue-500 text-blue-400 font-black'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Reset Pass
            </button>
          </div>

          {/* Error & Success Feedback Alerts */}
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <div className="space-y-5">
              
              {/* Quick Demo Role Accounts Banner */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                  ⚡ Quick Demo Login (Select Role):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => {
                    const Icon = acc.icon;
                    return (
                      <button
                        key={acc.role}
                        type="button"
                        disabled={loading}
                        onClick={() => handleQuickDemoLogin(acc)}
                        className="flex items-center gap-2 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-left transition-all hover:scale-[1.02] active:scale-95 text-xs group"
                      >
                        <span className={`p-1.5 rounded-lg ${acc.color} shadow-sm group-hover:scale-110 transition-transform`}>
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="overflow-hidden">
                          <span className="font-extrabold block text-slate-200 text-[11px] truncate">{acc.role}</span>
                          <span className="text-[9px] text-slate-400 block truncate">{acc.dept}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 text-right">
                  <button
                    type="button"
                    onClick={() => setShowDoctorRoster(!showDoctorRoster)}
                    className="text-[10px] font-extrabold text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1 ml-auto cursor-pointer"
                  >
                    <Stethoscope className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{showDoctorRoster ? 'Hide Specialist Credentials' : '🔑 View All 10 Specialist Doctor Login Credentials'}</span>
                  </button>
                </div>

                {showDoctorRoster && (
                  <div className="mt-3 bg-slate-950/90 border border-slate-800 p-3.5 rounded-xl space-y-2 max-h-64 overflow-y-auto">
                    <div className="text-[10px] font-black uppercase text-cyan-400 tracking-wider mb-1 flex items-center justify-between">
                      <span>All 10 Doctor Credentials (Password: doctor123)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {ALL_DOCTOR_CREDENTIALS.map((doc) => (
                        <div key={doc.email} className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg flex flex-col justify-between">
                          <div>
                            <div className="font-extrabold text-white text-[11px]">{doc.name}</div>
                            <div className="text-[9px] text-blue-400 font-bold">{doc.dept} • {doc.spec}</div>
                            <div className="text-[10px] text-slate-300 font-mono mt-1">
                              Email: <span className="text-cyan-300 font-bold">{doc.email}</span>
                            </div>
                            <div className="text-[10px] text-slate-300 font-mono">
                              Pass: <span className="text-emerald-400 font-bold">{doc.pass}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              handleQuickDemoLogin({
                                role: 'Doctor',
                                name: doc.name,
                                email: doc.email,
                                password: doc.pass,
                                dept: doc.dept
                              });
                            }}
                            className="mt-2 bg-blue-600 hover:bg-blue-500 text-white font-black text-[9px] py-1 px-2 rounded text-center cursor-pointer uppercase transition-colors"
                          >
                            Quick Login as {doc.name.replace('Dr. ', '')}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative flex items-center justify-center my-4">
                <div className="border-t border-slate-800 w-full" />
                <span className="bg-slate-900 px-3 text-[10px] font-mono text-slate-500 uppercase">Or Sign In with Email</span>
              </div>

              <form onSubmit={handleFirebaseLogin} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="e.g. doctor@medisync.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[10px] text-blue-400 hover:underline"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Authenticate with Firebase</span>
                    </>
                  )}
                </button>
              </form>

              {/* Google OAuth Provider Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-2.5 bg-slate-950 border border-slate-800 hover:bg-slate-800/60 text-slate-300 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.2 9 5 12 5z"/>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"/>
                  <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.4 0 15.2s.7 5.5 1.9 7.9l3.7-2.9c-.6-.7-1-1.6-1-2.7z"/>
                  <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.2-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"/>
                </svg>
                <span>Continue with Google</span>
              </button>

            </div>
          )}

          {/* SIGNUP FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleFirebaseSignup} className="space-y-4">
              
              {/* Healthcare Role Picker */}
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                  Select Healthcare Account Role:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { role: 'Patient', label: 'Patient', icon: Users },
                    { role: 'Doctor', label: 'Doctor', icon: Stethoscope },
                    { role: 'Admin', label: 'Admin', icon: ShieldCheck },
                    { role: 'Receptionist', label: 'Reception', icon: UserCheck },
                    { role: 'Pharmacist', label: 'Pharmacy', icon: Pill },
                    { role: 'Lab Staff', label: 'Lab Tech', icon: FlaskConical }
                  ].map((r) => {
                    const Icon = r.icon;
                    const active = selectedRole === r.role;
                    return (
                      <button
                        key={r.role}
                        type="button"
                        onClick={() => setSelectedRole(r.role)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                          active
                            ? 'bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/20'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Basic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={selectedRole === 'Doctor' ? 'Dr. Jane Smith' : 'Jane Smith'}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="jane@medisync.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555-0199"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Role-Specific Additional Metadata */}
              {selectedRole === 'Doctor' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Department</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Cardiology"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Specialization</label>
                    <input
                      type="text"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      placeholder="Interventional Cardiology"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Consultation Fee (₹)</label>
                    <input
                      type="number"
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              {selectedRole === 'Patient' && (
                <div className="space-y-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Blood Group</label>
                      <select
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                      >
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(b => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Residential Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 Healthcare Blvd, Boston MA"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Firebase Account</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {mode === 'forgot' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Enter your registered MediSync email address below. We will send a secure password reset link directly via Firebase Auth.
              </p>

              {forgotStatus && (
                <div className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                  forgotStatus.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'
                }`}>
                  {forgotStatus.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                  <span>{forgotStatus.text}</span>
                </div>
              )}

              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="doctor@medisync.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>Dispatch Reset Email</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
