import React, { useState } from 'react';
import { 
  Users, Calendar, Pill, FlaskConical, FileText, Search, Filter, 
  Check, X, Plus, IndianRupee, Clock, QrCode, AlertTriangle, 
  Layers, HeartPulse, PlusCircle, Eye, TrendingUp, FileCheck, Stethoscope, Sparkles, List
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import AppointmentCalendar from './AppointmentCalendar';

export default function DoctorDashboard({
  currentUser,
  doctors,
  patients,
  appointments,
  prescriptions,
  medicines,
  labReports,
  bills,
  refreshAllData,
  setAppointmentStatus,
  triggerAiSummary,
  aiSummary,
  aiSummaryLoading,
  setToast
}) {
  // Get current doctor profile
  const doctorProfile = doctors.find(d => d.email === currentUser.email) || doctors[0];
  const doctorId = doctorProfile?.id || 'doc-1';
  const doctorName = doctorProfile?.name || currentUser.name;

  // Active sub-navigation tabs within the Doctor Dashboard
  const [dashboardTab, setDashboardTab] = useState('consultations');
  const [scheduleMode, setScheduleMode] = useState('calendar'); // 'calendar' | 'queue'

  // Search and Filter states
  const [apptSearch, setApptSearch] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState('all');
  const [patientSearch, setPatientSearch] = useState('');

  // Selected patient for Comprehensive EHR View
  const [selectedPatientId, setSelectedPatientId] = useState(null);

  // Active consultation state (when doctor starts treating an accepted appointment)
  const [activeConsultation, setActiveConsultation] = useState(null);

  // Form states for Prescription
  const [localDiagnosis, setLocalDiagnosis] = useState('');
  const [localRxMeds, setLocalRxMeds] = useState([]);
  const [medInput, setMedInput] = useState({ name: '', dosage: '', frequency: '', duration: '' });
  const [localRxNotes, setLocalRxNotes] = useState('');
  const [isPrescribing, setIsPrescribing] = useState(false);

  // Form states for Lab Request
  const [labTestName, setLabTestName] = useState('Lipid Panel');
  const [labNotes, setLabNotes] = useState('');
  const [isOrderingLab, setIsOrderingLab] = useState(false);

  // Form states for Custom Bill/Invoice
  const [billItems, setBillItems] = useState([
    { description: `Cardiology Consultation (${doctorName})`, amount: doctorProfile?.consultationFee || 150 }
  ]);
  const [customBillItem, setCustomBillItem] = useState({ description: '', amount: 0 });
  const [isBilling, setIsBilling] = useState(false);

  // New medical history item input (EHR customization)
  const [newHistoryItem, setNewHistoryItem] = useState('');

  // Prescription Analytics State
  const [rxScope, setRxScope] = useState('my');
  const [rxTimeframe, setRxTimeframe] = useState('30days');
  const [chartStyle, setChartStyle] = useState('bar');
  const [hiddenCorrCategories, setHiddenCorrCategories] = useState([]);

  // Helper to calculate patient age
  const calculateAge = (dobString) => {
    if (!dobString) return 35; // Default fallback
    const birthDate = new Date(dobString);
    if (isNaN(birthDate.getTime())) return 35;
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Age brackets for correlation analysis
  const AGE_BRACKETS = [
    { min: 0, max: 18, label: '0-18 (Pediatric)' },
    { min: 19, max: 35, label: '19-35 (Youth)' },
    { min: 36, max: 50, label: '36-50 (Adult)' },
    { min: 51, max: 65, label: '51-65 (Middle)' },
    { min: 66, max: 150, label: '66+ (Senior)' }
  ];

  // Filter prescriptions over the last 90 days
  const prescriptions90Days = prescriptions.filter(p => {
    const rxDate = new Date(p.date);
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    return rxDate >= ninetyDaysAgo;
  });

  // Get distinct medicine categories prescribed over the last 90 days
  const categorySet = new Set();
  prescriptions90Days.forEach(p => {
    p.medicines.forEach(m => {
      const origMed = medicines.find(med => med.name.toLowerCase() === m.name.toLowerCase());
      const cat = origMed?.category || 'General';
      categorySet.add(cat);
    });
  });
  const correlationCategories = Array.from(categorySet);

  // Initialize data array for age group vs medicine categories correlation
  const ageCorrelationData = AGE_BRACKETS.map(bracket => {
    const item = { ageGroup: bracket.label };
    correlationCategories.forEach(cat => {
      item[cat] = 0;
    });
    return item;
  });

  // Populate counts for each prescription medicine
  prescriptions90Days.forEach(p => {
    const pat = patients.find(pat => pat.id === p.patientId);
    const age = pat ? calculateAge(pat.dob) : 40;

    const bracket = AGE_BRACKETS.find(b => age >= b.min && age <= b.max);
    if (bracket) {
      const index = AGE_BRACKETS.indexOf(bracket);
      p.medicines.forEach(m => {
        const origMed = medicines.find(med => med.name.toLowerCase() === m.name.toLowerCase());
        const cat = origMed?.category || 'General';
        ageCorrelationData[index][cat] = (ageCorrelationData[index][cat] || 0) + 1;
      });
    }
  });

  // Color palette for the categories in the correlation line chart
  const correlationColors = {
    'Antibiotic': '#ef4444',
    'Analgesic': '#f59e0b',
    'Antihypertensive': '#3b82f6',
    'Antidiabetic': '#10b981',
    'Antipyretic': '#6366f1',
    'Cardiology': '#ec4899',
    'General': '#8b5cf6',
    'Vitamin': '#14b8a6',
    'Respiratory': '#06b6d4',
  };

  const getCategoryColor = (category, idx) => {
    if (correlationColors[category]) return correlationColors[category];
    const defaultColors = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444', '#14b8a6', '#06b6d4'];
    return defaultColors[idx % defaultColors.length];
  };

  const toggleCorrCategory = (cat) => {
    if (hiddenCorrCategories.includes(cat)) {
      setHiddenCorrCategories(hiddenCorrCategories.filter(c => c !== cat));
    } else {
      setHiddenCorrCategories([...hiddenCorrCategories, cat]);
    }
  };

  // Get filtered prescriptions for analytics
  const filteredRx = prescriptions.filter(p => {
    // 1. Scope filter
    if (rxScope === 'my' && p.doctorId !== doctorId) return false;

    // 2. Timeframe filter
    if (rxTimeframe === '30days') {
      const rxDate = new Date(p.date);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return rxDate >= thirtyDaysAgo;
    }
    return true;
  });

  // Aggregate medicine counts
  const medFrequency = {};
  const medPatients = {};
  const medDosages = {};

  filteredRx.forEach(rx => {
    rx.medicines.forEach(m => {
      const name = m.name;
      medFrequency[name] = (medFrequency[name] || 0) + 1;
      
      if (!medPatients[name]) {
        medPatients[name] = new Set();
      }
      medPatients[name].add(rx.patientName);

      if (!medDosages[name]) {
        medDosages[name] = new Set();
      }
      if (m.dosage) {
        medDosages[name].add(m.dosage);
      }
    });
  });

  // Prepare Recharts medicine data
  const rxMedicineData = Object.keys(medFrequency).map(name => {
    const origMed = medicines.find(m => m.name.toLowerCase() === name.toLowerCase());
    return {
      name,
      count: medFrequency[name],
      patientCount: medPatients[name].size,
      dosages: Array.from(medDosages[name]).join(', '),
      category: origMed?.category || 'General',
      stock: origMed?.stock ?? 0,
      minStock: origMed?.minStockLevel ?? 20,
      price: origMed?.price ?? 0,
      genericName: origMed?.genericName || 'N/A'
    };
  }).sort((a, b) => b.count - a.count);

  // Timeline of daily prescription volume
  const timelineMap = {};
  
  // Initialize last 30 days dates so the chart is filled nicely
  if (rxTimeframe === '30days') {
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      timelineMap[dateStr] = 0;
    }
  }

  // Populate counts
  filteredRx.forEach(rx => {
    const rxDateStr = rx.date;
    if (rxTimeframe === '30days') {
      if (timelineMap[rxDateStr] !== undefined) {
        timelineMap[rxDateStr] += 1;
      }
    } else {
      timelineMap[rxDateStr] = (timelineMap[rxDateStr] || 0) + 1;
    }
  });

  const timelineData = Object.keys(timelineMap).map(date => ({
    date,
    count: timelineMap[date]
  })).sort((a, b) => a.date.localeCompare(b.date));

  const totalRxCount = filteredRx.length;
  const uniqueMedsCount = rxMedicineData.length;
  const totalMedPrescribedOccurrences = rxMedicineData.reduce((sum, item) => sum + item.count, 0);
  const avgMedsPerRx = totalRxCount > 0 ? (totalMedPrescribedOccurrences / totalRxCount).toFixed(1) : '0.0';
  const topPrescribedDrug = rxMedicineData[0]?.name || 'None';
  const topPrescribedDrugCount = rxMedicineData[0]?.count || 0;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 border border-slate-800 text-[11px] rounded-lg space-y-1 shadow-lg">
          <p className="font-bold text-blue-400">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="font-semibold">
              <span className="text-slate-400">{entry.name}:</span>{' '}
              <span className="text-emerald-400">{entry.value}</span>
            </p>
          ))}
          {payload[0]?.payload?.genericName && (
            <p className="text-[9px] text-slate-400 font-mono italic">
              Generic: {payload[0].payload.genericName}
            </p>
          )}
          {payload[0]?.payload?.patientCount !== undefined && (
            <p className="text-[9px] text-slate-300">
              Patients reached: {payload[0].payload.patientCount}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Calculate tailored metrics for this specific doctor
  const doctorAppointments = appointments.filter(a => a.doctorId === doctorId);
  const totalMyAppointments = doctorAppointments.length;
  const pendingMyAppointments = doctorAppointments.filter(a => a.status === 'pending').length;
  const acceptedMyAppointments = doctorAppointments.filter(a => a.status === 'accepted').length;
  const completedMyAppointments = doctorAppointments.filter(a => a.status === 'completed').length;

  // Distinct patients treated by this doctor
  const treatedPatientIds = new Set([
    ...doctorAppointments.map(a => a.patientId),
    ...prescriptions.filter(p => p.doctorId === doctorId).map(p => p.patientId)
  ]);
  const myPatients = patients.filter(p => treatedPatientIds.has(p.id));

  // Lab orders requested by this doctor
  const myLabReports = labReports.filter(l => l.requestedBy === doctorName);

  // Prescriptions issued by this doctor
  const myPrescriptions = prescriptions.filter(p => p.doctorId === doctorId);

  // Earnings calculation (direct profile value + calculated from completed appointments)
  const calculatedEarnings = completedMyAppointments * (doctorProfile?.consultationFee || 150);
  const baseEarnings = doctorProfile?.earnings || 0;
  const totalEarnings = baseEarnings + calculatedEarnings;

  // Handle Prescription Submission
  const handleDispatchPrescription = async () => {
    if (!activeConsultation) return;
    if (!localDiagnosis.trim()) {
      alert('Please specify a clinical diagnosis before dispatching.');
      return;
    }
    if (localRxMeds.length === 0) {
      alert('Add at least one drug formulation to the prescription.');
      return;
    }

    setIsPrescribing(true);
    try {
      const response = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: activeConsultation.id,
          patientId: activeConsultation.patientId,
          patientName: activeConsultation.patientName,
          doctorId: activeConsultation.doctorId,
          doctorName: activeConsultation.doctorName,
          diagnosis: localDiagnosis,
          medicines: localRxMeds.map(m => ({ ...m, status: 'pending' })),
          notes: localRxNotes
        })
      });

      if (response.ok) {
        // Mark appointment as completed
        await setAppointmentStatus(activeConsultation.id, 'completed');
        alert(`Digital Prescription dispatched for ${activeConsultation.patientName}! Appointment marked as completed.`);
        
        // Reset states
        setLocalDiagnosis('');
        setLocalRxMeds([]);
        setLocalRxNotes('');
        setActiveConsultation(null);
        await refreshAllData();
      } else {
        alert('Failed to dispatch prescription.');
      }
    } catch {
      alert('Communication offline.');
    } finally {
      setIsPrescribing(false);
    }
  };

  // Handle Lab Diagnostic Request
  const handleRequestLab = async (e) => {
    e.preventDefault();
    if (!activeConsultation) return;

    setIsOrderingLab(true);
    try {
      const response = await fetch('/api/lab-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: activeConsultation.patientId,
          patientName: activeConsultation.patientName,
          testName: labTestName,
          requestedBy: doctorName,
          testDate: new Date().toISOString().slice(0, 10),
          status: 'pending',
          result: '',
          notes: labNotes,
          fileUrl: '',
          uploadedBy: ''
        })
      });

      if (response.ok) {
        alert(`Lab Diagnostic request for "${labTestName}" dispatched to the Laboratory.`);
        setLabNotes('');
        await refreshAllData();
      } else {
        alert('Failed to submit lab order.');
      }
    } catch {
      alert('Server communication error.');
    } finally {
      setIsOrderingLab(false);
    }
  };

  // Handle Billing Invoice Creation
  const handleCreateBill = async (e) => {
    e.preventDefault();
    if (!activeConsultation) return;

    setIsBilling(true);
    try {
      const totalAmount = billItems.reduce((sum, item) => sum + item.amount, 0);
      const tax = parseFloat((totalAmount * 0.1).toFixed(2)); // 10% tax
      const discount = 0;

      const response = await fetch('/api/bills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: activeConsultation.patientId,
          patientName: activeConsultation.patientName,
          items: billItems,
          totalAmount: totalAmount + tax - discount,
          tax,
          discount,
          status: 'unpaid'
        })
      });

      if (response.ok) {
        alert(`Clinical Invoice generated successfully. Sent to Front Desk / Patient Portal.`);
        // Reset billing items to include base consultation fee
        setBillItems([{ description: `Cardiology Consultation (${doctorName})`, amount: doctorProfile?.consultationFee || 150 }]);
      } else {
        alert('Failed to generate bill.');
      }
    } catch {
      alert('Billing service offline.');
    } finally {
      setIsBilling(false);
    }
  };

  // Add customized medical history record to Patient EHR
  const handleAddHistoryItem = async (patientId) => {
    if (!newHistoryItem.trim()) return;
    const patient = patients.find(p => p.id === patientId);
    if (!patient) return;

    const updatedHistory = [...patient.medicalHistory, newHistoryItem];

    try {
      const response = await fetch(`/api/patients/${patientId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicalHistory: updatedHistory })
      });

      if (response.ok) {
        alert('EHR health history timeline updated.');
        setNewHistoryItem('');
        await refreshAllData();
      } else {
        alert('Failed to update patient history.');
      }
    } catch {
      alert('Error updating patient EHR.');
    }
  };

  // Standard QR rendering
  const renderMiniQR = (qrString) => {
    return (
      <div className="border border-slate-200 bg-white p-1 rounded inline-block shadow-sm">
        <div className="grid grid-cols-6 gap-0.5 w-12 h-12 bg-white p-0.5">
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
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-800 via-blue-900 to-indigo-950 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-2xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 font-extrabold px-2.5 py-0.5 rounded-full text-[9px] uppercase border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                ACTIVE DUTY DESK
              </span>
              <span className="bg-blue-500/30 text-blue-200 font-black px-2 py-0.5 rounded text-[9px] uppercase">
                {doctorProfile?.department} DEPT
              </span>
            </div>
            <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
              <HeartPulse className="w-6 h-6 text-emerald-400 animate-pulse" />
              {doctorName}
            </h2>
            <p className="text-slate-300 text-xs max-w-xl font-medium leading-relaxed">
              Specialized in <strong className="text-white">{doctorProfile?.specialization}</strong>. Check and manage pending appointments, review patient diagnostic history, and dispatch real-time digital prescriptions directly from your medical desk.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 text-right min-w-48">
            <span className="text-[9px] font-black uppercase tracking-wider text-slate-300 block">Total Doctor Earnings</span>
            <span className="text-2xl font-black text-white block mt-1">₹{totalEarnings.toLocaleString()}</span>
            <span className="text-[9px] font-mono text-emerald-400 block mt-1">Consultation Tariff: ₹{doctorProfile?.consultationFee || 150}</span>
          </div>
        </div>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-blue-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider">My Appointments</span>
            <Calendar className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-black text-slate-900">{totalMyAppointments}</span>
            <span className="text-amber-500 text-[9px] font-bold uppercase">{pendingMyAppointments} Pending Action</span>
          </div>
          <div className="flex justify-between text-[9px] font-semibold text-slate-500 mt-2.5 pt-2 border-t border-slate-100">
            <span>Accepted: {acceptedMyAppointments}</span>
            <span>Completed: {completedMyAppointments}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider">My Treated Patients</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-black text-slate-900">{myPatients.length}</span>
            <span className="text-emerald-500 text-[9px] font-black uppercase">Active EHR Directory</span>
          </div>
          <div className="text-[9px] text-slate-500 mt-2.5 pt-2 border-t border-slate-100 font-mono truncate">
            Last seen: {myPatients[0]?.name || 'N/A'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider">Lab Diagnostic Requests</span>
            <FlaskConical className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-black text-slate-900">{myLabReports.length}</span>
            <span className="text-indigo-500 text-[9px] font-bold uppercase">
              {myLabReports.filter(l => l.status === 'pending').length} Pending Lab
            </span>
          </div>
          <div className="flex justify-between text-[9px] font-semibold text-slate-500 mt-2.5 pt-2 border-t border-slate-100">
            <span>Completed: {myLabReports.filter(l => l.status === 'completed').length}</span>
            <span>Requested by me</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-purple-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[9px] font-black uppercase tracking-wider">Dispatched Prescriptions</span>
            <Pill className="w-4 h-4 text-purple-500" />
          </div>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-black text-slate-900">{myPrescriptions.length}</span>
            <span className="text-purple-500 text-[9px] font-black uppercase">Digital Pharmacy Sent</span>
          </div>
          <div className="text-[9px] text-slate-500 mt-2.5 pt-2 border-t border-slate-100 font-mono truncate">
            Formulations: {myPrescriptions.reduce((sum, p) => sum + p.medicines.length, 0)} items
          </div>
        </div>
      </div>

      {/* Inner Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white p-1 rounded-xl shadow-sm">
        <button
          onClick={() => { setDashboardTab('consultations'); }}
          className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            dashboardTab === 'consultations' 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Daily Appointments & Consultations ({pendingMyAppointments + acceptedMyAppointments})
        </button>
        <button
          onClick={() => { setDashboardTab('patients'); }}
          className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            dashboardTab === 'patients' 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          My Treated Patients EHR ({myPatients.length})
        </button>
        <button
          onClick={() => { setDashboardTab('lab_orders'); }}
          className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            dashboardTab === 'lab_orders' 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          My Laboratory Orders ({myLabReports.length})
        </button>
        <button
          onClick={() => { setDashboardTab('rx_history'); }}
          className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            dashboardTab === 'rx_history' 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" />
          Prescription History ({myPrescriptions.length})
        </button>
        <button
          onClick={() => { setDashboardTab('rx_analytics'); }}
          className={`flex-1 py-3 text-center text-xs font-black uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 ${
            dashboardTab === 'rx_analytics' 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Prescription Analytics
        </button>
      </div>

      {/* Main Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={dashboardTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
        >
          {/* consultations TAB */}
          {dashboardTab === 'consultations' && (
            <div className="space-y-4">
              {/* Schedule Mode Switcher Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">Doctor Appointments & Schedule Console</h3>
                    <p className="text-[10px] text-slate-400">View interactive calendar schedule, manage patient checkups & accept requests.</p>
                  </div>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl gap-1 text-[10px] font-bold">
                  <button
                    onClick={() => setScheduleMode('calendar')}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                      scheduleMode === 'calendar' ? 'bg-blue-600 text-white shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Interactive Calendar Schedule</span>
                  </button>
                  <button
                    onClick={() => setScheduleMode('queue')}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                      scheduleMode === 'queue' ? 'bg-blue-600 text-white shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Appointments Queue ({pendingMyAppointments} Pending)</span>
                  </button>
                </div>
              </div>

              {scheduleMode === 'calendar' ? (
                <AppointmentCalendar
                  userRole="Doctor"
                  currentUser={currentUser}
                  appointments={appointments}
                  doctors={doctors}
                  patients={patients}
                  setAppointmentStatus={setAppointmentStatus}
                  refreshAllData={refreshAllData}
                  setToast={setToast}
                  onStartConsultation={(appt) => {
                    setActiveConsultation(appt);
                    setScheduleMode('queue');
                    setBillItems([{ description: `Consultation (${doctorName})`, amount: doctorProfile?.consultationFee || 150 }]);
                  }}
                />
              ) : (
                <div className="grid grid-cols-12 gap-6">
              {/* Appointments List */}
              <div className={`${activeConsultation ? 'col-span-6' : 'col-span-12'} transition-all duration-300 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col`}>
                <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50 rounded-t-xl">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-tight">Active Appointments Queue</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Filter, approve, and start patient checkups.</p>
                  </div>

                  <div className="flex gap-2 text-[10px]">
                    <div className="flex items-center gap-2 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg shadow-inner">
                      <Search className="w-3.5 h-3.5 text-slate-400" />
                      <input 
                        type="text" 
                        value={apptSearch}
                        onChange={e => setApptSearch(e.target.value)}
                        placeholder="Search patient..." 
                        className="bg-transparent border-none focus:ring-0 outline-none w-32 font-medium text-slate-700" 
                      />
                    </div>

                    <select
                      value={apptStatusFilter}
                      onChange={e => setApptStatusFilter(e.target.value)}
                      className="bg-white border border-slate-200 px-2 py-1.5 rounded-lg text-slate-600 outline-none font-bold"
                    >
                      <option value="all">All Vitals</option>
                      <option value="pending">Pending Review</option>
                      <option value="accepted">Accepted / Checked-In</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-3">Patient Profile</th>
                        <th className="px-5 py-3">Date & Time</th>
                        <th className="px-5 py-3">Symptom Context</th>
                        <th className="px-5 py-3">Type</th>
                        <th className="px-5 py-3 text-center">Status</th>
                        <th className="px-5 py-3 text-right">Action Desk</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[11px]">
                      {doctorAppointments
                        .filter(a => {
                          const matchesSearch = a.patientName.toLowerCase().includes(apptSearch.toLowerCase());
                          const matchesFilter = apptStatusFilter === 'all' || a.status === apptStatusFilter;
                          return matchesSearch && matchesFilter;
                        })
                        .map(appt => (
                          <tr key={appt.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-5 py-3.5 font-bold text-slate-800 flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-black text-[10px]">
                                {appt.patientName.charAt(0)}
                              </span>
                              <div>
                                <div>{appt.patientName}</div>
                                <span className="text-[9px] text-slate-400 font-mono">ID: {appt.patientId}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-slate-500 font-semibold">{appt.dateTime.replace('T', ' ')}</td>
                            <td className="px-5 py-3.5 text-slate-600 font-medium italic max-w-[180px] truncate">"{appt.reason}"</td>
                            <td className="px-5 py-3.5">
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                                appt.type === 'online' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                              }`}>
                                {appt.type}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              <span className={`px-2 py-0.5 rounded-full font-black text-[8px] uppercase tracking-wider ${
                                appt.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                                appt.status === 'accepted' ? 'bg-blue-100 text-blue-800 animate-pulse' :
                                appt.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {appt.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="flex gap-1.5 justify-end">
                                {appt.status === 'pending' && (
                                  <>
                                    <button 
                                      onClick={() => setAppointmentStatus(appt.id, 'accepted')}
                                      className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] py-1 px-2.5 rounded-lg flex items-center gap-1 transition-colors uppercase"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      Accept
                                    </button>
                                    <button 
                                      onClick={() => setAppointmentStatus(appt.id, 'rejected')}
                                      className="bg-red-100 hover:bg-red-200 text-red-700 font-bold text-[10px] p-1 rounded-lg transition-colors"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {appt.status === 'accepted' && (
                                  <button 
                                    onClick={() => {
                                      setActiveConsultation(appt);
                                      setBillItems([{ description: `Cardiology Consultation (${doctorName})`, amount: doctorProfile?.consultationFee || 150 }]);
                                    }}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] py-1 px-3 rounded-lg flex items-center gap-1 transition-colors uppercase tracking-wider shadow-sm"
                                  >
                                    <Stethoscope className="w-3.5 h-3.5 animate-bounce" />
                                    Treat Patient
                                  </button>
                                )}
                                {appt.status === 'completed' && (
                                  <span className="text-slate-400 font-black text-[9px] uppercase font-mono bg-slate-100 px-2 py-0.5 rounded">Treatment Finalized</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      }
                      {doctorAppointments.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center text-slate-400 italic py-8">
                            No appointments allocated on your queue registry.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Active Consultation Panel */}
              {activeConsultation && (
                <div className="col-span-6 bg-white border border-blue-200 rounded-xl shadow-lg flex flex-col relative overflow-hidden animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                  
                  {/* Panel Header */}
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 mt-1.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-sm">
                        Rx
                      </div>
                      <div>
                        <h4 className="font-black text-slate-800 text-xs uppercase tracking-tight">Active Consultation Desk</h4>
                        <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold uppercase mt-1 inline-block">
                          Patient: {activeConsultation.patientName}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => setActiveConsultation(null)}
                      className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1 rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* EHR Mini Patient Context */}
                  <div className="p-4 bg-blue-50/50 border-b border-slate-200/60 grid grid-cols-12 gap-3 text-[10px]">
                    <div className="col-span-8 space-y-1 text-slate-600 font-medium">
                      <div><strong className="text-slate-700">Medical Record:</strong> {activeConsultation.patientId}</div>
                      <div>
                        <strong className="text-slate-700">Diagnosis Intention:</strong> "{activeConsultation.reason}"
                      </div>
                      <div>
                        <strong className="text-slate-700">Clinical Timeline:</strong> {activeConsultation.dateTime.replace('T', ' ')}
                      </div>
                    </div>
                    <div className="col-span-4 flex justify-end items-center">
                      {renderMiniQR(`MEDISYNC-${activeConsultation.patientId}`)}
                    </div>
                  </div>

                  {/* Consultation Interactive Modules Accordion */}
                  <div className="flex-1 p-5 space-y-6 overflow-y-auto max-h-[600px]">
                    
                    {/* Prescription Form */}
                    <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <h5 className="font-black text-slate-700 uppercase text-[9px] flex items-center gap-1">
                        <Pill className="w-3.5 h-3.5 text-purple-600" />
                        A. Formulate Digital Prescription & Diagnosis
                      </h5>

                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Consultation Diagnosis</label>
                          <input 
                            type="text" 
                            value={localDiagnosis} 
                            onChange={e => setLocalDiagnosis(e.target.value)}
                            placeholder="e.g. Essential Hypertension, Grade II stable status" 
                            className="w-full text-xs p-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>

                        {/* Medications Builder */}
                        <div className="space-y-2">
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Prescribed Drug Formulations</label>
                          
                          {/* Rx Added List */}
                          <div className="space-y-1.5">
                            {localRxMeds.map((m, idx) => (
                              <div key={idx} className="bg-white border border-slate-200 text-slate-800 px-3 py-1.5 rounded-lg flex justify-between items-center text-[11px] shadow-sm">
                                <div>
                                  <strong className="text-blue-600 font-bold">{m.name}</strong> - <span className="font-medium text-slate-600">{m.dosage} ({m.frequency}) for {m.duration}</span>
                                </div>
                                <button 
                                  onClick={() => setLocalRxMeds(localRxMeds.filter((_, i) => i !== idx))} 
                                  className="text-red-500 hover:text-red-700 font-black text-[9px] uppercase tracking-wider bg-red-50 px-1.5 py-0.5 rounded"
                                >
                                  Delete
                                </button>
                              </div>
                            ))}
                          </div>

                          {/* Meds Input Form */}
                          <div className="grid grid-cols-12 gap-1 bg-white p-2 rounded-lg border border-slate-200/80">
                            <select
                              value={medInput.name}
                              onChange={e => {
                                const matched = medicines.find(m => m.name === e.target.value);
                                setMedInput({
                                  ...medInput,
                                  name: e.target.value,
                                  dosage: matched ? '1 Tablet' : ''
                                });
                              }}
                              className="col-span-5 text-[10px] p-1 border border-slate-200 rounded outline-none bg-white font-medium text-slate-700"
                            >
                              <option value="">-- Choose Drug --</option>
                              {medicines.map(m => (
                                <option key={m.id} value={m.name}>
                                  {m.name} ({m.stock} In Stock)
                                </option>
                              ))}
                            </select>

                            <input 
                              type="text" 
                              placeholder="Dose" 
                              value={medInput.dosage} 
                              onChange={e => setMedInput({...medInput, dosage: e.target.value})}
                              className="col-span-2 text-[10px] p-1.5 border border-slate-200 rounded outline-none"
                            />
                            <input 
                              type="text" 
                              placeholder="Freq" 
                              value={medInput.frequency} 
                              onChange={e => setMedInput({...medInput, frequency: e.target.value})}
                              className="col-span-3 text-[10px] p-1.5 border border-slate-200 rounded outline-none"
                            />
                            <input 
                              type="text" 
                              placeholder="Days" 
                              value={medInput.duration} 
                              onChange={e => setMedInput({...medInput, duration: e.target.value})}
                              className="col-span-2 text-[10px] p-1.5 border border-slate-200 rounded outline-none"
                            />

                            <button 
                              type="button"
                              onClick={() => {
                                if (!medInput.name) return;
                                setLocalRxMeds([...localRxMeds, medInput]);
                                setMedInput({ name: '', dosage: '', frequency: '', duration: '' });
                              }}
                              className="col-span-12 mt-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-1 text-[9px] rounded uppercase transition-colors"
                            >
                              + Add Item To Prescription
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Prescription Notes / Advice</label>
                          <textarea 
                            rows={2} 
                            value={localRxNotes}
                            onChange={e => setLocalRxNotes(e.target.value)}
                            placeholder="e.g. Take after meals, maintain low sodium intake..." 
                            className="w-full text-xs p-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          />
                        </div>

                        <button 
                          onClick={handleDispatchPrescription}
                          disabled={isPrescribing}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-xs py-2.5 rounded-xl uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
                        >
                          <Pill className="w-4 h-4" />
                          {isPrescribing ? 'Dispatching Digital Rx...' : 'Dispatch Prescription & Complete Appt'}
                        </button>
                      </div>
                    </div>

                    {/* Order Lab Diagnostic Test */}
                    <form onSubmit={handleRequestLab} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <h5 className="font-black text-slate-700 uppercase text-[9px] flex items-center gap-1">
                        <FlaskConical className="w-3.5 h-3.5 text-indigo-600" />
                        B. Order Laboratory Diagnostic Workup
                      </h5>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Diagnostic Test Profile</label>
                          <select 
                            value={labTestName} 
                            onChange={e => setLabTestName(e.target.value)}
                            className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white outline-none font-medium text-slate-700"
                          >
                            <option value="Lipid Panel">Lipid Panel</option>
                            <option value="Complete Blood Count (CBC)">Complete Blood Count (CBC)</option>
                            <option value="Electrocardiogram (ECG)">Electrocardiogram (ECG)</option>
                            <option value="Thyroid Function Test">Thyroid Function Test</option>
                            <option value="HbA1c Glycated Hemoglobin">HbA1c Glycated Hemoglobin</option>
                            <option value="Echocardiogram Diagnostic">Echocardiogram Diagnostic</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Test Order Priority</label>
                          <input 
                            type="text" 
                            disabled 
                            value="STAT / Routine Clinical" 
                            className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-slate-100 text-slate-500 font-bold"
                          />
                        </div>
                      </div>

                      <div>
                        <textarea 
                          rows={2} 
                          value={labNotes}
                          onChange={e => setLabNotes(e.target.value)}
                          placeholder="Specific lab technician instructions or focus areas..." 
                          className="w-full text-xs p-2 border border-slate-200 rounded-lg outline-none bg-white"
                        />
                      </div>

                      <button 
                        type="submit"
                        disabled={isOrderingLab}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-2 rounded-xl uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                      >
                        <FlaskConical className="w-4 h-4" />
                        {isOrderingLab ? 'Transmitting Order...' : 'Dispatch Lab Order'}
                      </button>
                    </form>

                    {/* Generate Patient Invoice */}
                    <form onSubmit={handleCreateBill} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <h5 className="font-black text-slate-700 uppercase text-[9px] flex items-center gap-1">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                        C. Generate Consultation Billing Invoice
                      </h5>

                      <div className="space-y-2">
                        {billItems.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs bg-white p-2 rounded-lg border border-slate-200">
                            <span className="font-semibold text-slate-700">{item.description}</span>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-emerald-600">₹{item.amount}</span>
                              {idx > 0 && (
                                <button 
                                  type="button" 
                                  onClick={() => setBillItems(billItems.filter((_, i) => i !== idx))} 
                                  className="text-red-500 text-[9px] font-black uppercase"
                                >
                                  x
                                </button>
                              )}
                            </div>
                          </div>
                        ))}

                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Add procedures / add-on item..." 
                            value={customBillItem.description}
                            onChange={e => setCustomBillItem({ ...customBillItem, description: e.target.value })}
                            className="flex-1 text-xs p-1.5 border border-slate-200 rounded bg-white"
                          />
                          <input 
                            type="number" 
                            placeholder="Fee (₹)" 
                            value={customBillItem.amount || ''}
                            onChange={e => setCustomBillItem({ ...customBillItem, amount: parseFloat(e.target.value) || 0 })}
                            className="w-20 text-xs p-1.5 border border-slate-200 rounded bg-white"
                          />
                          <button 
                            type="button"
                            onClick={() => {
                              if (!customBillItem.description || !customBillItem.amount) return;
                              setBillItems([...billItems, customBillItem]);
                              setCustomBillItem({ description: '', amount: 0 });
                            }}
                            className="bg-emerald-600 text-white text-[10px] font-bold px-2.5 rounded uppercase"
                          >
                            + Add
                          </button>
                        </div>
                      </div>

                      <button 
                        type="submit"
                        disabled={isBilling}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 rounded-xl uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                      >
                        <IndianRupee className="w-4 h-4" />
                        {isBilling ? 'Generating Bill...' : 'Send Bill Invoice to Front Desk'}
                      </button>
                    </form>

                  </div>
                </div>
              )}
            </div>
            )}
          </div>
          )}

          {/* patients TAB */}
          {dashboardTab === 'patients' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-500">Treated Patients Electronic Health Records (EHR)</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Comprehensive profile records, allergies, diagnosis histories, and AI summarize tool.</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  <input 
                    type="text" 
                    value={patientSearch} 
                    onChange={e => setPatientSearch(e.target.value)}
                    placeholder="Search my patients EHR..." 
                    className="bg-transparent border-none outline-none text-xs font-medium text-slate-700 w-48"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 gap-6">
                <div className={`${selectedPatientId ? 'col-span-5' : 'col-span-12'} transition-all duration-300 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`}>
                  {myPatients
                    .filter(p => p.name.toLowerCase().includes(patientSearch.toLowerCase()) || p.id.toLowerCase().includes(patientSearch.toLowerCase()))
                    .map(patient => (
                      <div 
                        key={patient.id} 
                        onClick={() => setSelectedPatientId(patient.id)}
                        className={`bg-white border p-4 rounded-xl cursor-pointer transition-all hover:shadow-md ${
                          selectedPatientId === patient.id ? 'border-blue-500 ring-2 ring-blue-100 shadow-md' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-black text-sm">
                              {patient.name.charAt(0)}
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-800 text-sm">{patient.name}</h4>
                              <span className="text-[9px] font-mono text-slate-400">ID: {patient.id}</span>
                            </div>
                          </div>
                          <span className="bg-red-50 text-red-700 border border-red-100 text-[9px] font-extrabold px-2 py-0.5 rounded">
                            {patient.bloodGroup}
                          </span>
                        </div>

                        <div className="mt-4 text-[10px] space-y-1 text-slate-500 border-t border-slate-100 pt-3">
                          <div><strong className="text-slate-700">DOB / Age:</strong> {patient.dob} ({calculateAge(patient.dob)} yrs)</div>
                          <div><strong className="text-slate-700">Phone:</strong> {patient.phone}</div>
                          <div><strong className="text-slate-700">Medical History:</strong> {patient.medicalHistory.length} tags logged</div>
                        </div>

                        <div className="mt-3 flex justify-end">
                          <button className="text-blue-600 font-black text-[9px] uppercase tracking-wider flex items-center gap-1 hover:underline">
                            <Eye className="w-3 h-3" /> View Comprehensive EHR
                          </button>
                        </div>
                      </div>
                    ))}
                  {myPatients.length === 0 && (
                    <div className="col-span-full text-center text-slate-400 py-12 italic bg-white rounded-xl border border-dashed border-slate-200">
                      No treated patients found in your active clinical history.
                    </div>
                  )}
                </div>

                {/* Selected Patient EHR Detailed View */}
                {selectedPatientId && (
                  <div className="col-span-7 bg-white border border-slate-200 rounded-xl shadow-lg p-6 space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    {(() => {
                      const p = patients.find(patient => patient.id === selectedPatientId);
                      if (!p) return <div>Patient profile unavailable</div>;

                      const patientPrescriptions = prescriptions.filter(rx => rx.patientId === p.id);
                      const patientLabs = labReports.filter(lab => lab.patientId === p.id);

                      return (
                        <div className="space-y-6">
                          <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-blue-500/20">
                                {p.name.charAt(0)}
                              </div>
                              <div>
                                <h3 className="font-black text-slate-800 text-base">{p.name}</h3>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] font-mono text-slate-400">EHR File: {p.id}</span>
                                  <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded">
                                    {p.gender}, {calculateAge(p.dob)} yrs
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button 
                              onClick={() => setSelectedPatientId(null)}
                              className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1.5 rounded-full"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          {/* AI Patient Summary Card */}
                          <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-xl p-4 shadow-md space-y-3">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
                                <h4 className="font-black uppercase text-[10px] tracking-wider text-amber-200">
                                  Clinical AI Health Profile Summarizer
                                </h4>
                              </div>

                              <button 
                                onClick={() => triggerAiSummary(p.id)}
                                disabled={aiSummaryLoading}
                                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[9px] px-3 py-1 rounded-lg uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer shadow-sm"
                              >
                                {aiSummaryLoading ? 'Analyzing EHR...' : 'Generate AI Summary'}
                              </button>
                            </div>

                            {aiSummary ? (
                              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg text-xs leading-relaxed font-medium text-slate-100 space-y-2 border border-white/10">
                                <p>{aiSummary}</p>
                              </div>
                            ) : (
                              <p className="text-[10px] text-slate-300 italic">
                                Click "Generate AI Summary" to synthesize this patient's full medical history, prescriptions, and lab diagnostics using Gemini 2.5 Flash.
                              </p>
                            )}
                          </div>

                          {/* EHR Medical History Timelines */}
                          <div className="space-y-3">
                            <h4 className="font-black text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1.5">
                              <FileCheck className="w-4 h-4 text-blue-600" />
                              Logged Clinical Conditions & Allergies
                            </h4>

                            <div className="flex flex-wrap gap-2">
                              {p.medicalHistory.map((history, idx) => (
                                <span key={idx} className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                                  {history}
                                </span>
                              ))}
                            </div>

                            <div className="flex gap-2 pt-1">
                              <input 
                                type="text" 
                                value={newHistoryItem}
                                onChange={e => setNewHistoryItem(e.target.value)}
                                placeholder="Add new diagnosis tag to EHR..." 
                                className="flex-1 text-xs p-2 border border-slate-200 rounded-lg outline-none bg-white"
                              />
                              <button 
                                onClick={() => handleAddHistoryItem(p.id)}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-3 rounded-lg uppercase tracking-wider"
                              >
                                + Tag
                              </button>
                            </div>
                          </div>

                          {/* Patient Prescriptions Log */}
                          <div className="space-y-3 border-t border-slate-100 pt-4">
                            <h4 className="font-black text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1.5">
                              <Pill className="w-4 h-4 text-purple-600" />
                              Historical Prescriptions Dispatched
                            </h4>

                            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                              {patientPrescriptions.map(rx => (
                                <div key={rx.id} className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs space-y-1">
                                  <div className="flex justify-between items-center">
                                    <strong className="text-blue-600">{rx.diagnosis}</strong>
                                    <span className="text-[9px] font-mono text-slate-400">{rx.date}</span>
                                  </div>
                                  <div className="text-[10px] text-slate-600 font-medium">
                                    Meds: {rx.medicines.map(m => `${m.name} (${m.dosage})`).join(', ')}
                                  </div>
                                </div>
                              ))}
                              {patientPrescriptions.length === 0 && (
                                <div className="text-slate-400 text-xs italic py-2">No prior prescriptions logged.</div>
                              )}
                            </div>
                          </div>

                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* lab_orders TAB */}
          {dashboardTab === 'lab_orders' && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-500">My Requested Diagnostic Lab Orders</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Track laboratory processing status, test results, and uploaded file attachments.</p>
                </div>
                <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-[9px] font-black uppercase px-2.5 py-1 rounded-full">
                  {myLabReports.length} Orders Sent
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Order ID</th>
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-5 py-3">Test Requested</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Diagnostic Findings / Files</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {myLabReports.map(lab => (
                      <tr key={lab.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-3 font-mono font-bold text-slate-600">{lab.id}</td>
                        <td className="px-5 py-3 font-bold text-slate-800">{lab.patientName}</td>
                        <td className="px-5 py-3 text-indigo-600 font-bold">{lab.testName}</td>
                        <td className="px-5 py-3 font-mono text-slate-500">{lab.testDate}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2 py-0.5 rounded-full font-black text-[8px] uppercase tracking-wider ${
                            lab.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 animate-pulse'
                          }`}>
                            {lab.status}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          {lab.result ? (
                            <div className="space-y-1">
                              <span className="font-semibold text-slate-700 block">{lab.result}</span>
                              {lab.fileUrl && (
                                <a href={lab.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 font-bold hover:underline flex items-center gap-1 text-[9px]">
                                  <FileText className="w-3 h-3" /> View Diagnostic Attachment
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[10px]">Awaiting Lab Staff Results...</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {myLabReports.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center text-slate-400 italic py-8">
                          You have not submitted any laboratory orders yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* rx_history TAB */}
          {dashboardTab === 'rx_history' && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-500">My Dispatched Prescription Register</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Historical log of digital prescriptions generated during consultations.</p>
                </div>
                <span className="bg-purple-50 text-purple-700 border border-purple-100 text-[9px] font-black uppercase px-2.5 py-1 rounded-full">
                  {myPrescriptions.length} Prescriptions Issued
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-5 py-3">Rx ID</th>
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-5 py-3">Diagnosis</th>
                      <th className="px-5 py-3">Prescribed Medicines</th>
                      <th className="px-5 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {myPrescriptions.map(rx => (
                      <tr key={rx.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-3 font-mono font-bold text-purple-600">{rx.id}</td>
                        <td className="px-5 py-3 font-bold text-slate-800">{rx.patientName}</td>
                        <td className="px-5 py-3 font-semibold text-slate-700">{rx.diagnosis}</td>
                        <td className="px-5 py-3">
                          <div className="flex flex-wrap gap-1">
                            {rx.medicines.map((m, idx) => (
                              <span key={idx} className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-[9px] font-semibold">
                                {m.name} ({m.dosage})
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-3 font-mono text-slate-500">{rx.date}</td>
                      </tr>
                    ))}
                    {myPrescriptions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center text-slate-400 italic py-8">
                          No prescriptions issued yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* rx_analytics TAB */}
          {dashboardTab === 'rx_analytics' && (
            <div className="space-y-6">
              {/* Analytics Top Control Bar */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-500">Prescription Analytics & Trends Console</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Visualize prescription trends, top drugs, and patient reach.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[10px]">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                    <button 
                      onClick={() => setRxScope('my')} 
                      className={`px-3 py-1 rounded font-bold uppercase transition-all ${
                        rxScope === 'my' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      My Prescriptions
                    </button>
                    <button 
                      onClick={() => setRxScope('all')} 
                      className={`px-3 py-1 rounded font-bold uppercase transition-all ${
                        rxScope === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Hospital-Wide
                    </button>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                    <button 
                      onClick={() => setRxTimeframe('30days')} 
                      className={`px-3 py-1 rounded font-bold uppercase transition-all ${
                        rxTimeframe === '30days' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Last 30 Days
                    </button>
                    <button 
                      onClick={() => setRxTimeframe('all')} 
                      className={`px-3 py-1 rounded font-bold uppercase transition-all ${
                        rxTimeframe === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      All Time
                    </button>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                    <button 
                      onClick={() => setChartStyle('bar')} 
                      className={`px-3 py-1 rounded font-bold uppercase transition-all ${
                        chartStyle === 'bar' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Bar View
                    </button>
                    <button 
                      onClick={() => setChartStyle('area')} 
                      className={`px-3 py-1 rounded font-bold uppercase transition-all ${
                        chartStyle === 'area' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Timeline View
                    </button>
                  </div>
                </div>
              </div>

              {/* Analytics Key Numbers Bar */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Filtered Prescriptions</span>
                  <span className="text-2xl font-black text-slate-900 block mt-1">{totalRxCount}</span>
                  <span className="text-[9px] text-slate-500 mt-1 block">In selected scope</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Unique Drug Formulations</span>
                  <span className="text-2xl font-black text-blue-600 block mt-1">{uniqueMedsCount}</span>
                  <span className="text-[9px] text-slate-500 mt-1 block">Distinct drugs prescribed</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Average Items Per Rx</span>
                  <span className="text-2xl font-black text-emerald-600 block mt-1">{avgMedsPerRx}</span>
                  <span className="text-[9px] text-slate-500 mt-1 block">Formulations per visit</span>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block">Most Prescribed Formulation</span>
                  <span className="text-base font-black text-purple-600 truncate block mt-1">{topPrescribedDrug}</span>
                  <span className="text-[9px] text-slate-500 mt-1 block">{topPrescribedDrugCount} total occurrences</span>
                </div>
              </div>

              {/* Main Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">
                        {chartStyle === 'bar' ? 'Top Prescribed Formulations' : 'Prescription Volume Over Time'}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {chartStyle === 'bar' 
                          ? 'Frequency of specific medicine names across filtered records' 
                          : 'Timeline of written digital prescriptions'}
                      </p>
                    </div>
                    <span className="text-[9px] bg-slate-100 text-slate-600 font-mono px-2 py-0.5 rounded font-bold uppercase">
                      Interactive Visualizer
                    </span>
                  </div>

                  <div className="h-72 w-full">
                    {filteredRx.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <TrendingUp className="w-8 h-8 text-slate-300 mb-2 animate-bounce" />
                        No prescription records available for chart visualization.
                      </div>
                    ) : chartStyle === 'bar' ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={rxMedicineData.slice(0, 8)}
                          margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        >
                          <defs>
                            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.85}/>
                              <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.4}/>
                            </linearGradient>
                            <linearGradient id="colorPatients" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.85}/>
                              <stop offset="95%" stopColor="#059669" stopOpacity={0.4}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="name" 
                            stroke="#94a3b8" 
                            fontSize={9} 
                            fontWeight={700}
                            tickLine={false}
                            axisLine={false}
                            dy={5}
                          />
                          <YAxis 
                            stroke="#94a3b8" 
                            fontSize={9} 
                            fontWeight={700}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip content={<CustomTooltip />} />
                          <Legend 
                            verticalAlign="top" 
                            height={36} 
                            iconType="circle" 
                            iconSize={8}
                            wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                          />
                          <Bar name="Prescription Count" dataKey="count" fill="url(#colorCount)" radius={[4, 4, 0, 0]} barSize={24} />
                          <Bar name="Patients Treated" dataKey="patientCount" fill="url(#colorPatients)" radius={[4, 4, 0, 0]} barSize={24} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={timelineData}
                          margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        >
                          <defs>
                            <linearGradient id="colorTimeline" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#94a3b8" 
                            fontSize={8} 
                            fontWeight={600}
                            tickLine={false}
                            axisLine={false}
                            dy={5}
                            tickFormatter={(v) => v.slice(5)}
                          />
                          <YAxis 
                            stroke="#94a3b8" 
                            fontSize={9} 
                            fontWeight={700}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip content={<CustomTooltip />} />
                          <Area 
                            name="Prescriptions Volume" 
                            type="monotone" 
                            dataKey="count" 
                            stroke="#4f46e5" 
                            strokeWidth={2.5}
                            fillOpacity={1} 
                            fill="url(#colorTimeline)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                {/* Patient Distribution of Top Medicines */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
                  <div className="space-y-1">
                    <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">Demographics Reach Analysis</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Comparative patient volume of popular formulations</p>
                  </div>

                  <div className="h-44 w-full relative flex items-center justify-center my-2">
                    {rxMedicineData.length === 0 ? (
                      <div className="text-slate-400 text-xs italic">No comparative data available.</div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={rxMedicineData.slice(0, 5)}
                            dataKey="patientCount"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={65}
                            paddingAngle={4}
                          >
                            {rxMedicineData.slice(0, 5).map((entry, index) => {
                              const colors = ['#2563eb', '#10b981', '#6366f1', '#f59e0b', '#ec4899'];
                              return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                            })}
                          </Pie>
                          <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  {/* Pie Legend List */}
                  <div className="space-y-1.5 text-[10px]">
                    {rxMedicineData.slice(0, 4).map((item, index) => {
                      const colors = ['bg-blue-600', 'bg-emerald-500', 'bg-indigo-500', 'bg-amber-500'];
                      return (
                        <div key={item.name} className="flex items-center justify-between font-medium">
                          <div className="flex items-center gap-1.5 truncate max-w-[160px]">
                            <span className={`w-2 h-2 rounded-full ${colors[index % colors.length]}`}></span>
                            <span className="text-slate-700 font-semibold truncate">{item.name}</span>
                          </div>
                          <span className="font-mono text-slate-400">{item.patientCount} Patients</span>
                        </div>
                      );
                    })}
                    {rxMedicineData.length === 0 && (
                      <div className="text-center text-slate-400 italic text-[11px] py-2">No patients data.</div>
                    )}
                  </div>
                </div>

              </div>

              {/* 90-Day Age-Medicine Correlation Section */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3">
                  <div>
                    <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                      <HeartPulse className="w-4 h-4 text-rose-500 animate-pulse" />
                      Age-Medication Correlation Trendline (Last 90 Days)
                    </h4>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                      Understand how prescription preferences correspond to patient age cohorts. Click labels to toggle category visibility.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-start lg:justify-end">
                    {correlationCategories.map((cat, idx) => {
                      const isHidden = hiddenCorrCategories.includes(cat);
                      const color = getCategoryColor(cat, idx);
                      return (
                        <button
                          key={cat}
                          onClick={() => toggleCorrCategory(cat)}
                          style={{ borderColor: isHidden ? '#cbd5e1' : color, color: isHidden ? '#64748b' : '#1e293b' }}
                          className={`px-2.5 py-1 rounded-full text-[9px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer hover:opacity-80 select-none ${
                            isHidden ? 'bg-slate-50 line-through' : 'bg-white'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: isHidden ? '#94a3b8' : color }}></span>
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* The actual Recharts Trendline Chart */}
                  <div className="lg:col-span-8 h-80 w-full">
                    {prescriptions90Days.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <TrendingUp className="w-8 h-8 text-slate-300 mb-2" />
                        No prescriptions written over the past 90 days to visualize correlation data.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={ageCorrelationData}
                          margin={{ top: 15, right: 20, left: -20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis 
                            dataKey="ageGroup" 
                            stroke="#64748b" 
                            fontSize={9} 
                            fontWeight={700}
                            tickLine={false}
                            axisLine={false}
                            dy={8}
                          />
                          <YAxis 
                            stroke="#64748b" 
                            fontSize={9} 
                            fontWeight={700}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                            label={{ value: 'Prescriptions issued', angle: -90, position: 'insideLeft', offset: 0, style: { fontSize: '9px', fontWeight: 'bold', fill: '#64748b' } }}
                          />
                          <Tooltip 
                            content={({ active, payload, label }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="bg-slate-900 text-white p-3 border border-slate-800 text-[11px] rounded-lg space-y-1 shadow-lg">
                                    <p className="font-bold text-blue-400">{label} Cohort</p>
                                    <div className="max-h-32 overflow-y-auto space-y-0.5">
                                      {payload.map((entry, index) => (
                                        <p key={index} className="font-semibold flex justify-between gap-4">
                                          <span className="text-slate-400">{entry.name}:</span>
                                          <span style={{ color: entry.color }} className="font-bold">{entry.value} Rx(s)</span>
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          {correlationCategories.map((cat, idx) => {
                            if (hiddenCorrCategories.includes(cat)) return null;
                            return (
                              <Line
                                key={cat}
                                type="monotone"
                                dataKey={cat}
                                name={cat}
                                stroke={getCategoryColor(cat, idx)}
                                strokeWidth={2.5}
                                activeDot={{ r: 6 }}
                                dot={{ r: 3 }}
                              />
                            );
                          })}
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  {/* Demographic Correlation Insights Panel */}
                  <div className="lg:col-span-4 bg-slate-50/70 border border-slate-200/80 rounded-xl p-4.5 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="bg-blue-100 text-blue-800 text-[9px] font-black uppercase px-2 py-0.5 rounded-full font-mono">
                          Clinician Insights
                        </span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase font-mono">
                          Cohort Analysis
                        </span>
                      </div>
                      
                      <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wide">
                        Prescription Prevalence by Age Group
                      </h5>
                      
                      <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                        Analysis of the last 90 days indicates clear age-bracket trends. Review your clinic's top prescribed categories per cohort below:
                      </p>

                      <div className="space-y-2 pt-2.5">
                        {AGE_BRACKETS.map((bracket, index) => {
                          const dataItem = ageCorrelationData[index];
                          let topCat = 'None';
                          let maxCount = 0;
                          
                          correlationCategories.forEach(cat => {
                            const count = dataItem[cat] || 0;
                            if (count > maxCount) {
                              maxCount = count;
                              topCat = cat;
                            }
                          });

                          return (
                            <div key={bracket.label} className="bg-white border border-slate-200/60 p-2.5 rounded-lg flex items-center justify-between">
                              <div>
                                <span className="text-[10px] font-extrabold text-slate-800 block">{bracket.label}</span>
                                <span className="text-[9px] text-slate-400 font-medium">Dominant drug class</span>
                              </div>
                              <div className="text-right">
                                {maxCount > 0 ? (
                                  <>
                                    <span 
                                      style={{ backgroundColor: `${getCategoryColor(topCat, correlationCategories.indexOf(topCat))}15`, color: getCategoryColor(topCat, correlationCategories.indexOf(topCat)) }} 
                                      className="px-2 py-0.5 rounded text-[9px] font-black uppercase border border-slate-100 block w-fit ml-auto"
                                    >
                                      {topCat}
                                    </span>
                                    <span className="text-[8px] text-slate-400 block font-mono font-bold mt-0.5">
                                      {maxCount} prescribed
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-[9px] text-slate-400 italic font-medium">No Rx records</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Medicine Inventory & Pricing Table Integration */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-500">Live Formulary & Pharmacy Stock Status</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Cross-reference of prescribed medicines with inventory levels and tariff pricing.
                    </p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono">
                    {rxMedicineData.length} Total Drugs Analysed
                  </span>
                </div>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-3">Medicine Name</th>
                        <th className="px-6 py-3">Category</th>
                        <th className="px-6 py-3">Prescription Freq</th>
                        <th className="px-6 py-3">Patients Reached</th>
                        <th className="px-6 py-3">Stock Level Alert</th>
                        <th className="px-6 py-3">Unit Tariff Price</th>
                        <th className="px-6 py-3">Common Dosages Used</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[11px]">
                      {rxMedicineData.map((item) => {
                        const isLowStock = item.stock <= item.minStock;
                        return (
                          <tr key={item.name} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-3.5 font-bold text-slate-800">
                              <div>{item.name}</div>
                              <span className="text-[9px] text-slate-400 font-mono">Generic: {item.genericName}</span>
                            </td>
                            <td className="px-6 py-3.5">
                              <span className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded font-black text-[9px] uppercase">
                                {item.category}
                              </span>
                            </td>
                            <td className="px-6 py-3.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-slate-900 font-mono">{item.count}</span>
                                <span className="text-[9px] text-slate-400">Rxs</span>
                              </div>
                            </td>
                            <td className="px-6 py-3.5 font-mono text-slate-600 font-semibold">{item.patientCount} unique</td>
                            <td className="px-6 py-3.5">
                              {isLowStock ? (
                                <span className="bg-red-50 text-red-700 border border-red-100 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase flex items-center gap-1 w-fit animate-pulse">
                                  <AlertTriangle className="w-3 h-3" />
                                  Low Stock: {item.stock} left
                                </span>
                              ) : (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase flex items-center gap-1 w-fit">
                                  Stock: {item.stock} safe
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-3.5 font-mono text-emerald-600 font-extrabold">₹{item.price.toFixed(2)}</td>
                            <td className="px-6 py-3.5 font-semibold text-slate-500 italic">"{item.dosages || 'N/A'}"</td>
                          </tr>
                        );
                      })}
                      {rxMedicineData.length === 0 && (
                        <tr>
                          <td colSpan={7} className="text-center text-slate-400 italic py-8">
                            No matching formulations in the current filtered timeline.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Included Prescriptions Logs */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div>
                  <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">Filtered Prescriptions Audit Logs</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Historical clinical log of digital prescriptions backing the analytics visualizers.</p>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {filteredRx.map(rx => (
                    <div key={rx.id} className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl transition-colors text-[11px] flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-slate-800 font-bold text-xs">{rx.patientName}</strong>
                          <span className="text-[9px] text-slate-400 font-mono">Patient ID: {rx.patientId}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-blue-700 uppercase">Diagnosis: {rx.diagnosis}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {rx.medicines.map((med, idx) => (
                            <span key={idx} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[9px] font-semibold text-slate-600">
                              {med.name} ({med.dosage})
                            </span>
                          ))}
                        </div>
                        {rx.notes && <p className="text-[10px] text-slate-500 italic mt-1 font-medium">Instructions: "{rx.notes}"</p>}
                      </div>

                      <div className="text-right space-y-1">
                        <span className="bg-blue-100 text-blue-800 text-[8px] font-black uppercase px-2 py-0.5 rounded font-mono">
                          {rx.id}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono font-bold mt-1">Date: {rx.date}</div>
                        <div className="text-[9px] text-slate-500 font-semibold font-mono">Dr: {rx.doctorName}</div>
                      </div>
                    </div>
                  ))}
                  {filteredRx.length === 0 && (
                    <div className="text-center text-slate-400 italic py-6">No prescription records found in current scope.</div>
                  )}
                </div>
              </div>

            </div>
          )}

        </motion.div>
      </AnimatePresence>
    </div>
  );
}
