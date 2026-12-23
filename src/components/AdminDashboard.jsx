import React, { useState } from 'react';
import { 
  ShieldCheck, Users, Stethoscope, Calendar, Pill, FlaskConical, IndianRupee, 
  Activity, TrendingUp, AlertTriangle, Plus, Search, Edit3, UserPlus, 
  Building2, CheckCircle2, RefreshCw, Eye, Download, Bell, Layers, Clock, 
  Phone, Mail, Lock, ChevronRight, Award, Sparkles, Filter, Check, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';
import DoctorDashboard from './DoctorDashboard';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4', '#6366F1', '#14B8A6'];

export default function AdminDashboard({
  currentUser,
  doctors,
  patients,
  departments,
  appointments,
  prescriptions,
  medicines,
  labReports,
  bills,
  payments,
  auditLogs,
  staffList,
  messages,
  notifications,
  refreshAllData,
  setAppointmentStatus,
  triggerAiSummary,
  aiSummary,
  aiSummaryLoading,
  setToast,
  springAnalytics
}) {
  const [adminSubTab, setAdminSubTab] = useState('overview'); // 'overview' | 'doctors' | 'staff' | 'doctor_view' | 'financials' | 'system_logs'

  // Doctor creation modal state
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [newDoc, setNewDoc] = useState({
    name: '',
    email: '',
    specialization: '',
    department: 'Cardiology',
    consultationFee: 150,
    phone: '',
    availableDays: ['Monday', 'Wednesday', 'Friday']
  });
  const [isSubmittingDoctor, setIsSubmittingDoctor] = useState(false);

  // Selected Doctor for inspecting individual Doctor View inside Admin Console
  const [inspectedDoctorId, setInspectedDoctorId] = useState(doctors[0]?.id || 'doc-1');

  // Search & Filter state for Doctor list in Admin Console
  const [docSearch, setDocSearch] = useState('');
  const [docDeptFilter, setDocDeptFilter] = useState('All');

  // Staff shift editing modal
  const [editingStaffMember, setEditingStaffMember] = useState(null);
  const [staffShift, setStaffShift] = useState('Morning (08:00 - 16:00)');

  // Doctor edit modal state
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [isSavingDoctorEdit, setIsSavingDoctorEdit] = useState(false);

  // Broadcast Alert state
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  // Handle saving Doctor changes
  const handleSaveDoctorEdit = async (e) => {
    e.preventDefault();
    if (!editingDoctor || !editingDoctor.name || !editingDoctor.email) return;

    setIsSavingDoctorEdit(true);
    try {
      const res = await fetch(`/api/doctors/${editingDoctor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingDoctor)
      });

      if (!res.ok) throw new Error('Failed to update doctor information.');
      const updated = await res.json();

      if (setToast) {
        setToast({
          id: `toast-${Date.now()}`,
          message: `Successfully updated profile for ${updated.name}!`,
          type: 'system'
        });
      }

      setEditingDoctor(null);
      if (refreshAllData) refreshAllData();
    } catch (err) {
      console.error('Error saving doctor edit:', err);
      alert(err.message || 'Error updating doctor profile.');
    } finally {
      setIsSavingDoctorEdit(false);
    }
  };

  // Handle saving Staff Member changes
  const handleSaveStaffEdit = async (e) => {
    e.preventDefault();
    if (!editingStaffMember || !editingStaffMember.name || !editingStaffMember.email) return;

    try {
      const res = await fetch(`/api/staff/${editingStaffMember.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingStaffMember)
      });

      if (!res.ok) throw new Error('Failed to update staff member information.');
      const updated = await res.json();

      if (setToast) {
        setToast({
          id: `toast-${Date.now()}`,
          message: `Updated profile & shift for staff member ${updated.name} (${updated.role})!`,
          type: 'system'
        });
      }

      setEditingStaffMember(null);
      if (refreshAllData) refreshAllData();
    } catch (err) {
      console.error('Error saving staff edit:', err);
      alert(err.message || 'Error updating staff profile.');
    }
  };

  // Handle adding new Doctor
  const handleAddDoctor = async (e) => {
    e.preventDefault();
    if (!newDoc.name || !newDoc.email || !newDoc.specialization) {
      alert('Please fill out doctor name, email, and specialization.');
      return;
    }

    setIsSubmittingDoctor(true);
    try {
      const res = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDoc)
      });

      if (!res.ok) throw new Error('Failed to create doctor record.');
      const created = await res.json();

      if (setToast) {
        setToast({
          id: `toast-${Date.now()}`,
          message: `Doctor ${created.name} (${created.specialization}) successfully added to ${created.department}!`,
          type: 'system'
        });
      }

      setShowAddDoctorModal(false);
      setNewDoc({
        name: '',
        email: '',
        specialization: '',
        department: 'Cardiology',
        consultationFee: 150,
        phone: '',
        availableDays: ['Monday', 'Wednesday', 'Friday']
      });
      refreshAllData();
    } catch (err) {
      console.error('Error adding doctor:', err);
      alert(err.message || 'Error adding doctor.');
    } finally {
      setIsSubmittingDoctor(false);
    }
  };

  // Broadcast notification to all connected clients
  const handleBroadcastAlert = async (e) => {
    e.preventDefault();
    if (!broadcastMsg.trim()) return;

    setIsBroadcasting(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          senderName: `ADMIN: ${currentUser.name}`,
          receiverId: 'all',
          receiverName: 'All Hospital Personnel',
          content: `🚨 HOSPITAL ANNOUNCEMENT: ${broadcastMsg}`
        })
      });

      if (res.ok) {
        if (setToast) {
          setToast({
            id: `toast-${Date.now()}`,
            message: 'Hospital broadcast message sent to all active users.',
            type: 'system'
          });
        }
        setBroadcastMsg('');
      }
    } catch (err) {
      console.error('Broadcast error:', err);
    } finally {
      setIsBroadcasting(false);
    }
  };

  // Analytics Computation
  const totalRevenue = bills.reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  const paidRevenue = bills.filter(b => b.status === 'paid').reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  const pendingRevenue = bills.filter(b => b.status !== 'paid').reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  
  const completedAppts = appointments.filter(a => a.status === 'completed').length;
  const pendingAppts = appointments.filter(a => a.status === 'pending').length;
  const acceptedAppts = appointments.filter(a => a.status === 'accepted').length;

  const lowStockMeds = medicines.filter(m => (m.stock || 0) <= (m.minStockLevel || 15));

  // Department distribution data for Recharts
  const deptDoctorCounts = departments.map(dept => {
    const count = doctors.filter(d => d.department === dept.name).length;
    return { name: dept.name, count };
  });

  // Revenue chart by month/day mock
  const revenueChartData = [
    { name: 'Mon', revenue: 1450, consultations: 12 },
    { name: 'Tue', revenue: 2100, consultations: 18 },
    { name: 'Wed', revenue: 1850, consultations: 15 },
    { name: 'Thu', revenue: 2400, consultations: 21 },
    { name: 'Fri', revenue: 2900, consultations: 25 },
    { name: 'Sat', revenue: 1600, consultations: 14 },
    { name: 'Sun', revenue: 1100, consultations: 8 },
  ];

  // Filtered Doctors
  const filteredDoctors = doctors.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(docSearch.toLowerCase()) ||
                          d.specialization.toLowerCase().includes(docSearch.toLowerCase()) ||
                          d.department.toLowerCase().includes(docSearch.toLowerCase());
    const matchesDept = docDeptFilter === 'All' || d.department === docDeptFilter;
    return matchesSearch && matchesDept;
  });

  // Selected doctor object for the embedded Doctor Dashboard
  const selectedDocObj = doctors.find(d => d.id === inspectedDoctorId) || doctors[0];
  const inspectedUser = selectedDocObj ? {
    id: selectedDocObj.id,
    name: selectedDocObj.name,
    email: selectedDocObj.email,
    role: 'Doctor'
  } : currentUser;

  return (
    <div className="space-y-6">
      
      {/* Executive Command Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-gradient-to-tr from-purple-600 to-indigo-500 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-purple-500/20 border border-purple-400/30">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight italic">MediSync Executive Admin Console</h1>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  Live Master Operations
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Full governance, medical staff roster management, financial ledgers, and system-wide telemetry for <span className="text-purple-300 font-bold">{currentUser.name}</span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAddDoctorModal(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Doctor</span>
            </button>

            <button
              onClick={refreshAllData}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 flex items-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Telemetry</span>
            </button>
          </div>
        </div>

        {/* Executive Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'overview', label: 'Executive Overview', icon: Activity },
            { id: 'doctors', label: `Doctor Roster (${doctors.length})`, icon: Stethoscope },
            { id: 'doctor_view', label: 'Doctor Dashboard Inspector', icon: Eye },
            { id: 'staff', label: `Hospital Staff (${staffList.length})`, icon: Users },
            { id: 'financials', label: 'Financials & Billing', icon: IndianRupee },
            { id: 'system_logs', label: `Audit & Security (${auditLogs.length})`, icon: ShieldCheck }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = adminSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setAdminSubTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                  active 
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' 
                    : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI METRICS OVERVIEW GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Total Doctors</span>
            <Stethoscope className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{doctors.length}</div>
          <div className="text-[10px] text-emerald-600 font-bold mt-1 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" />
            <span>Across 10 Specialty Depts</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Registered Patients</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{patients.length}</div>
          <div className="text-[10px] text-slate-500 font-medium mt-1">Digital EHRs File Records</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Appointments</span>
            <Calendar className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{appointments.length}</div>
          <div className="text-[10px] text-amber-600 font-bold mt-1">{pendingAppts} Pending Review</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Total Revenue</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">₹{totalRevenue.toLocaleString()}</div>
          <div className="text-[10px] text-slate-500 font-medium mt-1">₹{paidRevenue.toLocaleString()} Collected</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Pharmacy Inventory</span>
            <Pill className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{medicines.length}</div>
          <div className="text-[10px] text-red-500 font-bold mt-1">{lowStockMeds.length} Low Stock Alert</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500 mb-2">
            <span className="text-[10px] font-black uppercase tracking-wider">Lab Diagnostics</span>
            <FlaskConical className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{labReports.length}</div>
          <div className="text-[10px] text-emerald-600 font-bold mt-1">
            {labReports.filter(l => l.status === 'completed').length} Uploaded
          </div>
        </div>
      </div>

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {adminSubTab === 'overview' && (
        <div className="space-y-6">
          
          {/* Real-time Broadcast Bar for Admin */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-slate-200">
            <form onSubmit={handleBroadcastAlert} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex items-center gap-2 font-black text-xs text-purple-400 uppercase tracking-wider min-w-[170px]">
                <Bell className="w-4 h-4 text-purple-400 animate-bounce" />
                <span>Broadcast Alert:</span>
              </div>
              <input
                type="text"
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                placeholder="Type emergency alert or announcement to send to all staff and patients via WebSocket..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg py-2 px-3 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                disabled={isBroadcasting || !broadcastMsg.trim()}
                className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-extrabold text-xs px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {isBroadcasting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Bell className="w-3.5 h-3.5" />}
                <span>Send Alert</span>
              </button>
            </form>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Weekly Revenue & Consultations Area Chart */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">Hospital Revenue & Consultation Volume</h3>
                  <p className="text-[10px] text-slate-400">Daily gross billing metrics vs consultation count across all departments.</p>
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  +$13,400 Total
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChartData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#10B981" fillOpacity={1} fill="url(#colorRev)" name="Revenue ($)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Department Doctors Distribution Bar Chart */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">Doctor Staffing by Department</h3>
                  <p className="text-[10px] text-slate-400">Distribution of specialists across clinical units.</p>
                </div>
                <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  10 Specialty Units
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptDoctorCounts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 10 }} />
                    <YAxis dataKey="name" type="category" width={90} tick={{ fontSize: 9 }} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} name="Specialists" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Quick Doctor Summary Grid */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-blue-600" />
                  <span>MediSync Medical Specialist Roster ({doctors.length} Doctors)</span>
                </h3>
                <p className="text-[10px] text-slate-400">Active medical staff available for patient appointments and consultations.</p>
              </div>
              <button
                onClick={() => setAdminSubTab('doctors')}
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <span>Manage Full Roster</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {doctors.slice(0, 10).map((doc) => (
                <div key={doc.id} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 hover:border-blue-400 transition-colors">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-sm">
                      {doc.name.replace('Dr. ', '').charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                      <span className="font-extrabold text-slate-800 text-xs block truncate">{doc.name}</span>
                      <span className="text-[9px] text-blue-600 font-bold block truncate">{doc.department}</span>
                    </div>
                  </div>
                  <div className="text-[10px] space-y-1 text-slate-500 border-t border-slate-200/60 pt-2 mt-2">
                    <div className="truncate"><strong className="text-slate-700">Spec:</strong> {doc.specialization}</div>
                    <div><strong className="text-slate-700">Fee:</strong> ₹{doc.consultationFee}</div>
                    <div className="flex items-center justify-between text-[9px] pt-1">
                      <span className="text-emerald-600 font-extrabold">₹{doc.earnings || 0} earned</span>
                      <button
                        onClick={() => {
                          setInspectedDoctorId(doc.id);
                          setAdminSubTab('doctor_view');
                        }}
                        className="text-blue-600 font-bold hover:underline"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: DOCTOR ROSTER MANAGEMENT */}
      {adminSubTab === 'doctors' && (
        <div className="space-y-4">
          
          {/* Header Controls */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Search doctor name or specialization..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <select
                value={docDeptFilter}
                onChange={(e) => setDocDeptFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-700 outline-none"
              >
                <option value="All">All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setShowAddDoctorModal(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2 rounded-lg shadow-md flex items-center gap-2 cursor-pointer w-full md:w-auto justify-center"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Specialist</span>
            </button>
          </div>

          {/* Doctor Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctors.map((doc) => (
              <div key={doc.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-md">
                        {doc.name.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm">{doc.name}</h4>
                        <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {doc.department}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      ₹{doc.consultationFee}/visit
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 mb-4">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Specialization:</span>
                      <span className="font-bold text-slate-800">{doc.specialization}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Contact Email:</span>
                      <span className="font-mono text-[11px] text-slate-700">{doc.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Available Days:</span>
                      <span className="font-bold text-slate-800">{doc.availableDays?.join(', ') || 'Mon, Wed, Fri'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">Total Consultation Earnings:</span>
                      <span className="font-black text-emerald-600">${doc.earnings || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => setEditingDoctor(doc)}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      setInspectedDoctorId(doc.id);
                      setAdminSubTab('doctor_view');
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect Dashboard</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* TAB 3: DOCTOR DASHBOARD INSPECTOR */}
      {adminSubTab === 'doctor_view' && (
        <div className="space-y-4">
          
          <div className="bg-slate-900 border border-slate-800 text-white rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-purple-400" />
              <div>
                <span className="text-[10px] font-black uppercase text-purple-400 tracking-wider block">Doctor Dashboard Inspector Mode</span>
                <span className="text-xs font-bold text-slate-300">
                  Simulating consultation & EHR workspace as: <strong className="text-white">{selectedDocObj?.name}</strong> ({selectedDocObj?.specialization})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <label className="text-[10px] font-bold uppercase text-slate-400">Switch Doctor:</label>
              <select
                value={inspectedDoctorId}
                onChange={(e) => setInspectedDoctorId(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold text-white outline-none"
              >
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.department})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Render Full Doctor Dashboard with selected doctor context */}
          <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm">
            <DoctorDashboard
              currentUser={inspectedUser}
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
            />
          </div>

        </div>
      )}

      {/* TAB 4: HOSPITAL STAFF MANAGEMENT */}
      {adminSubTab === 'staff' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex justify-between items-center">
            <div>
              <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">Hospital Personnel & Shift Roster</h3>
              <p className="text-[10px] text-slate-400">Clinical, administrative, pharmacy, and laboratory personnel.</p>
            </div>
            <span className="text-xs font-extrabold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100">
              {staffList.length} Active Staff
            </span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                  <th className="p-3">Staff Name</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Contact Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Assigned Shift</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {staffList.map((staff) => (
                  <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-extrabold text-slate-800 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-800 text-white text-xs font-bold flex items-center justify-center">
                        {staff.name.charAt(0)}
                      </div>
                      <span>{staff.name}</span>
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                        staff.role === 'Doctor' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        staff.role === 'Admin' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                        staff.role === 'Pharmacist' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                        staff.role === 'Lab Staff' ? 'bg-pink-50 text-pink-700 border-pink-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {staff.role}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-slate-600">{staff.department || 'General'}</td>
                    <td className="p-3 font-mono text-slate-500 text-[11px]">{staff.email}</td>
                    <td className="p-3">{staff.phone || '+1 555-0100'}</td>
                    <td className="p-3">
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {staff.shift || 'Morning (08:00 - 16:00)'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          setEditingStaffMember(staff);
                          setStaffShift(staff.shift || 'Morning (08:00 - 16:00)');
                        }}
                        className="text-blue-600 hover:text-blue-800 font-extrabold text-[11px] hover:underline cursor-pointer"
                      >
                        Edit Shift
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: FINANCIALS & BILLING */}
      {adminSubTab === 'financials' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-emerald-600 text-white rounded-xl p-5 shadow-lg">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-200 block">Total Collections</span>
              <div className="text-3xl font-black mt-1">${paidRevenue.toLocaleString()}</div>
              <span className="text-xs text-emerald-100 font-medium mt-1 block">Processed Invoices Paid</span>
            </div>

            <div className="bg-amber-500 text-white rounded-xl p-5 shadow-lg">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-100 block">Outstanding Balance</span>
              <div className="text-3xl font-black mt-1">${pendingRevenue.toLocaleString()}</div>
              <span className="text-xs text-amber-100 font-medium mt-1 block">Awaiting Patient Payment</span>
            </div>

            <div className="bg-indigo-600 text-white rounded-xl p-5 shadow-lg">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-200 block">Gross Billing Volume</span>
              <div className="text-3xl font-black mt-1">${totalRevenue.toLocaleString()}</div>
              <span className="text-xs text-indigo-100 font-medium mt-1 block">Total Invoices Issued</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 font-black text-xs text-slate-800 uppercase tracking-wider">
              Hospital Master Billing Register
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                  <th className="p-3">Invoice ID</th>
                  <th className="p-3">Patient Name</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {bills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-mono font-bold text-blue-600">{bill.id}</td>
                    <td className="p-3 font-bold text-slate-800">{bill.patientName}</td>
                    <td className="p-3 text-slate-500">{bill.date}</td>
                    <td className="p-3 font-extrabold text-slate-800">₹{bill.totalAmount}</td>
                    <td className="p-3">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                        bill.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {bill.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: AUDIT & SECURITY LOGS */}
      {adminSubTab === 'system_logs' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex justify-between items-center">
            <div>
              <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">Security & Audit Governance Trail</h3>
              <p className="text-[10px] text-slate-400">Real-time access logs, clinical updates, and system events.</p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded">
              {auditLogs.length} Events Recorded
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 font-mono text-xs space-y-3 max-h-96 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 border-b border-slate-800/60 pb-2.5 text-slate-300">
                <span className="text-[10px] text-purple-400 font-bold whitespace-nowrap">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                <span className="text-[10px] text-blue-400 font-bold uppercase whitespace-nowrap">{log.role} ({log.userName}):</span>
                <span className="text-emerald-400 font-bold">{log.action}</span>
                <span className="text-slate-400 font-sans text-xs flex-1">{log.details}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: ADD NEW DOCTOR */}
      {showAddDoctorModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-blue-600">
                <UserPlus className="w-5 h-5" />
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Add New Medical Specialist</h3>
              </div>
              <button onClick={() => setShowAddDoctorModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDoctor} className="space-y-3">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Doctor Full Name</label>
                <input
                  type="text"
                  required
                  value={newDoc.name}
                  onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                  placeholder="e.g. Dr. Marcus Vance"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Clinical Email</label>
                  <input
                    type="email"
                    required
                    value={newDoc.email}
                    onChange={(e) => setNewDoc({ ...newDoc, email: e.target.value })}
                    placeholder="neurologist@medisync.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newDoc.phone}
                    onChange={(e) => setNewDoc({ ...newDoc, phone: e.target.value })}
                    placeholder="+1 555-0188"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Department</label>
                  <select
                    value={newDoc.department}
                    onChange={(e) => setNewDoc({ ...newDoc, department: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 outline-none"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Consultation Fee ($)</label>
                  <input
                    type="number"
                    value={newDoc.consultationFee}
                    onChange={(e) => setNewDoc({ ...newDoc, consultationFee: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Specialization</label>
                <input
                  type="text"
                  required
                  value={newDoc.specialization}
                  onChange={(e) => setNewDoc({ ...newDoc, specialization: e.target.value })}
                  placeholder="e.g. Neuro-Oncology & Brain Surgery"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddDoctorModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-xl uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDoctor}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs py-2.5 rounded-xl uppercase shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSubmittingDoctor ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  <span>Save Specialist</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT DOCTOR INFORMATION */}
      {editingDoctor && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-amber-600">
                <Edit3 className="w-5 h-5" />
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider">Edit Doctor Information</h3>
              </div>
              <button onClick={() => setEditingDoctor(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDoctorEdit} className="space-y-3">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Doctor Full Name</label>
                <input
                  type="text"
                  required
                  value={editingDoctor.name || ''}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-800 outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Contact Email</label>
                  <input
                    type="email"
                    required
                    value={editingDoctor.email || ''}
                    onChange={(e) => setEditingDoctor({ ...editingDoctor, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editingDoctor.phone || ''}
                    onChange={(e) => setEditingDoctor({ ...editingDoctor, phone: e.target.value })}
                    placeholder="+1 555-0199"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Department</label>
                  <select
                    value={editingDoctor.department || 'Cardiology'}
                    onChange={(e) => setEditingDoctor({ ...editingDoctor, department: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 outline-none"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    value={editingDoctor.consultationFee || 0}
                    onChange={(e) => setEditingDoctor({ ...editingDoctor, consultationFee: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Specialization</label>
                <input
                  type="text"
                  required
                  value={editingDoctor.specialization || ''}
                  onChange={(e) => setEditingDoctor({ ...editingDoctor, specialization: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-800 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Available Days (Comma Separated)</label>
                <input
                  type="text"
                  value={Array.isArray(editingDoctor.availableDays) ? editingDoctor.availableDays.join(', ') : (editingDoctor.availableDays || '')}
                  onChange={(e) => setEditingDoctor({ 
                    ...editingDoctor, 
                    availableDays: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                  })}
                  placeholder="Monday, Wednesday, Friday"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingDoctor(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-xl uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingDoctorEdit}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs py-2.5 rounded-xl uppercase shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSavingDoctorEdit ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Save Doctor Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT STAFF MEMBER DETAILS & SHIFT */}
      {editingStaffMember && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-blue-600">
                <Edit3 className="w-5 h-5" />
                <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">
                  Edit Staff Member: {editingStaffMember.name}
                </h3>
              </div>
              <button onClick={() => setEditingStaffMember(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStaffEdit} className="space-y-3">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingStaffMember.name || ''}
                  onChange={(e) => setEditingStaffMember({ ...editingStaffMember, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-medium text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Role</label>
                  <select
                    value={editingStaffMember.role || 'Receptionist'}
                    onChange={(e) => setEditingStaffMember({ ...editingStaffMember, role: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 outline-none"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Receptionist">Receptionist</option>
                    <option value="Pharmacist">Pharmacist</option>
                    <option value="Lab Staff">Lab Staff</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Department</label>
                  <select
                    value={editingStaffMember.department || 'Administration'}
                    onChange={(e) => setEditingStaffMember({ ...editingStaffMember, department: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 outline-none"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editingStaffMember.email || ''}
                    onChange={(e) => setEditingStaffMember({ ...editingStaffMember, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editingStaffMember.phone || ''}
                    onChange={(e) => setEditingStaffMember({ ...editingStaffMember, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">Assigned Duty Shift</label>
                <select
                  value={editingStaffMember.shift || 'Morning (08:00 - 16:00)'}
                  onChange={(e) => setEditingStaffMember({ ...editingStaffMember, shift: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-bold text-slate-800 outline-none"
                >
                  <option value="Morning (08:00 - 16:00)">Morning (08:00 - 16:00)</option>
                  <option value="Evening (16:00 - 00:00)">Evening (16:00 - 00:00)</option>
                  <option value="Night (00:00 - 08:00)">Night (00:00 - 08:00)</option>
                  <option value="On-Call Emergency Duty">On-Call Emergency Duty</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStaffMember(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs py-2.5 rounded-xl uppercase shadow-md flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Staff Member Info</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
