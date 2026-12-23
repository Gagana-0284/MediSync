import React, { useState, useEffect } from 'react';
import { 
  FileText, Calendar, Pill, FlaskConical, Search, Filter, 
  Download, Plus, RefreshCw, CheckCircle2, AlertCircle, Clock, 
  User, ShieldCheck, Stethoscope, ChevronRight, Sparkles, Printer,
  Database, Tag, Heart, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, collection, getDocs, query, where, addDoc, doc, updateDoc, setDoc } from '../firebase';

export default function MedicalHistorySection({
  currentUser,
  myPatientRecord,
  initialAppointments = [],
  initialPrescriptions = [],
  initialLabReports = [],
  setToast,
  refreshAllData
}) {
  // State for Firestore queries & local state fallback
  const [loadingFirestore, setLoadingFirestore] = useState(true);
  const [firestoreSynced, setFirestoreSynced] = useState(false);

  const [consultationsList, setConsultationsList] = useState([]);
  const [prescriptionsList, setPrescriptionsList] = useState([]);
  const [labReportsList, setLabReportsList] = useState([]);
  const [medicalConditions, setMedicalConditions] = useState(myPatientRecord?.medicalHistory || []);

  // Filter & Search Controls
  const [activeHistoryTab, setActiveHistoryTab] = useState('all'); // 'all' | 'consultations' | 'prescriptions' | 'labs' | 'profile'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');

  // Add New Condition Modal
  const [showAddConditionModal, setShowAddConditionModal] = useState(false);
  const [newConditionTitle, setNewConditionTitle] = useState('');
  const [newConditionCategory, setNewConditionCategory] = useState('Chronic Condition'); // 'Chronic Condition' | 'Allergy' | 'Past Surgery' | 'Vaccination'
  const [newConditionYear, setNewConditionYear] = useState(new Date().getFullYear().toString());
  const [isSavingCondition, setIsSavingCondition] = useState(false);

  // Selected Detail Modal
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Patient ID identifier
  const patientId = myPatientRecord?.id || currentUser?.patientId || 'pat-1001';
  const patientName = myPatientRecord?.name || currentUser?.name || 'John Doe';

  // Fetch Firestore records for this patient
  const fetchFirestoreData = async () => {
    setLoadingFirestore(true);
    let foundAny = false;

    try {
      // 1. Fetch Consultations / Appointments
      let consultsData = [];
      try {
        const apptsRef = collection(db, 'appointments');
        const qAppts = query(apptsRef, where('patientId', '==', patientId));
        const apptsSnap = await getDocs(qAppts);
        apptsSnap.forEach(docSnap => {
          consultsData.push({ id: docSnap.id, ...docSnap.data(), source: 'firestore' });
        });
      } catch (err) {
        console.warn('Firestore appointments query fallback:', err);
      }

      // 2. Fetch Prescriptions
      let rxData = [];
      try {
        const rxRef = collection(db, 'prescriptions');
        const qRx = query(rxRef, where('patientId', '==', patientId));
        const rxSnap = await getDocs(qRx);
        rxSnap.forEach(docSnap => {
          rxData.push({ id: docSnap.id, ...docSnap.data(), source: 'firestore' });
        });
      } catch (err) {
        console.warn('Firestore prescriptions query fallback:', err);
      }

      // 3. Fetch Lab Reports
      let labsData = [];
      try {
        const labsRef = collection(db, 'labReports');
        const qLabs = query(labsRef, where('patientId', '==', patientId));
        const labsSnap = await getDocs(qLabs);
        labsSnap.forEach(docSnap => {
          labsData.push({ id: docSnap.id, ...docSnap.data(), source: 'firestore' });
        });
      } catch (err) {
        console.warn('Firestore labReports query fallback:', err);
      }

      // Combine Firestore data with local props if Firestore has entries
      const mergedConsults = consultsData.length > 0 
        ? consultsData 
        : initialAppointments.filter(a => a.patientId === patientId || a.patientName?.toLowerCase() === patientName.toLowerCase());

      const mergedRx = rxData.length > 0 
        ? rxData 
        : initialPrescriptions.filter(p => p.patientId === patientId || p.patientName?.toLowerCase() === patientName.toLowerCase());

      const mergedLabs = labsData.length > 0 
        ? labsData 
        : initialLabReports.filter(l => l.patientId === patientId || l.patientName?.toLowerCase() === patientName.toLowerCase());

      if (consultsData.length > 0 || rxData.length > 0 || labsData.length > 0) {
        foundAny = true;
      }

      setConsultationsList(mergedConsults);
      setPrescriptionsList(mergedRx);
      setLabReportsList(mergedLabs);
      setFirestoreSynced(foundAny);

    } catch (err) {
      console.error('Error fetching medical history from Firestore:', err);
      // Fallback to initial props
      setConsultationsList(initialAppointments.filter(a => a.patientId === patientId || a.patientName?.toLowerCase() === patientName.toLowerCase()));
      setPrescriptionsList(initialPrescriptions.filter(p => p.patientId === patientId || p.patientName?.toLowerCase() === patientName.toLowerCase()));
      setLabReportsList(initialLabReports.filter(l => l.patientId === patientId || l.patientName?.toLowerCase() === patientName.toLowerCase()));
    } finally {
      setLoadingFirestore(false);
    }
  };

  useEffect(() => {
    fetchFirestoreData();
  }, [patientId]);

  // Handle adding new medical history condition to Firestore
  const handleAddCondition = async (e) => {
    e.preventDefault();
    if (!newConditionTitle.trim()) return;

    setIsSavingCondition(true);
    const formattedItem = `${newConditionTitle.trim()} (${newConditionCategory} - ${newConditionYear})`;

    try {
      // Add to Firestore collection 'medicalHistory'
      await addDoc(collection(db, 'medicalHistory'), {
        patientId,
        patientName,
        title: newConditionTitle.trim(),
        category: newConditionCategory,
        year: newConditionYear,
        fullFormatted: formattedItem,
        createdAt: new Date().toISOString()
      });

      // Update local conditions state
      const updatedConditions = [...medicalConditions, formattedItem];
      setMedicalConditions(updatedConditions);

      if (setToast) {
        setToast({
          id: `toast-${Date.now()}`,
          message: `Added "${newConditionTitle}" to Firestore Medical History record!`,
          type: 'system'
        });
      }

      setNewConditionTitle('');
      setShowAddConditionModal(false);
      if (refreshAllData) refreshAllData();
    } catch (err) {
      console.error('Error adding medical condition to Firestore:', err);
      alert('Could not save to Firestore. Local update applied.');
      setMedicalConditions([...medicalConditions, formattedItem]);
    } finally {
      setIsSavingCondition(false);
    }
  };

  // Compile Unified Timeline Items
  const timelineItems = [
    ...consultationsList.map(c => ({
      id: c.id,
      category: 'consultation',
      title: `Consultation: ${c.reason || 'Routine Visit'}`,
      doctorName: c.doctorName || 'Attending Physician',
      date: c.dateTime ? c.dateTime.split('T')[0] : '2026-07-10',
      time: c.dateTime ? c.dateTime.split('T')[1] : '10:00 AM',
      type: c.type || 'online',
      status: c.status || 'completed',
      details: c.diagnosis ? `Diagnosis: ${c.diagnosis}` : `Visit reason: ${c.reason}`,
      raw: c
    })),
    ...prescriptionsList.map(p => ({
      id: p.id,
      category: 'prescription',
      title: `Prescription: ${p.diagnosis || 'Clinical Rx'}`,
      doctorName: p.doctorName || 'Prescribing Doctor',
      date: p.date || '2026-07-10',
      time: 'Pharmacy Rx',
      type: 'prescription',
      status: 'active',
      details: p.medicines ? p.medicines.map(m => `${m.name} (${m.dosage})`).join(', ') : 'Medication guidelines',
      raw: p
    })),
    ...labReportsList.map(l => ({
      id: l.id,
      category: 'lab',
      title: `Lab Test: ${l.testName}`,
      doctorName: l.requestedBy || 'Pathology Staff',
      date: l.testDate || '2026-07-09',
      time: 'Diagnostic Lab',
      type: 'lab',
      status: l.status || 'completed',
      details: l.result || l.notes || 'Lab Findings Processing',
      raw: l
    }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  // Filtered Timeline
  const filteredItems = timelineItems.filter(item => {
    // Filter by tab category
    if (activeHistoryTab === 'consultations' && item.category !== 'consultation') return false;
    if (activeHistoryTab === 'prescriptions' && item.category !== 'prescription') return false;
    if (activeHistoryTab === 'labs' && item.category !== 'lab') return false;

    // Filter by search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDoc = item.doctorName.toLowerCase().includes(q);
      const matchDetails = item.details.toLowerCase().includes(q);
      if (!matchTitle && !matchDoc && !matchDetails) return false;
    }

    // Filter by year
    if (selectedYear !== 'All') {
      if (!item.date.startsWith(selectedYear)) return false;
    }

    return true;
  });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-6">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="font-black text-slate-800 text-base uppercase tracking-tight">
              Patient Complete Medical History
            </h2>
            <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
              firestoreSynced 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}>
              <Database className="w-3 h-3" />
              {firestoreSynced ? 'Firestore Synchronized' : 'Firestore EHR'}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Centralized electronic health record containing consultations, prescriptions, lab reports & diagnosis timeline.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={fetchFirestoreData}
            disabled={loadingFirestore}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3 py-2 rounded-xl border border-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Refresh from Firestore"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingFirestore ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>

          <button
            onClick={() => setShowAddConditionModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl shadow-md shadow-blue-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Condition</span>
          </button>

          <button
            onClick={() => window.print()}
            className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* ADD CONDITION MODAL */}
      <AnimatePresence>
        {showAddConditionModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onSubmit={handleAddCondition}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-blue-600">
                  <ShieldCheck className="w-5 h-5" />
                  <h3 className="font-black text-sm text-slate-800 uppercase tracking-wider">
                    Add Medical Record Entry
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddConditionModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-black"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-slate-500">
                Log a chronic illness, surgery, allergy, or vaccination into your Firestore medical record profile.
              </p>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                  Condition / Illness / Allergy Name
                </label>
                <input
                  type="text"
                  required
                  value={newConditionTitle}
                  onChange={(e) => setNewConditionTitle(e.target.value)}
                  placeholder="e.g. Type 2 Diabetes, Penicillin Allergy, Appendectomy"
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={newConditionCategory}
                    onChange={(e) => setNewConditionCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                  >
                    <option value="Chronic Condition">Chronic Condition</option>
                    <option value="Allergy">Allergy / Sensitivity</option>
                    <option value="Past Surgery">Past Surgery / Procedure</option>
                    <option value="Vaccination">Vaccination Record</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1">
                    Year Diagnosed / Received
                  </label>
                  <input
                    type="number"
                    min="1950"
                    max="2030"
                    value={newConditionYear}
                    onChange={(e) => setNewConditionYear(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddConditionModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingCondition}
                  className="px-5 py-2 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white uppercase shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSavingCondition ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Save to Firestore</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MEDICAL PROFILE OVERVIEW CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Conditions & Diagnoses */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
            <div className="flex items-center gap-2 text-blue-700 font-black text-xs uppercase">
              <Activity className="w-4 h-4" />
              <span>Diagnosed Conditions</span>
            </div>
            <span className="text-[10px] font-extrabold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
              {medicalConditions.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {medicalConditions.length === 0 ? (
              <span className="text-xs text-slate-400 italic">No chronic conditions logged.</span>
            ) : (
              medicalConditions.map((cond, idx) => (
                <span 
                  key={idx}
                  className="bg-white border border-slate-200 text-slate-800 font-extrabold text-[11px] px-2.5 py-1 rounded-xl shadow-2xs flex items-center gap-1.5"
                >
                  <Tag className="w-3 h-3 text-blue-500" />
                  {cond}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Total Records Summary */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
            <div className="flex items-center gap-2 text-indigo-700 font-black text-xs uppercase">
              <Stethoscope className="w-4 h-4" />
              <span>Consultation History</span>
            </div>
            <span className="text-[10px] font-extrabold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
              {consultationsList.length} Visits
            </span>
          </div>

          <div className="text-xs text-slate-600 space-y-1 font-medium">
            <div className="flex justify-between">
              <span>Completed Consultations:</span>
              <strong className="text-slate-900">{consultationsList.filter(c => c.status === 'completed' || c.status === 'accepted').length}</strong>
            </div>
            <div className="flex justify-between">
              <span>Specialists Visited:</span>
              <strong className="text-slate-900">{new Set(consultationsList.map(c => c.doctorName)).size} Doctors</strong>
            </div>
          </div>
        </div>

        {/* Labs & Prescriptions Quick Counter */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
            <div className="flex items-center gap-2 text-purple-700 font-black text-xs uppercase">
              <FlaskConical className="w-4 h-4" />
              <span>Rx & Diagnostics</span>
            </div>
            <span className="text-[10px] font-extrabold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
              {prescriptionsList.length + labReportsList.length} Total
            </span>
          </div>

          <div className="text-xs text-slate-600 space-y-1 font-medium">
            <div className="flex justify-between">
              <span>Active Prescriptions:</span>
              <strong className="text-purple-700">{prescriptionsList.length}</strong>
            </div>
            <div className="flex justify-between">
              <span>Lab Diagnostics Ready:</span>
              <strong className="text-amber-700">{labReportsList.filter(l => l.status === 'completed').length}</strong>
            </div>
          </div>
        </div>

      </div>

      {/* FILTER & CATEGORY NAVBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
        
        {/* Category Selector Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto text-xs font-bold">
          {[
            { id: 'all', label: `All Timeline (${timelineItems.length})` },
            { id: 'consultations', label: `Consultations (${consultationsList.length})` },
            { id: 'prescriptions', label: `Prescriptions (${prescriptionsList.length})` },
            { id: 'labs', label: `Lab Reports (${labReportsList.length})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveHistoryTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeHistoryTab === tab.id
                  ? 'bg-blue-600 text-white shadow-xs font-black'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Year Filters */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 pl-8 pr-3 py-1.5 rounded-xl text-xs outline-none focus:border-blue-500 font-medium"
            />
          </div>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 text-xs font-bold px-2.5 py-1.5 rounded-xl outline-none"
          >
            <option value="All">All Years</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
        </div>

      </div>

      {/* TIMELINE LIST OF MEDICAL HISTORY */}
      <div className="space-y-3">
        {loadingFirestore ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
            <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-600">Syncing Electronic Health Records from Firestore...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">No medical history records found.</p>
            <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
              Try clearing your search term or select "All Timeline" above.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isConsult = item.category === 'consultation';
            const isRx = item.category === 'prescription';
            const isLab = item.category === 'lab';

            return (
              <div
                key={`${item.category}-${item.id}`}
                className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 shadow-2xs transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold shadow-2xs ${
                      isConsult ? 'bg-blue-600' : isRx ? 'bg-purple-600' : 'bg-amber-600'
                    }`}>
                      {isConsult ? <Stethoscope className="w-5 h-5" /> : isRx ? <Pill className="w-5 h-5" /> : <FlaskConical className="w-5 h-5" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-xs text-slate-900">{item.title}</h4>
                        <span className={`text-[9px] font-black uppercase px-2 py-0.2 rounded-full border ${
                          isConsult ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          isRx ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Attending Practitioner: <strong className="text-slate-800">{item.doctorName}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                      <Calendar className="w-3 h-3 text-blue-500" />
                      {item.date}
                    </span>
                    <button
                      onClick={() => setSelectedRecord(item)}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] px-3 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>

                {/* Body Details */}
                <div className="text-xs text-slate-700 bg-slate-50/70 p-3 rounded-xl border border-slate-100 space-y-1">
                  <div className="font-bold text-[11px] text-slate-900">
                    {item.details}
                  </div>

                  {/* If Prescription, show list of medicines */}
                  {isRx && item.raw.medicines && (
                    <div className="pt-2 flex flex-wrap gap-1.5 border-t border-slate-200/60 mt-2">
                      {item.raw.medicines.map((med, mIdx) => (
                        <span key={mIdx} className="bg-white border border-purple-200 text-purple-900 text-[10px] font-extrabold px-2 py-0.5 rounded-lg shadow-2xs">
                          💊 {med.name} - {med.dosage} ({med.frequency})
                        </span>
                      ))}
                    </div>
                  )}

                  {/* If Lab Report, show numerical result or notes */}
                  {isLab && item.raw.notes && (
                    <p className="text-[10px] text-slate-500 italic pt-1">
                      Note: "{item.raw.notes}"
                    </p>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* RECORD DETAIL MODAL */}
      <AnimatePresence>
        {selectedRecord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-blue-600">
                  <FileText className="w-5 h-5" />
                  <h3 className="font-black text-sm text-slate-800 uppercase tracking-wider">
                    EHR Medical Record Summary
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-black"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                  <div className="text-[10px] font-black uppercase text-slate-400">Record Title</div>
                  <div className="font-black text-sm text-slate-900">{selectedRecord.title}</div>
                  <div className="text-[10px] text-slate-500 font-mono">ID: {selectedRecord.id}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Practitioner</span>
                    <strong className="text-slate-800">{selectedRecord.doctorName}</strong>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Record Date</span>
                    <strong className="text-slate-800">{selectedRecord.date}</strong>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 block">Clinical Details & Diagnosis</span>
                  <p className="text-slate-800 font-medium leading-relaxed">
                    {selectedRecord.details}
                  </p>
                  {selectedRecord.raw.notes && (
                    <div className="text-[10px] text-slate-500 italic border-t border-slate-200 pt-1">
                      Doctor's Clinical Notes: "{selectedRecord.raw.notes}"
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="px-5 py-2 rounded-xl text-xs font-extrabold bg-slate-900 text-white hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
