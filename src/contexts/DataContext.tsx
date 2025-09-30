import React, { createContext, useContext, useState, ReactNode } from 'react';

// --- Type Definitions (No Change) ---

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  emergencyContact: string;
  createdAt: string;
  updatedAt: string;
}

export interface Test {
  id: string;
  name: string;
  category: string;
  description: string;
  normalRange: string;
  price: number;
  duration: string; // in minutes
  preparationInstructions: string;
  isActive: boolean;
}

export interface ReportResult {
    testName: string;
    unit: string;
    value: string;
    normalRange: string;
    status: 'normal' | 'abnormal' | 'critical';
    notes?: string;
}

export interface LabReport {
  id: string;
  patientId: string;
  orderedBy: string; // doctor id
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  orderDate: string;
  completedDate?: string;
  results?: ReportResult[]; // Changed to an array of ReportResult for multiple test results in one report
  technician?: string; // technician id
  priority: 'normal' | 'urgent' | 'stat';
  attachments?: string[];
}

export interface Appointment {
  id: string;
  patientId: string;
  testIds: string[];
  date: string;
  time: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

interface DataContextType {
  patients: Patient[];
  tests: Test[];
  reports: LabReport[];
  appointments: Appointment[];
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  addTest: (test: Omit<Test, 'id'>) => void;
  updateTest: (id: string, updates: Partial<Test>) => void;
  addReport: (report: Omit<LabReport, 'id'>) => void;
  updateReport: (id: string, updates: Partial<LabReport>) => void;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

// --- Mock Data Setup ---

// Note: IDs '1', '2', '3', '4' are reserved for mock users in AuthContext
const mockPatients: Patient[] = [
  {
    id: '1', // Matches 'patient@lab.com' user ID
    name: 'John Patient',
    email: 'patient@lab.com',
    phone: '+1 (555) 000-1111',
    dateOfBirth: '1990-01-01',
    gender: 'male',
    address: '101 Elm St, Anytown, CA 90210',
    emergencyContact: '+1 (555) 999-0000',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '5', 
    name: 'Alice Johnson',
    email: 'alice.johnson@email.com',
    phone: '+1 (555) 123-4567',
    dateOfBirth: '1985-06-15',
    gender: 'female',
    address: '123 Main St, City, State 12345',
    emergencyContact: '+1 (555) 987-6543',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '6',
    name: 'Bob Smith',
    email: 'bob.smith@email.com',
    phone: '+1 (555) 234-5678',
    dateOfBirth: '1978-03-22',
    gender: 'male',
    address: '456 Oak Ave, City, State 12345',
    emergencyContact: '+1 (555) 876-5432',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-10T10:00:00Z'
  }
];

const mockTests: Test[] = [
  {
    id: 'T1',
    name: 'Complete Blood Count (CBC)',
    category: 'Hematology',
    description: 'Measures different components of blood including red blood cells, white blood cells, and platelets.',
    normalRange: 'RBC: 4.2-5.8 M/uL, WBC: 4.0-11.0 K/uL, Platelets: 150-400 K/uL',
    price: 45.00,
    duration: '30',
    preparationInstructions: 'No special preparation required.',
    isActive: true
  },
  {
    id: 'T2',
    name: 'Lipid Panel',
    category: 'Chemistry',
    description: 'Measures cholesterol levels and triglycerides to assess cardiovascular risk.',
    normalRange: 'Total Cholesterol: <200 mg/dL, LDL: <100 mg/dL, HDL: >40 mg/dL',
    price: 55.00,
    duration: '45',
    preparationInstructions: 'Fast for 12 hours before the test.',
    isActive: true
  },
  {
    id: 'T3',
    name: 'Blood Glucose (Fasting)',
    category: 'Chemistry',
    description: 'Measures blood sugar levels to screen for diabetes.',
    normalRange: 'Fasting: 70-100 mg/dL',
    price: 25.00,
    duration: '15',
    preparationInstructions: 'Fast for 8 hours for fasting glucose test.',
    isActive: true
  },
  {
    id: 'T4',
    name: 'Thyroid Function Test (TFT)',
    category: 'Endocrinology',
    description: 'Measures TSH, T3, and T4 hormones to assess thyroid function.',
    normalRange: 'TSH: 0.5-5.0 mIU/L',
    price: 85.00,
    duration: '60',
    preparationInstructions: 'Inform doctor of any medications.',
    isActive: true
  }
];

const mockReports: LabReport[] = [
  { // R1: John Patient - Normal CBC
    id: 'R1',
    patientId: '1',
    orderedBy: '3', // Dr. Michael Smith
    status: 'completed',
    orderDate: '2024-09-20T10:00:00Z',
    completedDate: '2024-09-21T14:30:00Z',
    results: [
      {
        testName: 'Complete Blood Count (CBC)',
        unit: 'K/uL',
        value: '7.5',
        normalRange: '4.0-11.0',
        status: 'normal',
        notes: 'White blood cell count is stable.'
      }
    ],
    technician: '2', // Sarah Technician
    priority: 'normal'
  },
  { // R2: Alice Johnson - Abnormal Lipid Panel
    id: 'R2',
    patientId: '5',
    orderedBy: '3', // Dr. Michael Smith
    status: 'completed',
    orderDate: '2024-09-22T09:00:00Z',
    completedDate: '2024-09-23T11:00:00Z',
    results: [
        {
            testName: 'Total Cholesterol',
            unit: 'mg/dL',
            value: '225',
            normalRange: '<200',
            status: 'abnormal',
            notes: 'High Total Cholesterol level noted.'
        },
        {
            testName: 'LDL',
            unit: 'mg/dL',
            value: '140',
            normalRange: '<100',
            status: 'abnormal',
            notes: 'LDL significantly elevated. Dietary review recommended.'
        }
    ],
    technician: '2', // Sarah Technician
    priority: 'urgent'
  },
  { // R3: Bob Smith - Critical TFT
    id: 'R3',
    patientId: '6',
    orderedBy: '3', // Dr. Michael Smith
    status: 'completed',
    orderDate: '2024-09-25T11:00:00Z',
    completedDate: '2024-09-25T17:00:00Z',
    results: [
        {
            testName: 'Thyroid Stimulating Hormone (TSH)',
            unit: 'mIU/L',
            value: '0.02',
            normalRange: '0.5-5.0',
            status: 'critical',
            notes: 'TSH level critically low, indicating hyperthyroidism. Contacting ordering physician STAT.'
        }
    ],
    technician: '2',
    priority: 'stat'
  },
  { // R4: John Patient - Pending Glucose
    id: 'R4',
    patientId: '1',
    orderedBy: '3',
    status: 'pending',
    orderDate: '2024-09-27T15:00:00Z',
    technician: '2',
    priority: 'normal'
  },
  { // R5: Alice Johnson - In Progress CBC
    id: 'R5',
    patientId: '5',
    orderedBy: '3',
    status: 'in_progress',
    orderDate: '2024-09-28T08:00:00Z',
    technician: '2',
    priority: 'urgent'
  },
  { // R6: Bob Smith - Completed Glucose
    id: 'R6',
    patientId: '6',
    orderedBy: '3',
    status: 'completed',
    orderDate: '2024-09-20T12:00:00Z',
    completedDate: '2024-09-20T13:00:00Z',
    results: [
        {
            testName: 'Blood Glucose (Fasting)',
            unit: 'mg/dL',
            value: '92',
            normalRange: '70-100',
            status: 'normal',
            notes: 'Fasting glucose is within the target range.'
        }
    ],
    technician: '2',
    priority: 'normal'
  }
];

const mockAppointments: Appointment[] = [
  {
    id: 'A1',
    patientId: '1',
    testIds: ['T3'],
    date: '2024-10-01',
    time: '10:00',
    status: 'scheduled',
    notes: 'Follow-up glucose test',
    createdAt: '2024-09-27T15:00:00Z'
  },
  {
    id: 'A2',
    patientId: '5',
    testIds: ['T1', 'T2'],
    date: '2024-09-29', // Today
    time: '14:30',
    status: 'confirmed',
    notes: 'Routine Annual Screening',
    createdAt: '2024-09-25T15:00:00Z'
  }
];

interface DataProviderProps {
  children: ReactNode;
}

export function DataProvider({ children }: DataProviderProps) {
  const [patients, setPatients] = useState<Patient[]>(mockPatients);
  const [tests, setTests] = useState<Test[]>(mockTests);
  const [reports, setReports] = useState<LabReport[]>(mockReports);
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);

  const addPatient = (patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPatient: Patient = {
      ...patient,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setPatients(prev => [...prev, newPatient]);
  };

  const updatePatient = (id: string, updates: Partial<Patient>) => {
    setPatients(prev =>
      prev.map(patient =>
        patient.id === id
          ? { ...patient, ...updates, updatedAt: new Date().toISOString() }
          : patient
      )
    );
  };

  const addTest = (test: Omit<Test, 'id'>) => {
    const newTest: Test = {
      ...test,
      id: Math.random().toString(36).substr(2, 9)
    };
    setTests(prev => [...prev, newTest]);
  };

  const updateTest = (id: string, updates: Partial<Test>) => {
    setTests(prev =>
      prev.map(test => (test.id === id ? { ...test, ...updates } : test))
    );
  };

  const addReport = (report: Omit<LabReport, 'id'>) => {
    const newReport: LabReport = {
      ...report,
      id: Math.random().toString(36).substr(2, 9)
    };
    setReports(prev => [...prev, newReport]);
  };

  const updateReport = (id: string, updates: Partial<LabReport>) => {
    setReports(prev =>
      prev.map(report => (report.id === id ? { ...report, ...updates } : report))
    );
  };

  const addAppointment = (appointment: Omit<Appointment, 'id' | 'createdAt'>) => {
    const newAppointment: Appointment = {
      ...appointment,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    setAppointments(prev => [...prev, newAppointment]);
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    setAppointments(prev =>
      prev.map(appointment =>
        appointment.id === id ? { ...appointment, ...updates } : appointment
      )
    );
  };

  const value = {
    patients,
    tests,
    reports,
    appointments,
    addPatient,
    updatePatient,
    addTest,
    updateTest,
    addReport,
    updateReport,
    addAppointment,
    updateAppointment
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
