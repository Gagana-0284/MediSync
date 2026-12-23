import React, { useState, useEffect } from 'react';
import { QrReader } from 'react-qr-reader';
import { 
  Users, UserCheck, Calendar, Activity, Pill, FlaskConical, BarChart3, 
  FileText, ShieldCheck, HelpCircle, Bell, Search, Filter, RefreshCw, 
  Download, Sparkles, LogIn, LogOut, Check, X, Plus, IndianRupee, Clock, 
  QrCode, AlertTriangle, Printer, Layers, HeartPulse, MessageSquare,
  Upload, Camera, Image, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import DoctorDashboard from './components/DoctorDashboard';
import AdminDashboard from './components/AdminDashboard';
import PatientDashboard from './components/PatientDashboard';
import AuthPage from './components/AuthPage';
import ShellNavigation from './components/ShellNavigation';
import { auth, firebaseSignOut, onAuthStateChanged, doc, getDoc, db } from './firebase';

const clinicalPortraits = [
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300&h=300",
  "https://images.unsplash.com/photo-1605684954278-9f0443685896?auto=format&fit=crop&q=80&w=300&h=300"
];

export default function App() {
  // Authentication State
  const [token, setToken] = useState(localStorage.getItem('medisync_token'));
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('medisync_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [otpRequired, setOtpRequired] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState('');

  // Patient Register & Login State
  const [loginMode, setLoginMode] = useState('clinical');
  const [patientSubMode, setPatientSubMode] = useState('login');
  
  // Patient Registration fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDob, setRegDob] = useState('1995-01-01');
  const [regGender, setRegGender] = useState('Male');
  const [regBloodGroup, setRegBloodGroup] = useState('O+');
  const [regAddress, setRegAddress] = useState('');

  // Hospital Database State
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [staffList, setStaffList] = useState([]);
  
  // Real-time direct messages & toasts states
  const [messages, setMessages] = useState([]);
  const [activeChatUserId, setActiveChatUserId] = useState(null);
  const [newMessageContent, setNewMessageContent] = useState('');
  const [toast, setToast] = useState(null);

  // Billing receipt modal state
  const [selectedReceiptBill, setSelectedReceiptBill] = useState(null);

  // UI State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOption, setFilterOption] = useState('All');
  const [loading, setLoading] = useState(false);
  
  // Spring Boot microservice simulated outputs
  const [springReportText, setSpringReportText] = useState(null);
  const [springReportType, setSpringReportType] = useState('');
  const [aiSummary, setAiSummary] = useState(null);
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [springAnalytics, setSpringAnalytics] = useState(null);

  // New item creation models
  const [newAppt, setNewAppt] = useState({ doctorId: '', dateTime: '', reason: '', type: 'online' });
  const [newPatient, setNewPatient] = useState({ name: '', email: '', phone: '', dob: '', gender: 'Male', bloodGroup: 'O+', address: '' });
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newRxMeds, setNewRxMeds] = useState([]);
  const [newRxMedInput, setNewRxMedInput] = useState({ name: '', dosage: '', frequency: '', duration: '' });
  const [newRxNotes, setNewRxNotes] = useState('');
  const [newMed, setNewMed] = useState({ name: '', genericName: '', category: 'Antibiotics', price: 0, stock: 100, minStockLevel: 20, expiryDate: '' });
  const [newLabResult, setNewLabResult] = useState('');
  const [newBillItems, setNewBillItems] = useState([]);
  const [newBillItemInput, setNewBillItemInput] = useState({ description: '', amount: 0 });
  const [newReminder, setNewReminder] = useState({ medicineName: '', dosage: '', time: '08:00 AM', frequency: 'Daily' });

  // QR Reader Scanner State
  const [isQrScanning, setIsQrScanning] = useState(false);
  const [scannedPatient, setScannedPatient] = useState(null);
  const [qrError, setQrError] = useState(null);
  const [isCameraConnected, setIsCameraConnected] = useState(true);

  // Computed Camera State based on isQrScanning and hardware connection state
  const cameraState = !isCameraConnected 
    ? 'offline' 
    : isQrScanning 
    ? 'active' 
    : 'standby';

  // Staff Editing State
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffFilter, setStaffFilter] = useState('All');

  const handleQrScanSuccess = (data) => {
    if (!data) return;
    
    const match = patients.find(p => 
      p.qrCodeData?.toLowerCase() === data.trim().toLowerCase() || 
      p.id.toLowerCase() === data.trim().toLowerCase() ||
      p.email.toLowerCase() === data.trim().toLowerCase()
    );

    if (match) {
      setScannedPatient(match);
      setQrError(null);
      setIsQrScanning(false);
      setSearchTerm(match.name);
    } else {
      setQrError(`Patient with MediSync QR ID "${data}" not found in registries.`);
    }
  };

  const handleUpdateStaff = async (updatedUser) => {
    try {
      const res = await fetch(`/api/staff/${updatedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
      });
      if (!res.ok) throw new Error('Failed to update staff shift');
      const updated = await res.json();
      
      // Update local state
      setStaffList(prev => prev.map(s => s.id === updated.id ? updated : s));
      
      // Show dynamic notification / toast
      setToast({
        id: `toast-${Date.now()}`,
        message: `Successfully updated ${updated.name}'s details and assigned shift to: ${updated.shift || 'Regular Duty'}.`,
        type: 'system'
      });
      
      setEditingStaff(null);
      refreshAllData();
    } catch (err) {
      console.error('Error updating staff member:', err);
    }
  };

  // Load All Hospital Data from API
  const refreshAllData = async () => {
    setLoading(true);
    try {
      const [pRes, dRes, dpRes, aRes, prRes, mRes, lRes, bRes, payRes, logRes, nRes, sRes, msgRes] = await Promise.all([
        fetch('/api/patients').then(r => r.json()),
        fetch('/api/doctors').then(r => r.json()),
        fetch('/api/departments').then(r => r.json()),
        fetch('/api/appointments').then(r => r.json()),
        fetch('/api/prescriptions').then(r => r.json()),
        fetch('/api/medicines').then(r => r.json()),
        fetch('/api/lab-reports').then(r => r.json()),
        fetch('/api/bills').then(r => r.json()),
        fetch('/api/payments').then(r => r.json()),
        fetch('/api/audit-logs').then(r => r.json()),
        fetch('/api/notifications').then(r => r.json()),
        fetch('/api/staff').then(r => r.json()),
        fetch('/api/messages').then(r => r.json()).catch(() => []),
      ]);

      setPatients(pRes);
      setDoctors(dRes);
      setDepartments(dpRes);
      setAppointments(aRes);
      setPrescriptions(prRes);
      setMedicines(mRes);
      setLabReports(lRes);
      setBills(bRes);
      setPayments(payRes);
      setAuditLogs(logRes);
      setNotifications(nRes);
      setStaffList(sRes);
      setMessages(msgRes || []);

      // Also trigger Spring Boot microservice general analytics preview
      fetch('/api/spring-boot/analytics/summary')
        .then(res => res.json())
        .then(data => setSpringAnalytics(data))
        .catch(err => console.error(err));

    } catch (e) {
      console.error('Error fetching clinical dataset:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, [token]);

  // Firebase Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const profile = { id: firebaseUser.uid, ...userDoc.data() };
            setCurrentUser(profile);
            setToken(firebaseUser.uid);
            localStorage.setItem('medisync_token', firebaseUser.uid);
            localStorage.setItem('medisync_user', JSON.stringify(profile));
            return;
          }
        } catch (e) {
          console.warn('Firestore doc fetch notice:', e);
        }

        let role = 'Patient';
        const em = firebaseUser.email || '';
        if (em.includes('doctor')) role = 'Doctor';
        else if (em.includes('admin') || em.includes('likhitha')) role = 'Admin';
        else if (em.includes('receptionist')) role = 'Receptionist';
        else if (em.includes('pharmacist')) role = 'Pharmacist';
        else if (em.includes('lab')) role = 'Lab Staff';

        const profile = {
          id: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || em.split('@')[0],
          role: role
        };
        setCurrentUser(profile);
        setToken(firebaseUser.uid);
        localStorage.setItem('medisync_token', firebaseUser.uid);
        localStorage.setItem('medisync_user', JSON.stringify(profile));
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time WebSocket connection and listener
  useEffect(() => {
    if (!token || !currentUser) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    let socket = null;
    let reconnectTimeout = null;

    function connect() {
      console.log('Attempting WebSocket connection to:', wsUrl);
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        console.log('Connected to MediSync WebSocket Server');
        socket?.send(JSON.stringify({ type: 'register', userId: currentUser.id }));
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'notification') {
            setNotifications(prev => {
              if (prev.some(n => n.id === data.notification.id)) return prev;
              return [data.notification, ...prev];
            });
            setToast(data.notification);
            
            setTimeout(() => {
              setToast(prev => prev?.id === data.notification.id ? null : prev);
            }, 6000);

            refreshAllData();
          } else if (data.type === 'message') {
            setMessages(prev => {
              if (prev.some(m => m.id === data.message.id)) return prev;
              return [...prev, data.message];
            });
            refreshAllData();
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };

      socket.onclose = () => {
        console.log('WebSocket connection closed. Reconnecting in 3s...');
        reconnectTimeout = setTimeout(connect, 3000);
      };

      socket.onerror = (err) => {
        console.error('WebSocket error:', err);
        socket?.close();
      };
    }

    connect();

    return () => {
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, [token, currentUser]);

  // Retrieve eligible chat partners
  const getChatPartners = () => {
    if (!currentUser) return [];
    const list = [];
    
    doctors.forEach(d => {
      if (d.email !== currentUser.email) {
        list.push({ id: d.id, name: d.name, role: 'Doctor', details: d.specialization });
      }
    });

    patients.forEach(p => {
      if (p.email !== currentUser.email) {
        list.push({ id: p.id, name: p.name, role: 'Patient', details: `Blood group: ${p.bloodGroup}` });
      }
    });

    staffList.forEach(s => {
      if (s.email !== currentUser.email) {
        list.push({ id: s.id, name: s.name, role: s.role, details: s.department });
      }
    });

    if (currentUser.id !== 'usr-admin' && !list.some(x => x.id === 'usr-admin')) {
      list.push({ id: 'usr-admin', name: 'Dr. Elizabeth Vance', role: 'Admin', details: 'Administration Desk' });
    }

    return list.filter(item => item.id !== currentUser.id);
  };

  // Submit secure direct message to backend
  const sendMessage = async (receiverId, content) => {
    if (!content.trim() || !currentUser) return;
    const partner = getChatPartners().find(p => p.id === receiverId);
    const receiverName = partner ? partner.name : 'Medical Provider';

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          senderName: currentUser.name,
          receiverId,
          receiverName,
          content
        })
      });

      if (response.ok) {
        const newMessage = await response.json();
        setMessages(prev => [...prev, newMessage]);
        setNewMessageContent('');
        refreshAllData();
      }
    } catch (err) {
      console.error('Error dispatching secure message:', err);
    }
  };

  const handlePresetLogin = (email, pass) => {
    setLoginEmail(email);
    setLoginPassword(pass);
    setOtpRequired(false);
  };

  const handlePatientRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          role: 'Patient',
          phone: regPhone
        })
      });
      const data = await response.json();
      if (!response.ok) {
        setAuthError(data.error || 'Registration failed.');
        return;
      }

      const registeredUser = data.user;
      const patientId = registeredUser?.patientId;
      if (patientId) {
        await fetch(`/api/patients/${patientId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dob: regDob,
            gender: regGender,
            bloodGroup: regBloodGroup,
            address: regAddress
          })
        });
      }

      setToken(data.token);
      setCurrentUser(registeredUser);
      localStorage.setItem('medisync_token', data.token);
      localStorage.setItem('medisync_user', JSON.stringify(registeredUser));
      
      setRegName('');
      setRegEmail('');
      setRegPassword('');
      setRegPhone('');
      setRegDob('1995-01-01');
      setRegGender('Male');
      setRegBloodGroup('O+');
      setRegAddress('');
      refreshAllData();
    } catch (err) {
      setAuthError('Server communication offline.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await response.json();
      if (!response.ok) {
        setAuthError(data.error || 'Login failed.');
        return;
      }

      if (data.otpRequired && !otpRequired) {
        setOtpRequired(true);
        setOtpCode(data.otpCode);
        return;
      }

      if (otpRequired && loginOtp !== otpCode) {
        setAuthError('Invalid email verification OTP.');
        return;
      }

      setToken(data.token);
      setCurrentUser(data.user);
      localStorage.setItem('medisync_token', data.token);
      localStorage.setItem('medisync_user', JSON.stringify(data.user));
      setOtpRequired(false);
      setLoginOtp('');
    } catch (err) {
      setAuthError('Server communication offline.');
    }
  };

  const handleLogout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.warn('Firebase signout notice:', e);
    }
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem('medisync_token');
    localStorage.removeItem('medisync_user');
    setSpringReportText(null);
    setAiSummary(null);
    setActiveTab('dashboard');
  };

  const handleForgotPass = async (e) => {
    e.preventDefault();
    setForgotStatus('');
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await response.json();
      if (response.ok) {
        setForgotStatus(`Reset code "${data.code}" dispatched successfully.`);
      } else {
        setForgotStatus(data.error || 'No registered account found.');
      }
    } catch {
      setForgotStatus('Error request dispatching.');
    }
  };

  const triggerPdfReport = async (type, id) => {
    setSpringReportType(type);
    try {
      const url = `/api/spring-boot/report/pdf?type=${type}${id ? `&id=${id}` : ''}`;
      const text = await fetch(url).then(res => res.text());
      setSpringReportText(text);
    } catch {
      setSpringReportText('Failed to compile Spring Boot PDF.');
    }
  };

  const triggerExcelDownload = (category) => {
    const link = document.createElement('a');
    link.href = `/api/spring-boot/report/excel?category=${category}`;
    link.download = `medisync_${category}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const triggerAiSummary = async (patientId) => {
    setAiSummaryLoading(true);
    setAiSummary(null);
    try {
      const data = await fetch(`/api/spring-boot/patient/summary/${patientId}`).then(res => res.json());
      setAiSummary(data.summary);
    } catch {
      setAiSummary('Error triggering clinical diagnostic AI summarizer.');
    } finally {
      setAiSummaryLoading(false);
    }
  };

  const submitAppointment = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const patRecord = patients.find(p => p.email === currentUser.email);
    const docRecord = doctors.find(d => d.id === newAppt.doctorId);
    if (!patRecord || !docRecord) return;

    await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientId: patRecord.id,
        patientName: patRecord.name,
        doctorId: docRecord.id,
        doctorName: docRecord.name,
        dateTime: newAppt.dateTime,
        reason: newAppt.reason,
        type: newAppt.type,
        status: 'pending'
      })
    });
    setNewAppt({ doctorId: '', dateTime: '', reason: '', type: 'online' });
    refreshAllData();
  };

  const registerPatientWalkIn = async (e) => {
    e.preventDefault();
    await fetch('/api/patients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPatient)
    });
    setNewPatient({ name: '', email: '', phone: '', dob: '', gender: 'Male', bloodGroup: 'O+', address: '' });
    refreshAllData();
  };

  const setAppointmentStatus = async (id, status) => {
    await fetch(`/api/appointments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    refreshAllData();
  };

  const dispensePrescription = async (rxId) => {
    const rx = prescriptions.find(r => r.id === rxId);
    if (!rx) return;
    const updatedMeds = rx.medicines.map(m => ({ ...m, status: 'dispensed' }));
    
    for (const med of rx.medicines) {
      const match = medicines.find(m => m.name.toLowerCase().includes(med.name.toLowerCase()));
      if (match) {
        await fetch(`/api/medicines/${match.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stock: Math.max(0, match.stock - 1) })
        });
      }
    }

    rx.medicines = updatedMeds;
    alert('Medicines checked and successfully dispensed to patient.');
    refreshAllData();
  };

  const addNewMedicine = async (e) => {
    e.preventDefault();
    await fetch('/api/medicines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newMed)
    });
    setNewMed({ name: '', genericName: '', category: 'Antibiotics', price: 0, stock: 100, minStockLevel: 20, expiryDate: '' });
    refreshAllData();
  };

  const updateLabReportResult = async (reportId) => {
    await fetch(`/api/lab-reports/${reportId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'completed',
        result: newLabResult,
        uploadedBy: currentUser?.name || 'Lab Specialist'
      })
    });
    setNewLabResult('');
    refreshAllData();
  };

  const makeOnlinePayment = async (billId) => {
    const bill = bills.find(b => b.id === billId);
    if (!bill) return;

    await fetch('/api/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        billId: bill.id,
        patientId: bill.patientId,
        patientName: bill.patientName,
        amount: bill.totalAmount,
        paymentMethod: 'card',
        transactionId: `TXN-ONL-${Math.floor(10000000 + Math.random() * 90000000)}`,
        status: 'success'
      })
    });
    refreshAllData();
    alert('Online Payment transaction successful! Invoice set to paid.');
  };

  const addPatientMedicineReminder = async (patientId, e) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return;

    const reminderId = `rem-${Date.now()}`;
    const updatedReminders = [...patient.reminders, { ...newReminder, id: reminderId, isActive: true }];

    await fetch(`/api/patients/${patientId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reminders: updatedReminders })
    });

    setNewReminder({ medicineName: '', dosage: '', time: '08:00 AM', frequency: 'Daily' });
    refreshAllData();
  };

  const searchMatch = (val) => {
    if (!val) return false;
    return val.toLowerCase().includes(searchTerm.toLowerCase());
  };

  const renderPatientQR = (qrString) => {
    return (
      <div className="border border-slate-200 bg-slate-50 p-2 rounded-lg inline-block shadow-inner flex flex-col items-center">
        <div className="grid grid-cols-6 gap-0.5 w-24 h-24 bg-white p-1 border border-slate-300">
          {[...Array(36)].map((_, i) => {
            const isFilled = (i * 7 + qrString.charCodeAt(i % qrString.length)) % 3 === 0 || i % 5 === 0 || i < 6 || i > 30;
            return (
              <div 
                key={i} 
                className={`w-full h-full ${isFilled ? 'bg-slate-900' : 'bg-white'}`} 
              />
            );
          })}
        </div>
        <div className="text-[9px] font-mono mt-1 text-slate-500">{qrString}</div>
      </div>
    );
  };

  // Render Login state
  if (!token || !currentUser) {
    return (
      <AuthPage 
        onAuthSuccess={(userProfile, userToken) => {
          setCurrentUser(userProfile);
          setToken(userToken);
          localStorage.setItem('medisync_token', userToken);
          localStorage.setItem('medisync_user', JSON.stringify(userProfile));
        }} 
      />
    );
  }

  return (
    <ShellNavigation
      currentUser={currentUser}
      onLogout={handleLogout}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      toast={toast}
      setToast={setToast}
      doctors={doctors}
      patients={patients}
      departments={departments}
      appointments={appointments}
      prescriptions={prescriptions}
      medicines={medicines}
      labReports={labReports}
      bills={bills}
      payments={payments}
      auditLogs={auditLogs}
      staffList={staffList}
      messages={messages}
      notifications={notifications}
      springAnalytics={springAnalytics}
      refreshAllData={refreshAllData}
      setAppointmentStatus={setAppointmentStatus}
      triggerAiSummary={triggerAiSummary}
      aiSummary={aiSummary}
      aiSummaryLoading={aiSummaryLoading}
      triggerExcelDownload={triggerExcelDownload}
      isQrScanning={isQrScanning}
      setIsQrScanning={setIsQrScanning}
      cameraState={cameraState}
      isCameraConnected={isCameraConnected}
      handleQrScanSuccess={handleQrScanSuccess}
      scannedPatient={scannedPatient}
      qrError={qrError}
    >
          {/* Patients Tab */}
          {activeTab === 'patients' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Electronic Health Records (EHR) Patient Directory</h2>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Patient Name</th>
                      <th className="px-5 py-3">Contact</th>
                      <th className="px-5 py-3">DOB & Gender</th>
                      <th className="px-5 py-3">Blood Group</th>
                      <th className="px-5 py-3">Digital QR Tag</th>
                      <th className="px-5 py-3 text-right">Medical History</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {patients.filter(p => searchMatch(p.name) || searchMatch(p.email) || searchMatch(p.bloodGroup)).map(patient => (
                      <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-slate-800">{patient.name}</td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{patient.email}<br />{patient.phone}</td>
                        <td className="px-5 py-3.5">{patient.dob} ({patient.gender})</td>
                        <td className="px-5 py-3.5 font-bold text-red-600">{patient.bloodGroup}</td>
                        <td className="px-5 py-3.5">{renderPatientQR(patient.qrCodeData)}</td>
                        <td className="px-5 py-3.5 text-right font-medium text-slate-600">
                          {patient.medicalHistory.join(', ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Doctors Tab */}
          {activeTab === 'doctors' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Clinical Staff & Doctor Roster</h2>
              <div className="grid grid-cols-3 gap-6">
                {doctors.map((doc, idx) => (
                  <div key={doc.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center gap-4">
                      <img 
                        src={clinicalPortraits[idx % clinicalPortraits.length]} 
                        alt={doc.name} 
                        className="w-14 h-14 rounded-full object-cover border-2 border-blue-500 shadow-sm"
                      />
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm">{doc.name}</h3>
                        <p className="text-xs text-blue-600 font-bold">{doc.specialization}</p>
                        <span className="text-[10px] text-slate-400 font-mono">{doc.department}</span>
                      </div>
                    </div>
                    <div className="text-[11px] space-y-1 bg-slate-50 p-3 rounded-lg text-slate-600">
                      <div>Consultation Fee: <strong className="text-slate-900">₹{doc.consultationFee}</strong></div>
                      <div>Duty Schedule: {doc.availableDays.join(', ')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Appointments Tab */}
          {activeTab === 'appointments' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Appointments Management Ledger</h2>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-5 py-3">Assigned Doctor</th>
                      <th className="px-5 py-3">Date/Time</th>
                      <th className="px-5 py-3">Reason</th>
                      <th className="px-5 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {appointments.map(a => (
                      <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-slate-800">{a.patientName}</td>
                        <td className="px-5 py-3.5 font-semibold text-blue-600">{a.doctorName}</td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{a.dateTime.replace('T', ' ')}</td>
                        <td className="px-5 py-3.5 italic text-slate-600">"{a.reason}"</td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${
                            a.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                            a.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                            a.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Prescriptions Tab */}
          {activeTab === 'prescriptions' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Digital Prescriptions Registry</h2>
              <div className="space-y-4">
                {prescriptions.map(rx => (
                  <div key={rx.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                      <div>
                        <span className="font-mono text-[10px] text-slate-400">Rx ID: {rx.id}</span>
                        <h3 className="font-extrabold text-slate-800 text-sm">Patient: {rx.patientName}</h3>
                      </div>
                      <span className="text-xs text-slate-500 font-mono">Issued by: {rx.doctorName} on {rx.date}</span>
                    </div>
                    <div className="text-xs text-slate-700">Diagnosis: <strong>{rx.diagnosis}</strong></div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Prescribed Medications:</span>
                      <div className="grid grid-cols-2 gap-2">
                        {rx.medicines.map((m, idx) => (
                          <div key={idx} className="bg-slate-50 p-2 rounded border border-slate-100 text-xs flex justify-between items-center">
                            <span><strong>{m.name}</strong> - {m.dosage} ({m.frequency})</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${m.status === 'dispensed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                              {m.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {currentUser.role === 'Pharmacist' && (
                      <button 
                        onClick={() => dispensePrescription(rx.id)}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-1.5 px-3 rounded uppercase"
                      >
                        Dispense Medicine
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pharmacy & Stock Tab */}
          {activeTab === 'pharmacy' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Pharmacy Drug Inventory</h2>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Medicine Name</th>
                      <th className="px-5 py-3">Generic / Category</th>
                      <th className="px-5 py-3">Price</th>
                      <th className="px-5 py-3">Stock Level</th>
                      <th className="px-5 py-3">Expiry Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {medicines.map(m => (
                      <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-slate-800">{m.name}</td>
                        <td className="px-5 py-3.5 text-slate-500">{m.genericName} ({m.category})</td>
                        <td className="px-5 py-3.5 font-mono text-emerald-600 font-bold">₹{m.price}</td>
                        <td className="px-5 py-3.5">
                          <span className={`font-mono font-bold ${m.stock < m.minStockLevel ? 'text-red-600' : 'text-slate-800'}`}>
                            {m.stock} units
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{m.expiryDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Lab Diagnostics Tab */}
          {activeTab === 'lab' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Laboratory Workups & Test Results</h2>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-5 py-3">Diagnostic Test</th>
                      <th className="px-5 py-3">Requested By</th>
                      <th className="px-5 py-3">Test Date</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {labReports.map(lab => (
                      <tr key={lab.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-slate-800">{lab.patientName}</td>
                        <td className="px-5 py-3.5 font-bold text-indigo-600">{lab.testName}</td>
                        <td className="px-5 py-3.5 text-slate-500">{lab.requestedBy}</td>
                        <td className="px-5 py-3.5 font-mono">{lab.testDate}</td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${lab.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {lab.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Billing Tab */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Invoices & Financial Ledger</h2>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Invoice ID</th>
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-5 py-3">Total Amount</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3 text-center">Payment Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {bills.map(bill => (
                      <tr key={bill.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5 font-mono text-slate-400">{bill.id}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-800">{bill.patientName}</td>
                        <td className="px-5 py-3.5 font-mono text-emerald-600 font-black">₹{bill.totalAmount.toFixed(2)}</td>
                        <td className="px-5 py-3.5 font-mono text-slate-500">{bill.date}</td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase ${bill.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                            {bill.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {bill.status === 'unpaid' && (
                            <button 
                              onClick={() => makeOnlinePayment(bill.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded text-[10px] uppercase"
                            >
                              Pay Invoice
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Messaging Tab */}
          {activeTab === 'messages' && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm h-[600px] flex overflow-hidden">
              <div className="w-72 border-r border-slate-200 bg-slate-50 flex flex-col">
                <div className="p-4 border-b border-slate-200 font-extrabold text-xs text-slate-700 uppercase tracking-wider">
                  Select Chat Recipient
                </div>
                <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                  {getChatPartners().map(partner => (
                    <button 
                      key={partner.id}
                      onClick={() => setActiveChatUserId(partner.id)}
                      className={`w-full text-left p-3 hover:bg-white transition-colors flex items-center justify-between ${activeChatUserId === partner.id ? 'bg-white border-l-4 border-blue-600' : ''}`}
                    >
                      <div>
                        <div className="font-bold text-xs text-slate-800">{partner.name}</div>
                        <div className="text-[10px] text-slate-400">{partner.role} - {partner.details}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-between bg-white">
                {activeChatUserId ? (
                  <>
                    <div className="p-4 border-b border-slate-100 font-extrabold text-xs text-slate-800 bg-slate-50">
                      Chatting with: {getChatPartners().find(p => p.id === activeChatUserId)?.name}
                    </div>
                    <div className="flex-1 p-4 overflow-y-auto space-y-3">
                      {messages
                        .filter(m => (m.senderId === currentUser.id && m.receiverId === activeChatUserId) || (m.senderId === activeChatUserId && m.receiverId === currentUser.id))
                        .map(m => (
                          <div key={m.id} className={`flex ${m.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs p-3 rounded-xl text-xs ${m.senderId === currentUser.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-800'}`}>
                              <p>{m.content}</p>
                              <span className="text-[8px] opacity-75 block text-right mt-1 font-mono">{m.timestamp.slice(11, 16)}</span>
                            </div>
                          </div>
                        ))
                      }
                    </div>
                    <div className="p-4 border-t border-slate-100 flex gap-2">
                      <input 
                        type="text" 
                        value={newMessageContent}
                        onChange={e => setNewMessageContent(e.target.value)}
                        placeholder="Type a clinical message..." 
                        className="flex-1 border border-slate-200 rounded-lg p-2 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            sendMessage(activeChatUserId, newMessageContent);
                          }
                        }}
                      />
                      <button 
                        onClick={() => sendMessage(activeChatUserId, newMessageContent)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 rounded-lg uppercase"
                      >
                        Send
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-400 text-xs uppercase font-bold">
                    Select a contact from the left panel to start messaging.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Audit Logs Tab */}
          {activeTab === 'audit_logs' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">System Audit & Security Operations Log</h2>
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Timestamp</th>
                      <th className="px-5 py-3">User</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Action</th>
                      <th className="px-5 py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px] font-mono">
                    {auditLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3 text-slate-500">{log.timestamp}</td>
                        <td className="px-5 py-3 font-bold text-slate-800">{log.userName}</td>
                        <td className="px-5 py-3 text-blue-600">{log.role}</td>
                        <td className="px-5 py-3 font-bold text-slate-900">{log.action}</td>
                        <td className="px-5 py-3 text-slate-600">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
    </ShellNavigation>
  );
}
