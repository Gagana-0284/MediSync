import mongoose from 'mongoose';

// Define Mongoose Schemas & Models for MERN Stack

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, required: true },
  phone: String,
  department: String,
  specialization: String,
  consultationFee: Number,
  patientId: String,
}, { timestamps: true });

const patientSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: String,
  phone: String,
  dob: String,
  gender: String,
  bloodGroup: String,
  address: String,
  qrCodeData: String,
  medicalHistory: [String],
  reminders: [{
    id: String,
    medicineName: String,
    dosage: String,
    time: String,
    frequency: String,
    isActive: Boolean
  }]
}, { timestamps: true });

const doctorSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: String,
  specialization: String,
  department: String,
  consultationFee: Number,
  earnings: Number,
  availableDays: [String]
}, { timestamps: true });

const departmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: String,
  headOfDept: String
}, { timestamps: true });

const appointmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  patientId: String,
  patientName: String,
  doctorId: String,
  doctorName: String,
  dateTime: String,
  status: String,
  reason: String,
  type: String,
  queueNumber: Number
}, { timestamps: true });

const prescriptionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  appointmentId: String,
  patientId: String,
  patientName: String,
  doctorId: String,
  doctorName: String,
  date: String,
  diagnosis: String,
  medicines: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String,
    status: String
  }],
  notes: String
}, { timestamps: true });

const medicineSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  genericName: String,
  category: String,
  price: Number,
  stock: Number,
  minStockLevel: Number,
  expiryDate: String
}, { timestamps: true });

const labReportSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  patientId: String,
  patientName: String,
  testName: String,
  requestedBy: String,
  testDate: String,
  status: String,
  result: String,
  notes: String,
  fileUrl: String,
  uploadedBy: String
}, { timestamps: true });

const billSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  patientId: String,
  patientName: String,
  items: [{
    description: String,
    amount: Number
  }],
  totalAmount: Number,
  tax: Number,
  discount: Number,
  status: String,
  date: String
}, { timestamps: true });

const auditLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: String,
  userName: String,
  role: String,
  action: String,
  details: String,
  timestamp: String
}, { timestamps: true });

// Export Models
export const MongoUser = mongoose.models.User || mongoose.model('User', userSchema);
export const MongoPatient = mongoose.models.Patient || mongoose.model('Patient', patientSchema);
export const MongoDoctor = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
export const MongoDepartment = mongoose.models.Department || mongoose.model('Department', departmentSchema);
export const MongoAppointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
export const MongoPrescription = mongoose.models.Prescription || mongoose.model('Prescription', prescriptionSchema);
export const MongoMedicine = mongoose.models.Medicine || mongoose.model('Medicine', medicineSchema);
export const MongoLabReport = mongoose.models.LabReport || mongoose.model('LabReport', labReportSchema);
export const MongoBill = mongoose.models.Bill || mongoose.model('Bill', billSchema);
export const MongoAuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

let isConnected = false;
let connectionError = '';

export async function initMongoDB(initialData: any) {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri === 'MY_MONGODB_URI' || uri.trim() === '') {
    console.log('[MongoDB] MONGODB_URI environment variable not configured. Running MERN server in standby / sync mode.');
    isConnected = false;
    connectionError = 'MONGODB_URI environment variable not provided. Configure it in .env or Settings.';
    return false;
  }

  try {
    console.log('[MongoDB] Connecting to MongoDB instance via Mongoose...');
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    connectionError = '';
    console.log('[MongoDB] Successfully connected to MongoDB Database!');

    // Seed data into MongoDB if collections are empty
    try {
      const userCount = await MongoUser.countDocuments();
      if (userCount === 0 && initialData?.users?.length) {
        console.log('[MongoDB] Seeding initial Users collection...');
        await MongoUser.insertMany(initialData.users);
      }
      const patientCount = await MongoPatient.countDocuments();
      if (patientCount === 0 && initialData?.patients?.length) {
        console.log('[MongoDB] Seeding initial Patients collection...');
        await MongoPatient.insertMany(initialData.patients);
      }
      const doctorCount = await MongoDoctor.countDocuments();
      if (doctorCount === 0 && initialData?.doctors?.length) {
        console.log('[MongoDB] Seeding initial Doctors collection...');
        await MongoDoctor.insertMany(initialData.doctors);
      }
      const deptCount = await MongoDepartment.countDocuments();
      if (deptCount === 0 && initialData?.departments?.length) {
        console.log('[MongoDB] Seeding initial Departments collection...');
        await MongoDepartment.insertMany(initialData.departments);
      }
      const apptCount = await MongoAppointment.countDocuments();
      if (apptCount === 0 && initialData?.appointments?.length) {
        console.log('[MongoDB] Seeding initial Appointments collection...');
        await MongoAppointment.insertMany(initialData.appointments);
      }
      const medCount = await MongoMedicine.countDocuments();
      if (medCount === 0 && initialData?.medicines?.length) {
        console.log('[MongoDB] Seeding initial Medicines collection...');
        await MongoMedicine.insertMany(initialData.medicines);
      }
    } catch (seedErr) {
      console.error('[MongoDB] Error seeding initial MongoDB data:', seedErr);
    }

    return true;
  } catch (err: any) {
    console.error('[MongoDB] Connection failed:', err?.message || err);
    isConnected = false;
    connectionError = err?.message || 'Failed to connect to MongoDB cluster';
    return false;
  }
}

export function getMongoStatus() {
  const readyState = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  const stateNames = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  return {
    stack: 'MERN Stack (MongoDB, Express.js, React, Node.js)',
    isMernActive: true,
    mongoConnected: readyState === 1,
    connectionState: stateNames[readyState] || 'Disconnected',
    uriConfigured: Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim() !== '' && process.env.MONGODB_URI !== 'MY_MONGODB_URI'),
    databaseName: mongoose.connection.db?.databaseName || 'medisync',
    connectionError,
    models: [
      'User', 'Patient', 'Doctor', 'Department',
      'Appointment', 'Prescription', 'Medicine',
      'LabReport', 'Bill', 'AuditLog'
    ]
  };
}
