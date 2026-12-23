import React, { useState } from 'react';
import { 
  User, Calendar, Pill, FlaskConical, IndianRupee, QrCode, 
  Heart, Activity, Clock, AlertTriangle, CheckCircle2, ChevronRight, 
  Download, Plus, Sparkles, Stethoscope, Phone, Mail, FileText, CreditCard, RefreshCw, List
} from 'lucide-react';
import { motion } from 'motion/react';
import AppointmentCalendar from './AppointmentCalendar';
import MedicalHistorySection from './MedicalHistorySection';

// Custom SVG/CSS QR Code component matching MediSync styling
function RenderPatientQR({ qrString = 'MEDISYNC-QR', size = 140 }) {
  return (
    <div className="border border-slate-200 bg-white p-2 rounded-xl inline-block shadow-inner flex flex-col items-center justify-center">
      <div className="grid grid-cols-6 gap-0.5 w-32 h-32 bg-white p-1 border border-slate-300 rounded-md">
        {[...Array(36)].map((_, i) => {
          const isFilled = (i * 7 + (qrString.charCodeAt(i % qrString.length) || 0)) % 3 === 0 || i % 5 === 0 || i < 6 || i > 30;
          return (
            <div 
              key={i} 
              className={`${isFilled ? 'bg-slate-900' : 'bg-white'} rounded-[1px]`} 
            />
          );
        })}
      </div>
      <span className="text-[8px] font-mono text-slate-400 mt-1 uppercase tracking-widest">{qrString.slice(0, 16)}</span>
    </div>
  );
}

export default function PatientDashboard({
  currentUser,
  patients = [],
  appointments = [],
  prescriptions = [],
  labReports = [],
  bills = [],
  doctors = [],
  departments = [],
  setActiveTab,
  triggerAiSummary,
  aiSummary,
  aiSummaryLoading,
  setToast,
  refreshAllData,
  setAppointmentStatus
}) {
  const [patientSubTab, setPatientSubTab] = useState('overview'); // 'overview' | 'appointments' | 'prescriptions' | 'labs' | 'billing'
  const [apptViewMode, setApptViewMode] = useState('calendar'); // 'calendar' | 'list'

  // Match current logged in patient from patients list, or build fallback
  const myPatientRecord = patients.find(p => p.email === currentUser?.email || p.id === currentUser?.patientId) || {
    id: currentUser?.patientId || 'pat-1001',
    name: currentUser?.name || 'John Doe',
    email: currentUser?.email || 'patient@medisync.com',
    phone: currentUser?.phone || '+1 555-0199',
    dob: '1988-04-12',
    gender: 'Male',
    bloodGroup: 'O+',
    qrCodeData: 'MEDISYNC-PAT-1001-QR',
    medicalHistory: ['Hypertension', 'Seasonal Allergies', 'Cardiac Screening 2025']
  };

  // Filter records belonging to this patient
  const myAppointments = appointments.filter(a => 
    a.patientId === myPatientRecord.id || 
    a.patientName?.toLowerCase() === myPatientRecord.name?.toLowerCase()
  );

  const myPrescriptions = prescriptions.filter(p => 
    p.patientId === myPatientRecord.id || 
    p.patientName?.toLowerCase() === myPatientRecord.name?.toLowerCase()
  );

  const myLabReports = labReports.filter(l => 
    l.patientId === myPatientRecord.id || 
    l.patientName?.toLowerCase() === myPatientRecord.name?.toLowerCase()
  );

  const myBills = bills.filter(b => 
    b.patientId === myPatientRecord.id || 
    b.patientName?.toLowerCase() === myPatientRecord.name?.toLowerCase()
  );

  const pendingBills = myBills.filter(b => b.status !== 'paid');
  const upcomingAppts = myAppointments.filter(a => a.status === 'accepted' || a.status === 'pending');

  // Handle paying a bill
  const handlePayBill = async (billId) => {
    try {
      const res = await fetch(`/api/bills/${billId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        if (setToast) {
          setToast({
            id: `toast-${Date.now()}`,
            message: `Invoice #${billId} successfully paid online!`,
            type: 'system'
          });
        }
        if (refreshAllData) refreshAllData();
      }
    } catch (err) {
      console.error('Payment error:', err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Patient Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 border border-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white font-black text-2xl flex items-center justify-center shadow-lg border border-blue-400/30">
              {myPatientRecord.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight">Welcome, {myPatientRecord.name}</h1>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  Verified EHR Profile
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Patient ID: <span className="font-mono text-cyan-300 font-bold">{myPatientRecord.id}</span> | Blood Group: <span className="font-black text-red-400">{myPatientRecord.bloodGroup}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab && setActiveTab('appointments')}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>

            <button
              onClick={() => triggerAiSummary && triggerAiSummary(myPatientRecord.id)}
              disabled={aiSummaryLoading}
              className="bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {aiSummaryLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>AI Health Summary</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-800/80 overflow-x-auto text-xs">
          {[
            { id: 'overview', label: 'My Health Overview', icon: Activity },
            { id: 'history', label: 'Medical History', icon: FileText },
            { id: 'appointments', label: `My Appointments (${myAppointments.length})`, icon: Calendar },
            { id: 'prescriptions', label: `My Prescriptions (${myPrescriptions.length})`, icon: Pill },
            { id: 'labs', label: `Lab Reports (${myLabReports.length})`, icon: FlaskConical },
            { id: 'billing', label: `Billing & Invoices (${myBills.length})`, icon: IndianRupee }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = patientSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setPatientSubTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                  active 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' 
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

      {/* AI SUMMARY DISPLAY BOX */}
      {aiSummary && (
        <div className="bg-gradient-to-r from-purple-900/90 via-indigo-900/90 to-slate-900 border border-purple-500/40 rounded-2xl p-5 text-slate-200 shadow-lg space-y-2">
          <div className="flex items-center gap-2 text-purple-300 font-black text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
            <span>MediSync Gemini Clinical Summary Analysis</span>
          </div>
          <p className="text-xs leading-relaxed font-medium text-slate-200 bg-slate-950/50 p-3 rounded-xl border border-purple-500/20">
            {aiSummary}
          </p>
        </div>
      )}

      {/* QUICK KPI METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Upcoming Visits</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{upcomingAppts.length}</div>
          <div className="text-[10px] text-blue-600 font-bold mt-1">Scheduled Consultations</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Active Prescriptions</span>
            <Pill className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{myPrescriptions.length}</div>
          <div className="text-[10px] text-purple-600 font-bold mt-1">Digital Rx Records</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Lab Diagnostics</span>
            <FlaskConical className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">{myLabReports.length}</div>
          <div className="text-[10px] text-amber-600 font-bold mt-1">Completed Reports</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center text-slate-500 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Unpaid Balance</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-800">
            ₹{pendingBills.reduce((sum, b) => sum + (b.totalAmount || 0), 0).toFixed(2)}
          </div>
          <div className="text-[10px] text-emerald-600 font-bold mt-1">{pendingBills.length} Outstanding Invoices</div>
        </div>
      </div>

      {/* OVERVIEW TAB CONTENT */}
      {patientSubTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Digital QR Card Column */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-800 font-black text-xs uppercase tracking-wider">
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>Digital Patient QR Tag</span>
              </div>
              <span className="text-[9px] font-extrabold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                Hospital Kiosk Scanner
              </span>
            </div>

            <div className="bg-slate-900 p-5 rounded-2xl text-center space-y-3 shadow-inner">
              <div className="inline-block shadow-md">
                <RenderPatientQR qrString={myPatientRecord.qrCodeData || 'MEDISYNC-PAT'} />
              </div>
              <div className="text-white space-y-0.5">
                <div className="font-extrabold text-sm">{myPatientRecord.name}</div>
                <div className="font-mono text-[10px] text-cyan-400">{myPatientRecord.qrCodeData}</div>
              </div>
              <p className="text-[9px] text-slate-400 leading-tight">
                Present this QR code at hospital reception, pharmacy, or diagnostic labs for instant electronic record check-in.
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">DOB:</span>
                <span className="font-bold text-slate-800">{myPatientRecord.dob}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Gender:</span>
                <span className="font-bold text-slate-800">{myPatientRecord.gender}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Phone:</span>
                <span className="font-bold text-slate-800">{myPatientRecord.phone}</span>
              </div>
              <div className="pt-2 border-t border-slate-200/60">
                <span className="text-slate-400 font-bold text-[10px] uppercase block mb-1">Medical Conditions:</span>
                <div className="flex flex-wrap gap-1">
                  {myPatientRecord.medicalHistory?.map((item, idx) => (
                    <span key={idx} className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Column: Upcoming Appointments & Recent Rx */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Upcoming Appointments Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span>Upcoming Scheduled Consultations</span>
                </h3>
                <button
                  onClick={() => setPatientSubTab('appointments')}
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {myAppointments.length === 0 ? (
                <div className="text-center py-8 text-slate-400 space-y-2">
                  <Calendar className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-bold text-slate-600">No appointments scheduled</p>
                  <button
                    onClick={() => setActiveTab && setActiveTab('appointments')}
                    className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Click here to book a visit with a doctor
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myAppointments.map((appt) => (
                    <div key={appt.id} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-800 text-xs">{appt.doctorName}</span>
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                            appt.status === 'accepted' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            appt.status === 'completed' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {appt.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium mt-1">Reason: "{appt.reason}"</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          Date: {appt.dateTime.replace('T', ' at ')} | Mode: {appt.type?.toUpperCase()}
                        </p>
                      </div>

                      {appt.type === 'online' && appt.status === 'accepted' && (
                        <button
                          onClick={() => alert(`Launching telemetry telehealth video link for ${appt.doctorName}`)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg shadow-sm cursor-pointer whitespace-nowrap"
                        >
                          Join Telehealth Call
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Prescriptions Summary */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                  <Pill className="w-4 h-4 text-purple-600" />
                  <span>My Prescriptions & Dosage Instructions</span>
                </h3>
                <button
                  onClick={() => setPatientSubTab('prescriptions')}
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {myPrescriptions.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">No prescriptions issued yet.</p>
              ) : (
                <div className="space-y-3">
                  {myPrescriptions.slice(0, 3).map((rx) => (
                    <div key={rx.id} className="bg-purple-50/50 border border-purple-100 rounded-xl p-3.5 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold text-slate-800">Doctor: {rx.doctorName} ({rx.date})</span>
                        <span className="font-mono text-[10px] text-purple-700 font-bold">Rx #{rx.id}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium">Diagnosis: <strong>{rx.diagnosis}</strong></p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {rx.medicines?.map((med, idx) => (
                          <span key={idx} className="bg-white border border-purple-200 text-purple-900 text-[10px] font-bold px-2 py-1 rounded-lg">
                            {med.name} - {med.dosage} ({med.frequency})
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* MEDICAL HISTORY TAB */}
      {patientSubTab === 'history' && (
        <MedicalHistorySection
          currentUser={currentUser}
          myPatientRecord={myPatientRecord}
          initialAppointments={myAppointments}
          initialPrescriptions={myPrescriptions}
          initialLabReports={myLabReports}
          setToast={setToast}
          refreshAllData={refreshAllData}
        />
      )}

      {/* APPOINTMENTS TAB */}
      {patientSubTab === 'appointments' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">Patient Appointments Center</h3>
                <p className="text-[10px] text-slate-400">Interactive schedule calendar & appointment requests.</p>
              </div>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-xl gap-1 text-[10px] font-bold">
              <button
                onClick={() => setApptViewMode('calendar')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                  apptViewMode === 'calendar' ? 'bg-blue-600 text-white shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Interactive Calendar</span>
              </button>
              <button
                onClick={() => setApptViewMode('list')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all cursor-pointer ${
                  apptViewMode === 'list' ? 'bg-blue-600 text-white shadow-sm font-black' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Appointments History List ({myAppointments.length})</span>
              </button>
            </div>
          </div>

          {apptViewMode === 'calendar' ? (
            <AppointmentCalendar
              userRole="Patient"
              currentUser={currentUser}
              appointments={appointments}
              doctors={doctors}
              patients={patients}
              setAppointmentStatus={setAppointmentStatus}
              refreshAllData={refreshAllData}
              setToast={setToast}
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">All Patient Appointments</h3>
                  <p className="text-[10px] text-slate-400">History of consultations and scheduled visits.</p>
                </div>
                <button
                  onClick={() => setApptViewMode('calendar')}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Request New Appointment</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                      <th className="p-3">Doctor</th>
                      <th className="p-3">Date & Time</th>
                      <th className="p-3">Consultation Type</th>
                      <th className="p-3">Reason</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {myAppointments.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-800">{a.doctorName}</td>
                        <td className="p-3 font-mono text-slate-500">{a.dateTime?.replace('T', ' ')}</td>
                        <td className="p-3 uppercase font-bold text-[10px] text-indigo-600">{a.type}</td>
                        <td className="p-3">{a.reason}</td>
                        <td className="p-3">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                            a.status === 'accepted' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            a.status === 'completed' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                            a.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-amber-50 text-amber-700 border-amber-200'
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
        </div>
      )}

      {/* PRESCRIPTIONS TAB */}
      {patientSubTab === 'prescriptions' && (
        <div className="space-y-4">
          {myPrescriptions.map((rx) => (
            <div key={rx.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-extrabold text-slate-800 text-sm">{rx.doctorName}</h4>
                  <span className="text-[10px] text-slate-400 font-mono">Prescription Date: {rx.date}</span>
                </div>
                <span className="bg-purple-50 text-purple-700 border border-purple-200 text-xs font-black px-2.5 py-1 rounded-lg">
                  Rx #{rx.id}
                </span>
              </div>

              <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-bold uppercase text-[10px] block mb-0.5">Clinical Diagnosis:</span>
                <span className="font-extrabold text-slate-800">{rx.diagnosis}</span>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block">Medications & Dosage:</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {rx.medicines?.map((m, idx) => (
                    <div key={idx} className="bg-purple-50/60 border border-purple-100 p-3 rounded-xl flex justify-between items-center text-xs">
                      <div>
                        <span className="font-black text-purple-950 block">{m.name}</span>
                        <span className="text-slate-500 text-[11px]">{m.dosage} - {m.frequency}</span>
                      </div>
                      <span className="text-[9px] font-black uppercase bg-purple-200 text-purple-800 px-2 py-0.5 rounded">
                        {m.status || 'Active'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BILLING TAB */}
      {patientSubTab === 'billing' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-black text-slate-800 text-xs uppercase tracking-wider">Patient Invoices & Online Payments</h3>
            <p className="text-[10px] text-slate-400">View charges for consultations, lab diagnostics, and pharmacy prescriptions.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase font-black text-slate-500">
                  <th className="p-3">Invoice ID</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Payment Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {myBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-blue-600">{bill.id}</td>
                    <td className="p-3 text-slate-500">{bill.date}</td>
                    <td className="p-3 font-extrabold text-slate-800">₹{bill.totalAmount}</td>
                    <td className="p-3">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                        bill.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {bill.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {bill.status !== 'paid' ? (
                        <button
                          onClick={() => handlePayBill(bill.id)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg shadow-sm cursor-pointer flex items-center gap-1 ml-auto"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay Online</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 justify-end">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Paid
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
