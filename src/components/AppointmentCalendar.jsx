import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Plus, 
  Check, X, User, Stethoscope, Video, UserCheck, AlertCircle, 
  CheckCircle2, XCircle, Sparkles, Filter, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AppointmentCalendar({
  userRole = 'Patient',
  currentUser,
  appointments = [],
  doctors = [],
  patients = [],
  setAppointmentStatus,
  refreshAllData,
  setToast,
  onStartConsultation
}) {
  // Calendar Navigation State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Patient Booking Form State
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingDoctorId, setBookingDoctorId] = useState(doctors[0]?.id || '');
  const [bookingTime, setBookingTime] = useState('09:30 AM');
  const [bookingType, setBookingType] = useState('online'); // 'online' | 'in-person'
  const [bookingReason, setBookingReason] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Doctor Filter State
  const [statusFilter, setStatusFilter] = useState('all');

  // Days of week header
  const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const TIME_SLOTS = [
    '08:30 AM', '09:30 AM', '10:30 AM', '11:30 AM', 
    '01:30 PM', '02:30 PM', '03:30 PM', '04:30 PM', '05:30 PM'
  ];

  // Derive Patient Profile
  const myPatientRecord = patients.find(p => p.email === currentUser?.email || p.id === currentUser?.patientId) || {
    id: currentUser?.patientId || currentUser?.id || 'pat-1001',
    name: currentUser?.name || 'John Doe',
    email: currentUser?.email || 'patient@medisync.com'
  };

  // Derive Doctor Profile
  const myDoctorRecord = doctors.find(d => d.email === currentUser?.email) || doctors[0];
  const myDoctorId = myDoctorRecord?.id || 'doc-1';

  // Helper functions for Date math
  const getYear = currentDate.getFullYear();
  const getMonth = currentDate.getMonth();

  const firstDayOfMonth = new Date(getYear, getMonth, 1).getDay();
  const daysInMonth = new Date(getYear, getMonth + 1, 0).getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(getYear, getMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(getYear, getMonth + 1, 1));
  };

  const jumpToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today.toISOString().split('T')[0]);
  };

  // Format date string YYYY-MM-DD
  const formatDateString = (year, month, day) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  // Filter relevant appointments based on role
  const relevantAppointments = appointments.filter(a => {
    if (userRole === 'Doctor') {
      return a.doctorId === myDoctorId || a.doctorName?.toLowerCase() === currentUser?.name?.toLowerCase();
    } else if (userRole === 'Patient') {
      return a.patientId === myPatientRecord.id || a.patientName?.toLowerCase() === myPatientRecord.name?.toLowerCase();
    }
    return true; // Admin / Receptionist sees all
  });

  // Group appointments by date (YYYY-MM-DD)
  const appointmentsByDate = relevantAppointments.reduce((acc, appt) => {
    const dateKey = appt.dateTime ? appt.dateTime.split('T')[0] : '';
    if (dateKey) {
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(appt);
    }
    return acc;
  }, {});

  // Selected Date appointments
  const selectedDateAppts = (appointmentsByDate[selectedDate] || []).filter(a => {
    if (statusFilter === 'all') return true;
    return a.status === statusFilter;
  });

  // Handle Action: Accept / Decline Request
  const handleUpdateStatus = async (apptId, newStatus, patientNameStr) => {
    try {
      if (setAppointmentStatus) {
        await setAppointmentStatus(apptId, newStatus);
      } else {
        await fetch(`/api/appointments/${apptId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        });
      }

      if (setToast) {
        setToast({
          id: `toast-${Date.now()}`,
          message: newStatus === 'accepted' 
            ? `Appointment with ${patientNameStr || 'Patient'} accepted and scheduled!`
            : `Appointment request declined.`,
          type: newStatus === 'accepted' ? 'system' : 'warning'
        });
      }

      if (refreshAllData) refreshAllData();
    } catch (err) {
      console.error('Error updating appointment status:', err);
    }
  };

  // Handle Patient Booking Submission
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!bookingDoctorId) {
      alert('Please select a doctor for your consultation.');
      return;
    }
    if (!bookingReason.trim()) {
      alert('Please provide a brief reason or symptoms for your appointment.');
      return;
    }

    const selectedDoc = doctors.find(d => d.id === bookingDoctorId) || doctors[0];
    
    // Convert 12-hr time slot + YYYY-MM-DD date to ISO or standard format "YYYY-MM-DDTHH:MM"
    const formattedDateTime = `${selectedDate}T${bookingTime}`;

    setIsSubmittingBooking(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: myPatientRecord.id,
          patientName: myPatientRecord.name,
          doctorId: selectedDoc.id,
          doctorName: selectedDoc.name,
          dateTime: formattedDateTime,
          reason: bookingReason,
          type: bookingType,
          status: 'pending'
        })
      });

      if (!res.ok) throw new Error('Failed to create appointment.');

      if (setToast) {
        setToast({
          id: `toast-${Date.now()}`,
          message: `Appointment request sent to ${selectedDoc.name} for ${selectedDate} at ${bookingTime}!`,
          type: 'system'
        });
      }

      setBookingReason('');
      setShowBookingForm(false);
      if (refreshAllData) refreshAllData();
    } catch (err) {
      console.error('Error submitting appointment request:', err);
      alert('Error creating appointment. Please try again.');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // Format month name
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-6">
      
      {/* CALENDAR HEADER & METRICS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-blue-600" />
            <h2 className="font-black text-slate-800 text-base uppercase tracking-tight">
              {userRole === 'Doctor' ? 'Doctor Schedule & Request Desk' : 'Patient Appointment Calendar'}
            </h2>
            <span className="bg-blue-50 text-blue-700 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-blue-200">
              Interactive
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {userRole === 'Doctor' 
              ? 'Review date grid, accept or decline patient consultation requests in real-time.' 
              : 'Pick a date on the grid, view doctor slots, and request instant consultations.'}
          </p>
        </div>

        {/* Legend & Action Controls */}
        <div className="flex items-center gap-3 flex-wrap text-[10px]">
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-slate-600 font-bold">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Pending Approval
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Accepted / Scheduled
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Declined
            </span>
          </div>

          {userRole === 'Patient' && (
            <button
              onClick={() => setShowBookingForm(!showBookingForm)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl shadow-md shadow-blue-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showBookingForm ? 'Hide Booking Form' : 'Request Appointment'}</span>
            </button>
          )}
        </div>
      </div>

      {/* PATIENT BOOKING MODAL/FORM */}
      <AnimatePresence>
        {userRole === 'Patient' && showBookingForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleBookingSubmit}
            className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-xl space-y-4 border border-blue-800"
          >
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-cyan-300">
                <Stethoscope className="w-5 h-5" />
                <h3 className="font-black text-sm uppercase tracking-wider">
                  Request New Appointment for {selectedDate}
                </h3>
              </div>
              <button 
                type="button" 
                onClick={() => setShowBookingForm(false)} 
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-300 mb-1">
                  Select Specialist Doctor
                </label>
                <select
                  value={bookingDoctorId}
                  onChange={(e) => setBookingDoctorId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white p-2.5 rounded-xl font-bold outline-none focus:border-cyan-400"
                >
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.department} - ₹{d.consultationFee})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-300 mb-1">
                  Consultation Type
                </label>
                <select
                  value={bookingType}
                  onChange={(e) => setBookingType(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white p-2.5 rounded-xl font-bold outline-none focus:border-cyan-400"
                >
                  <option value="online">💻 Online Telehealth Consultation</option>
                  <option value="in-person">🏥 In-Person Hospital Visit</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-300 mb-1">
                  Selected Target Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white p-2 rounded-xl font-bold outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-300 mb-1.5">
                Available Time Slots
              </label>
              <div className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setBookingTime(slot)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      bookingTime === slot
                        ? 'bg-cyan-400 text-slate-950 font-black shadow-md'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-300 mb-1">
                Symptoms / Reason for Consultation
              </label>
              <textarea
                rows={2}
                value={bookingReason}
                onChange={(e) => setBookingReason(e.target.value)}
                placeholder="e.g. Mild chest pain, routine follow-up, blood pressure check..."
                className="w-full bg-slate-800 border border-slate-700 text-white p-2.5 rounded-xl text-xs outline-none focus:border-cyan-400 placeholder:text-slate-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowBookingForm(false)}
                className="px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingBooking}
                className="px-5 py-2 rounded-xl text-xs font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 uppercase shadow-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmittingBooking ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Send Appointment Request</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* MAIN GRID: CALENDAR (LEFT) & DAY SCHEDULE PANEL (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MONTHLY CALENDAR MATRIX */}
        <div className="lg:col-span-7 bg-slate-50/50 border border-slate-200 rounded-2xl p-4 space-y-4">
          
          {/* Calendar Navigation Bar */}
          <div className="flex items-center justify-between bg-white border border-slate-200 p-2.5 rounded-xl shadow-xs">
            <div className="flex items-center gap-1">
              <button 
                onClick={prevMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                title="Previous Month"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={nextMonth}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                title="Next Month"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <span className="font-black text-sm text-slate-800 ml-2">
                {monthName} {getYear}
              </span>
            </div>

            <button
              onClick={jumpToToday}
              className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[10px] font-black uppercase px-3 py-1 rounded-lg transition-colors cursor-pointer"
            >
              Today
            </button>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 text-center text-[10px] font-black uppercase text-slate-400 tracking-wider">
            {DAYS_OF_WEEK.map(d => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          {/* Calendar Day Grid Tiles */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Blank cells for padding start of month */}
            {[...Array(firstDayOfMonth)].map((_, i) => (
              <div key={`blank-${i}`} className="h-16 rounded-xl bg-slate-100/40 border border-transparent" />
            ))}

            {/* Days of the Month */}
            {[...Array(daysInMonth)].map((_, i) => {
              const dayNum = i + 1;
              const dateStr = formatDateString(getYear, getMonth, dayNum);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              const dayAppts = appointmentsByDate[dateStr] || [];

              const pendingCount = dayAppts.filter(a => a.status === 'pending').length;
              const acceptedCount = dayAppts.filter(a => a.status === 'accepted').length;
              const rejectedCount = dayAppts.filter(a => a.status === 'rejected').length;

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-16 rounded-xl p-1.5 text-left flex flex-col justify-between transition-all cursor-pointer relative border ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-700 shadow-md ring-2 ring-blue-400/50'
                      : isToday
                      ? 'bg-blue-50 text-blue-900 border-blue-300 font-black'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs font-black ${isSelected ? 'text-white' : isToday ? 'text-blue-700' : 'text-slate-800'}`}>
                      {dayNum}
                    </span>
                    {dayAppts.length > 0 && (
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                        isSelected 
                          ? 'bg-white/20 text-white' 
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {dayAppts.length}
                      </span>
                    )}
                  </div>

                  {/* Status Indicator Dots */}
                  <div className="flex items-center gap-1 mt-auto">
                    {pendingCount > 0 && (
                      <span 
                        title={`${pendingCount} pending requests`}
                        className={`w-2 h-2 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-amber-500 animate-pulse'}`} 
                      />
                    )}
                    {acceptedCount > 0 && (
                      <span 
                        title={`${acceptedCount} scheduled`}
                        className={`w-2 h-2 rounded-full ${isSelected ? 'bg-emerald-300' : 'bg-emerald-500'}`} 
                      />
                    )}
                    {rejectedCount > 0 && (
                      <span 
                        title={`${rejectedCount} declined`}
                        className={`w-2 h-2 rounded-full ${isSelected ? 'bg-red-300' : 'bg-red-400'}`} 
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* DAY SCHEDULE & REQUEST ACTION PANEL */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-4">
          
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[9px] font-black uppercase text-blue-600 tracking-wider">Schedule for Selected Date</span>
                <h3 className="font-black text-slate-800 text-sm">{selectedDate}</h3>
              </div>

              {/* Status Filter Dropdown */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-lg outline-none"
              >
                <option value="all">All ({appointmentsByDate[selectedDate]?.length || 0})</option>
                <option value="pending">Pending Only</option>
                <option value="accepted">Accepted Only</option>
                <option value="completed">Completed Only</option>
                <option value="rejected">Declined Only</option>
              </select>
            </div>

            {/* Appointment Cards List for Selected Date */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {selectedDateAppts.length === 0 ? (
                <div className="text-center py-12 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                  <CalendarIcon className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No appointments scheduled for {selectedDate}</p>
                  <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
                    {userRole === 'Patient' 
                      ? 'Click "Request Appointment" above to book a consultation slot with a specialist.' 
                      : 'You have no patient visits requested or accepted on this day.'}
                  </p>
                </div>
              ) : (
                selectedDateAppts.map((appt) => {
                  const timeStr = appt.dateTime ? appt.dateTime.split('T')[1] || appt.dateTime : '09:00 AM';
                  return (
                    <div 
                      key={appt.id} 
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5 hover:border-blue-300 transition-all shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-xs flex items-center justify-center shadow-xs">
                            {(userRole === 'Doctor' ? appt.patientName : appt.doctorName)?.charAt(0)}
                          </div>
                          <div>
                            <div className="font-extrabold text-xs text-slate-900">
                              {userRole === 'Doctor' ? appt.patientName : appt.doctorName}
                            </div>
                            <span className="text-[9px] text-slate-400 font-mono flex items-center gap-1">
                              <Clock className="w-3 h-3 text-blue-500" />
                              {timeStr}
                            </span>
                          </div>
                        </div>

                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                          appt.status === 'accepted' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          appt.status === 'completed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          appt.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                        }`}>
                          {appt.status}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-700 bg-white p-2.5 rounded-lg border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="font-bold uppercase">Type:</span>
                          <span className={`font-black uppercase ${appt.type === 'online' ? 'text-indigo-600' : 'text-amber-600'}`}>
                            {appt.type === 'online' ? '💻 Telehealth Online' : '🏥 In-Person Hospital'}
                          </span>
                        </div>
                        <div className="italic text-slate-600 text-[10px]">
                          "{appt.reason || 'General consultation'}"
                        </div>
                      </div>

                      {/* ACTIONS DESK: Doctor Accept / Decline */}
                      {userRole === 'Doctor' && appt.status === 'pending' && (
                        <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60">
                          <button
                            onClick={() => handleUpdateStatus(appt.id, 'accepted', appt.patientName)}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors uppercase cursor-pointer shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept Request</span>
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(appt.id, 'rejected', appt.patientName)}
                            className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 font-extrabold text-[10px] py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors uppercase cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                        </div>
                      )}

                      {/* DOCTOR START CONSULTATION ACTION */}
                      {userRole === 'Doctor' && appt.status === 'accepted' && onStartConsultation && (
                        <div className="pt-1 border-t border-slate-200/60">
                          <button
                            onClick={() => onStartConsultation(appt)}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors uppercase cursor-pointer shadow-sm"
                          >
                            <Stethoscope className="w-3.5 h-3.5" />
                            <span>Start Consultation Desk</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* QUICK SUMMARY FOOTER */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[10px] text-slate-500 flex justify-between items-center">
            <span>Total for {selectedDate}: <strong>{selectedDateAppts.length} appointments</strong></span>
            <span className="text-blue-600 font-bold uppercase">MediSync Real-Time Calendar</span>
          </div>

        </div>

      </div>

    </div>
  );
}
