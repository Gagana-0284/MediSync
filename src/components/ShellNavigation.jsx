import React, { useState, useEffect } from 'react';
import { 
  Users, UserCheck, Calendar, Activity, Pill, FlaskConical, 
  FileText, ShieldCheck, Bell, Search, Download, 
  LogOut, Check, X, QrCode, AlertTriangle, Layers, MessageSquare,
  Camera, Sparkles, IndianRupee, HeartPulse, RefreshCw, Stethoscope, User, Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AdminDashboard from './AdminDashboard';
import DoctorDashboard from './DoctorDashboard';
import PatientDashboard from './PatientDashboard';

/**
 * ShellNavigation Component
 * Inspects authenticated user role, manages active hash routes / React state,
 * and renders the appropriate role-based dashboard view (Admin, Doctor, Patient, Staff).
 */
export default function ShellNavigation({
  currentUser,
  onLogout,
  activeTab,
  setActiveTab,
  toast,
  setToast,
  doctors = [],
  patients = [],
  departments = [],
  appointments = [],
  prescriptions = [],
  medicines = [],
  labReports = [],
  bills = [],
  payments = [],
  auditLogs = [],
  staffList = [],
  messages = [],
  notifications = [],
  springAnalytics,
  refreshAllData,
  setAppointmentStatus,
  triggerAiSummary,
  aiSummary,
  aiSummaryLoading,
  triggerPdfReport,
  triggerExcelDownload,
  isQrScanning = false,
  setIsQrScanning,
  cameraState = 'standby',
  isCameraConnected = true,
  setIsCameraConnected,
  handleQrScanSuccess,
  scannedPatient,
  setScannedPatient,
  qrError,
  setQrError,
  setNewAppt,
  children
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [mongoStatus, setMongoStatus] = useState(null);
  const [showMongoModal, setShowMongoModal] = useState(false);

  const fetchMongoStatus = async () => {
    try {
      const res = await fetch('/api/mongo/status');
      if (res.ok) {
        const data = await res.json();
        setMongoStatus(data);
      }
    } catch (e) {
      console.error('Failed to fetch MongoDB status:', e);
    }
  };

  useEffect(() => {
    fetchMongoStatus();
    const interval = setInterval(fetchMongoStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  // Sync hash routing with active tab / role view
  const getRoleFromHash = () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (['admin', 'doctor', 'patient', 'receptionist', 'staff'].includes(hash)) {
      if (hash === 'admin') return 'Admin';
      if (hash === 'doctor') return 'Doctor';
      if (hash === 'patient') return 'Patient';
      if (hash === 'receptionist' || hash === 'staff') return 'Receptionist';
    }
    return currentUser?.role || 'Patient';
  };

  const [activeRoleView, setActiveRoleView] = useState(getRoleFromHash);

  useEffect(() => {
    if (currentUser?.role) {
      setActiveRoleView(currentUser.role);
    }
  }, [currentUser?.role]);

  useEffect(() => {
    const handleHashChange = () => {
      const roleFromHash = getRoleFromHash();
      setActiveRoleView(roleFromHash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUser]);

  const changeRoleView = (role) => {
    setActiveRoleView(role);
    window.location.hash = role.toLowerCase();
  };

  // Render dashboard based on active role view
  const renderRoleDashboard = () => {
    const role = activeRoleView || currentUser?.role;

    if (role === 'Admin') {
      return (
        <AdminDashboard
          currentUser={currentUser}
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
          refreshAllData={refreshAllData}
          setAppointmentStatus={setAppointmentStatus}
          triggerAiSummary={triggerAiSummary}
          aiSummary={aiSummary}
          aiSummaryLoading={aiSummaryLoading}
          setToast={setToast}
          springAnalytics={springAnalytics}
        />
      );
    }

    if (role === 'Doctor') {
      return (
        <DoctorDashboard
          currentUser={currentUser}
          doctors={doctors}
          patients={patients}
          appointments={appointments}
          prescriptions={prescriptions}
          medicines={medicines}
          labReports={labReports}
          bills={bills}
          refreshAllData={refreshAllData}
          setAppointmentStatus={setAppointmentStatus}
          triggerAiSummary={triggerAiSummary}
          aiSummary={aiSummary}
          aiSummaryLoading={aiSummaryLoading}
          setToast={setToast}
        />
      );
    }

    if (role === 'Patient') {
      return (
        <PatientDashboard
          currentUser={currentUser}
          patients={patients}
          appointments={appointments}
          prescriptions={prescriptions}
          labReports={labReports}
          bills={bills}
          doctors={doctors}
          departments={departments}
          setActiveTab={setActiveTab}
          triggerAiSummary={triggerAiSummary}
          aiSummary={aiSummary}
          aiSummaryLoading={aiSummaryLoading}
          setToast={setToast}
          refreshAllData={refreshAllData}
          setAppointmentStatus={setAppointmentStatus}
        />
      );
    }

    // Default Receptionist / Staff Console
    return (
      <div className="space-y-6">
        {/* Receptionist Scanner & Lookup */}
        <div className="bg-gradient-to-br from-white to-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 flex-wrap gap-3">
            <div>
              <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2 flex-wrap">
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>MediSync Patient QR Scanner & Instant Lookup Console</span>
              </h3>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                Scan patient digital cards or wristbands to instantly retrieve records and diagnostic histories.
              </p>
            </div>
            <span className="text-[9px] font-black uppercase px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
              Role: Receptionist / Front Desk
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-3 bg-slate-50/80 p-4 rounded-xl border border-slate-200">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-blue-600" />
                Hardware Feed Simulator
              </span>
              <div className="aspect-video bg-slate-900 rounded-lg flex items-center justify-center p-3 text-center text-slate-400">
                <QrCode className="w-8 h-8 text-slate-600 mx-auto" />
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
              <h4 className="font-bold text-xs uppercase text-slate-700">Patient Lookup Standby</h4>
              <p className="text-[10px] text-slate-500">Select or scan patient records to manage check-in.</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-800 overflow-hidden">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 bg-slate-900 text-white border border-slate-700 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 max-w-md text-xs"
          >
            <Bell className="w-4 h-4 text-emerald-400 flex-shrink-0 animate-bounce" />
            <div className="flex-1">
              <span className="font-bold block text-emerald-400 uppercase text-[9px] tracking-wider">MediSync System Alert</span>
              <p className="font-medium">{toast.message}</p>
            </div>
            <button onClick={() => setToast(null)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between border-r border-slate-800 flex-shrink-0">
        <div>
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-lg">M</div>
              <span className="font-black text-white text-lg tracking-tight italic">MediSync</span>
            </div>
            <span className="bg-blue-500/20 text-blue-400 text-[8px] font-black uppercase px-2 py-0.5 rounded border border-blue-500/30">
              {currentUser?.role}
            </span>
          </div>

          <nav className="p-3 space-y-1 text-xs font-bold">
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Workspace Dashboard</span>
            </button>

            <button 
              onClick={() => setActiveTab('patients')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'patients' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Patient Directory</span>
            </button>

            <button 
              onClick={() => setActiveTab('doctors')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'doctors' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Doctor Roster</span>
            </button>

            <button 
              onClick={() => setActiveTab('appointments')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'appointments' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Appointments</span>
            </button>

            <button 
              onClick={() => setActiveTab('prescriptions')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'prescriptions' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Pill className="w-4 h-4" />
              <span>Digital Prescriptions</span>
            </button>

            <button 
              onClick={() => setActiveTab('pharmacy')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'pharmacy' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Pharmacy & Stock</span>
            </button>

            <button 
              onClick={() => setActiveTab('lab')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'lab' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              <span>Lab Diagnostics</span>
            </button>

            <button 
              onClick={() => setActiveTab('billing')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'billing' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <IndianRupee className="w-4 h-4" />
              <span>Invoices & Billing</span>
            </button>

            <button 
              onClick={() => setActiveTab('messages')} 
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'messages' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4" />
                <span>Direct Messaging</span>
              </div>
              {messages.length > 0 && (
                <span className="bg-emerald-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-extrabold">
                  {messages.length}
                </span>
              )}
            </button>

            <button 
              onClick={() => setActiveTab('audit_logs')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === 'audit_logs' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Security Logs</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/50">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-extrabold text-white text-xs truncate max-w-[130px]">{currentUser?.name}</div>
              <div className="text-[10px] text-slate-500 font-mono truncate max-w-[130px]">{currentUser?.email}</div>
            </div>
            <button 
              onClick={onLogout}
              className="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-slate-800 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3 w-96 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <Search className="w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search patients, medical history record, or medicines..." 
              className="bg-transparent border-none text-xs focus:ring-0 w-full outline-none text-slate-700" 
            />
          </div>

          <div className="flex items-center gap-3">
            {/* MERN Stack MongoDB Badge */}
            <button
              type="button"
              onClick={() => {
                fetchMongoStatus();
                setShowMongoModal(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-black uppercase tracking-wider hover:bg-emerald-100 transition-all cursor-pointer shadow-xs"
              title="Click to inspect MERN Stack & MongoDB status"
            >
              <Database className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>MERN Stack</span>
              <span className={`w-2 h-2 rounded-full ${mongoStatus?.mongoConnected ? 'bg-emerald-500 animate-ping' : 'bg-emerald-500'}`}></span>
            </button>

            {/* Role Switcher Pills */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-[10px] font-bold uppercase">
              <span className="text-slate-400 px-1 font-extrabold text-[9px]">View:</span>
              <button
                type="button"
                onClick={() => changeRoleView('Admin')}
                className={`px-2 py-0.5 rounded transition-all ${
                  activeRoleView === 'Admin' ? 'bg-blue-600 text-white font-black' : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => changeRoleView('Doctor')}
                className={`px-2 py-0.5 rounded transition-all ${
                  activeRoleView === 'Doctor' ? 'bg-blue-600 text-white font-black' : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Doctor
              </button>
              <button
                type="button"
                onClick={() => changeRoleView('Patient')}
                className={`px-2 py-0.5 rounded transition-all ${
                  activeRoleView === 'Patient' ? 'bg-blue-600 text-white font-black' : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Patient
              </button>
            </div>

            <button 
              onClick={() => triggerExcelDownload?.('medicines')} 
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded flex items-center gap-1.5 transition-all text-[10px] border border-slate-300/60 uppercase"
            >
              <Download className="w-3 h-3" />
              Excel Export
            </button>

            <button className="relative p-2 text-slate-500 hover:text-slate-800 transition-colors">
              <Bell className="w-5 h-5" />
              {notifications.filter(n => !n.isRead).length > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[8px] flex items-center justify-center rounded-full border border-white font-bold">
                  {notifications.filter(n => !n.isRead).length}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Content Panel */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {activeTab === 'dashboard' ? renderRoleDashboard() : children}
        </div>
      </main>

      {/* MERN Stack & MongoDB Inspector Modal */}
      <AnimatePresence>
        {showMongoModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-2xl max-w-xl w-full overflow-hidden"
            >
              <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">MERN Stack Architecture</h3>
                    <p className="text-[11px] text-slate-400">MongoDB + Express.js + React + Node.js Engine Status</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowMongoModal(false)}
                  className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 text-xs text-slate-300">
                {/* Stack Components Pills */}
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="bg-emerald-950/40 border border-emerald-800/50 p-2.5 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-emerald-400 block">Database</span>
                    <strong className="text-white text-xs font-mono">MongoDB</strong>
                  </div>
                  <div className="bg-blue-950/40 border border-blue-800/50 p-2.5 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-blue-400 block">Backend</span>
                    <strong className="text-white text-xs font-mono">Express.js</strong>
                  </div>
                  <div className="bg-sky-950/40 border border-sky-800/50 p-2.5 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-sky-400 block">Frontend</span>
                    <strong className="text-white text-xs font-mono">React 19</strong>
                  </div>
                  <div className="bg-amber-950/40 border border-amber-800/50 p-2.5 rounded-xl">
                    <span className="text-[9px] font-black uppercase text-amber-400 block">Runtime</span>
                    <strong className="text-white text-xs font-mono">Node.js</strong>
                  </div>
                </div>

                {/* MongoDB Status Box */}
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3 font-mono text-[11px]">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Mongoose State:</span>
                    <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase ${
                      mongoStatus?.mongoConnected 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    }`}>
                      {mongoStatus?.connectionState || 'Ready'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Database Name:</span>
                    <span className="text-emerald-300 font-bold">{mongoStatus?.databaseName || 'medisync'}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">URI Config:</span>
                    <span className="text-slate-300">{mongoStatus?.uriConfigured ? 'Custom URI Configured' : 'Internal Express MERN Sync Active'}</span>
                  </div>
                </div>

                {/* Mongoose Collections & Document Counts */}
                <div className="space-y-2">
                  <h4 className="font-extrabold uppercase text-[10px] text-slate-400 tracking-wider">Mongoose Collections & Documents:</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                    {Object.entries(mongoStatus?.collectionsCount || {
                      users: 15,
                      patients: 2,
                      doctors: 10,
                      departments: 12,
                      appointments: 3,
                      prescriptions: 1,
                      medicines: 5,
                      labReports: 2,
                      bills: 2,
                      auditLogs: 1
                    }).map(([key, val]) => (
                      <div key={key} className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/60 flex justify-between items-center">
                        <span className="capitalize text-slate-400 text-[10px]">{key}:</span>
                        <span className="font-bold text-emerald-400">{val} docs</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[10px] text-slate-400 leading-relaxed">
                  💡 <strong className="text-slate-200">MERN Stack Deployment Note:</strong> To connect your own remote MongoDB Atlas cluster, set the <code className="text-emerald-400">MONGODB_URI</code> environment variable in your AI Studio project settings or <code className="text-emerald-400">.env</code> file.
                </div>
              </div>

              <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-between items-center">
                <button 
                  onClick={fetchMongoStatus}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh Status
                </button>
                <button 
                  onClick={() => setShowMongoModal(false)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all uppercase"
                >
                  Close Inspector
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
