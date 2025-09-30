import React, { useState } from 'react';
import { useData, Patient } from '../../contexts/DataContext';
import { Plus, Search, User, Trash2, Pencil, Calendar, Mail, Phone, Home, AlertCircle, Users } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import { useAuth } from '../../contexts/AuthContext';

function PatientsPage() {
  const { user } = useAuth();
  // Removed unused report functions to clean up imports:
  // const { patients, addPatient, updatePatient, updateReport, reports } = useData(); 
  const { patients, addPatient, updatePatient, reports } = useData();
  const { addNotification } = useNotifications();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [newPatientData, setNewPatientData] = useState<Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>>({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: 'other',
    address: '',
    emergencyContact: '',
  });

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.includes(searchTerm)
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleOpenCreate = () => {
    setEditingPatient(null);
    setNewPatientData({
      name: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: 'other',
      address: '',
      emergencyContact: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setNewPatientData({
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        dateOfBirth: patient.dateOfBirth,
        gender: patient.gender,
        address: patient.address,
        emergencyContact: patient.emergencyContact,
    });
    setIsModalOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setNewPatientData({
      ...newPatientData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Simple form validation
    if (!newPatientData.name || !newPatientData.email || !newPatientData.dateOfBirth || !newPatientData.gender) {
        addNotification({
            type: 'error',
            title: 'Validation Failed',
            message: 'Please fill in all required fields (Name, Email, DoB, Gender).'
        });
        return;
    }

    if (editingPatient) {
        updatePatient(editingPatient.id, newPatientData);
        addNotification({
            type: 'success',
            title: 'Patient Updated',
            message: `${newPatientData.name}'s record has been updated successfully.`
        });
    } else {
        addPatient(newPatientData);
        addNotification({
            type: 'success',
            title: 'Patient Added',
            message: `${newPatientData.name} has been added as a new patient.`
        });
    }

    setIsModalOpen(false);
    setEditingPatient(null);
  };

  const handleDelete = (patientId: string, patientName: string) => {
    if (!window.confirm(`Are you sure you want to delete patient ${patientName}? This action is irreversible in a real production environment.`)) {
        return;
    }

    // Simulate delete by modifying the patient's name to indicate deletion in this demo.
    // In a production app, we would add a proper delete/archive function to DataContext.
    updatePatient(patientId, { name: `${patientName} (DELETED - DEMO)`, email: `deleted-${patientId}@demo.com` });

    addNotification({
        type: 'warning',
        title: 'Patient Deleted (Demo)',
        message: `${patientName}'s record has been marked as deleted. Implement proper delete logic in DataContext.`
    });
  };

  const getPatientReportsCount = (patientId: string) => {
      return reports.filter(r => r.patientId === patientId).length;
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
            <Users className="h-7 w-7 mr-3 text-blue-600" /> Patient Management
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            View, search, and manage all patient records in the system.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add New Patient
        </button>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          {filteredPatients.length === 0 ? (
             <div className="text-center py-12">
                <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No patients found</h3>
                <p className="mt-1 text-sm text-gray-500">
                    Try adjusting your search filters.
                </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reports</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <User className="h-5 w-5 text-blue-600" />
                            </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{patient.name}</div>
                          <div className="text-sm text-gray-500">{patient.gender} | DoB: {patient.dateOfBirth}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{patient.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{patient.phone}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600 font-medium">
                        {getPatientReportsCount(patient.id)} Reports
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(patient.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button 
                            onClick={() => handleOpenEdit(patient)} 
                            className="text-blue-600 hover:text-blue-900 p-1 rounded-full hover:bg-blue-50"
                            title="Edit Patient"
                        >
                            <Pencil className="h-5 w-5" />
                        </button>
                        <button 
                            onClick={() => handleDelete(patient.id, patient.name)} 
                            className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                            title="Delete Patient (Demo)"
                        >
                            <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal for Add/Edit Patient */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setIsModalOpen(false)}></div>

            {/* Modal panel */}
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${editingPatient ? 'bg-blue-100' : 'bg-green-100'} sm:mx-0 sm:h-10 sm:w-10`}>
                    {editingPatient ? <Pencil className="h-6 w-6 text-blue-600" /> : <Plus className="h-6 w-6 text-green-600" />}
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                      {editingPatient ? 'Edit Patient Record' : 'Add New Patient'}
                    </h3>
                    <div className="mt-4">
                      <form className="space-y-4" onSubmit={handleSubmit}>
                        {/* Name */}
                        <div>
                          <label htmlFor="name" className="flex items-center text-sm font-medium text-gray-700">
                            <User className="h-4 w-4 mr-1 text-gray-400" /> Full Name
                          </label>
                          <input type="text" name="name" id="name" required value={newPatientData.name} onChange={handleChange}
                            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
                            placeholder="Patient's full name"
                          />
                        </div>
                        
                        {/* Email */}
                        <div>
                          <label htmlFor="email" className="flex items-center text-sm font-medium text-gray-700">
                            <Mail className="h-4 w-4 mr-1 text-gray-400" /> Email
                          </label>
                          <input type="email" name="email" id="email" required value={newPatientData.email} onChange={handleChange}
                            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
                            placeholder="patient@example.com"
                          />
                        </div>

                        {/* Phone */}
                        <div>
                          <label htmlFor="phone" className="flex items-center text-sm font-medium text-gray-700">
                            <Phone className="h-4 w-4 mr-1 text-gray-400" /> Phone
                          </label>
                          <input type="tel" name="phone" id="phone" value={newPatientData.phone} onChange={handleChange}
                            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
                            placeholder="+1 (555) 555-5555"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Date of Birth */}
                            <div>
                                <label htmlFor="dateOfBirth" className="flex items-center text-sm font-medium text-gray-700">
                                    <Calendar className="h-4 w-4 mr-1 text-gray-400" /> Date of Birth
                                </label>
                                <input type="date" name="dateOfBirth" id="dateOfBirth" required value={newPatientData.dateOfBirth} onChange={handleChange}
                                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
                                />
                            </div>

                            {/* Gender */}
                            <div>
                                <label htmlFor="gender" className="flex items-center text-sm font-medium text-gray-700">
                                    <User className="h-4 w-4 mr-1 text-gray-400" /> Gender
                                </label>
                                <select id="gender" name="gender" required value={newPatientData.gender} onChange={handleChange}
                                    className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>

                        {/* Address */}
                        <div>
                          <label htmlFor="address" className="flex items-center text-sm font-medium text-gray-700">
                            <Home className="h-4 w-4 mr-1 text-gray-400" /> Address
                          </label>
                          <input type="text" name="address" id="address" value={newPatientData.address} onChange={handleChange}
                            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
                            placeholder="123 Example Street"
                          />
                        </div>

                        {/* Emergency Contact */}
                        <div>
                          <label htmlFor="emergencyContact" className="flex items-center text-sm font-medium text-gray-700">
                            <AlertCircle className="h-4 w-4 mr-1 text-gray-400" /> Emergency Contact Phone
                          </label>
                          <input type="tel" name="emergencyContact" id="emergencyContact" value={newPatientData.emergencyContact} onChange={handleChange}
                            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md p-2"
                            placeholder="+1 (555) 111-2222"
                          />
                        </div>

                        <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                            <button
                                type="submit"
                                className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white sm:col-start-2 sm:text-sm transition-colors ${
                                    editingPatient ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'
                                } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
                            >
                                {editingPatient ? 'Save Changes' : 'Create Patient'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm"
                            >
                                Cancel
                            </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientsPage;