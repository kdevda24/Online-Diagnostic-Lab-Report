import React, { useState, useMemo } from 'react';
import { useData, Appointment, Patient } from '../../contexts/DataContext';
import { Plus, Search, Calendar, Clock, User, X, Edit, ChevronUp, ChevronDown } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import { useAuth } from '../../contexts/AuthContext';

// --- Appointment Modal Component ---
interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (appointment: Partial<Appointment>) => void;
  editingAppointment: Appointment | null;
  patients: Patient[];
  tests: { id: string, name: string }[];
}

function AppointmentModal({ isOpen, onClose, onSubmit, editingAppointment, patients, tests }: AppointmentModalProps) {
  const [formData, setFormData] = useState<Partial<Appointment>>({
    patientId: editingAppointment?.patientId || '',
    date: editingAppointment?.date || new Date().toISOString().split('T')[0],
    time: editingAppointment?.time || '09:00',
    testIds: editingAppointment?.testIds || [],
    status: editingAppointment?.status || 'scheduled',
    notes: editingAppointment?.notes || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTestChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.options)
      .filter(option => option.selected)
      .map(option => option.value);
    setFormData(prev => ({ ...prev, testIds: selectedOptions }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patientId || !formData.date || !formData.time || formData.testIds?.length === 0) {
        alert('Please fill out Patient, Date, Time, and select at least one Test.');
        return;
    }
    onSubmit(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} aria-hidden="true"></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              {editingAppointment ? 'Edit Appointment' : 'Schedule New Appointment'}
            </h3>
            
            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Patient Selector */}
              <div>
                <label htmlFor="patientId" className="block text-sm font-medium text-gray-700">Patient</label>
                <select name="patientId" id="patientId" required value={formData.patientId} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2">
                  <option value="">Select Patient</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.email})</option>
                  ))}
                </select>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700">Date</label>
                  <input type="date" name="date" id="date" required value={formData.date} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
                </div>
                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700">Time</label>
                  <input type="time" name="time" id="time" required value={formData.time} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
                </div>
              </div>
              
              {/* Tests Selector */}
              <div>
                <label htmlFor="testIds" className="block text-sm font-medium text-gray-700">Tests to be Performed (Hold Ctrl/Cmd to select multiple)</label>
                <select multiple name="testIds" id="testIds" required value={formData.testIds} onChange={handleTestChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 h-32">
                  {tests.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              {/* Status and Notes */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                  <select name="status" id="status" required value={formData.status} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2">
                    <option value="scheduled">Scheduled</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                    <input type="text" name="notes" id="notes" value={formData.notes} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onClose} className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors">
                  {editingAppointment ? 'Save Changes' : 'Schedule Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Main Appointments Page Component ---

function AppointmentsPage() {
  const { user } = useAuth();
  const { appointments, patients, tests, addAppointment, updateAppointment } = useData();
  const { addNotification } = useNotifications();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' }>({ key: 'date', direction: 'ascending' });

  const activeTests = tests.filter(t => t.isActive).map(t => ({ id: t.id, name: t.name }));

  const handleOpenCreate = () => {
    setEditingAppointment(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleSubmit = (appointmentData: Partial<Appointment>) => {
    if (editingAppointment) {
      updateAppointment(editingAppointment.id, appointmentData);
      addNotification({ type: 'success', title: 'Appointment Updated', message: `Appointment ${editingAppointment.id} updated successfully.` });
    } else {
      addAppointment(appointmentData as Omit<Appointment, 'id' | 'createdAt'>);
      addNotification({ type: 'success', title: 'Appointment Scheduled', message: `New appointment scheduled.` });
    }
  };

  const handleDelete = (appointmentId: string) => {
    if (window.confirm(`Are you sure you want to cancel appointment ${appointmentId}?`)) {
      updateAppointment(appointmentId, { status: 'cancelled' });
      addNotification({ type: 'warning', title: 'Appointment Cancelled', message: `Appointment ${appointmentId} has been cancelled.` });
    }
  };

  const augmentedAppointments = useMemo(() => {
    let appts = appointments;
    
    // Patient role filter
    if (user?.role === 'patient') {
        appts = appts.filter(a => a.patientId === user.id);
    }
    
    return appts.map(appointment => {
      const patient = patients.find(p => p.id === appointment.patientId);
      const testNames = appointment.testIds.map(id => activeTests.find(t => t.id === id)?.name || 'Unknown Test');

      return {
        ...appointment,
        patientName: patient?.name || 'Unknown Patient',
        testNames: testNames.join(', ')
      };
    });
  }, [appointments, patients, activeTests, user]);

  const filteredAppointments = useMemo(() => {
    let sortableAppointments = augmentedAppointments;

    // Filter by search term
    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      sortableAppointments = sortableAppointments.filter(app =>
        app.patientName.toLowerCase().includes(lowerCaseSearch) ||
        app.notes?.toLowerCase().includes(lowerCaseSearch) ||
        app.testNames.toLowerCase().includes(lowerCaseSearch)
      );
    }

    // Sort
    sortableAppointments.sort((a, b) => {
      const aVal = (a as any)[sortConfig.key];
      const bVal = (b as any)[sortConfig.key];
      
      let comparison = 0;
      if (sortConfig.key === 'date') {
          const aDateTime = new Date(`${a.date}T${a.time}`).getTime();
          const bDateTime = new Date(`${b.date}T${b.time}`).getTime();
          if (aDateTime > bDateTime) comparison = 1;
          if (aDateTime < bDateTime) comparison = -1;
      } else {
          if (aVal > bVal) comparison = 1;
          if (aVal < bVal) comparison = -1;
      }
      
      return sortConfig.direction === 'ascending' ? comparison : comparison * -1;
    });

    return sortableAppointments;
  }, [augmentedAppointments, searchTerm, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
        direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const SortIndicator = ({ columnKey }: { columnKey: string }) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'ascending' ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />;
  };

  const getStatusBadge = (status: Appointment['status']) => {
    switch (status) {
        case 'confirmed': return 'bg-green-100 text-green-800';
        case 'scheduled': return 'bg-blue-100 text-blue-800';
        case 'completed': return 'bg-purple-100 text-purple-800';
        case 'cancelled': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
  }

  const tableHeaders = [
    { key: 'patientName', label: 'Patient', sortable: true, hidden: user?.role === 'patient' },
    { key: 'date', label: 'Date / Time', sortable: true },
    { key: 'testNames', label: 'Tests', sortable: false },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'notes', label: 'Notes', sortable: false, hidden: user?.role === 'patient' },
  ];
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
            <Calendar className="h-7 w-7 mr-3 text-blue-600" /> Appointments
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {user?.role === 'patient' 
                ? 'View your upcoming and past appointment details.'
                : 'Manage the scheduling of patient tests and consultations.'
            }
          </p>
        </div>
        {user?.role !== 'patient' && (
            <button
            onClick={handleOpenCreate}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
            <Plus className="h-5 w-5 mr-2" />
            Schedule New
            </button>
        )}
      </div>

      <div className="bg-white shadow-xl rounded-xl">
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Search by patient name or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          {filteredAppointments.length === 0 ? (
             <div className="text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">No Appointments Found</h3>
                <p className="mt-1 text-sm text-gray-500">
                    You're all caught up!
                </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {tableHeaders.map((header) => 
                    !header.hidden && (
                        <th 
                            key={header.key} 
                            scope="col" 
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => header.sortable && handleSort(header.key)}
                        >
                            <div className="flex items-center">
                                {header.label}
                                {header.sortable && <SortIndicator columnKey={header.key} />}
                            </div>
                        </th>
                    )
                  )}
                  <th scope="col" className="relative px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-blue-50/50 transition-colors">
                    {user?.role !== 'patient' && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center">
                            <User className="h-4 w-4 mr-2 text-gray-400" /> {app.patientName}
                        </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(app.date).toLocaleDateString()} at {app.time}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={app.testNames}>{app.testNames}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(app.status)}`}>
                            {app.status.toUpperCase()}
                        </span>
                    </td>
                    {user?.role !== 'patient' && (
                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{app.notes || 'N/A'}</td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button 
                            onClick={() => handleOpenEdit(app)} 
                            className="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-100"
                            title="Edit Appointment"
                        >
                            <Edit className="h-5 w-5" />
                        </button>
                        <button 
                            onClick={() => handleDelete(app.id)} 
                            className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-100 disabled:opacity-50"
                            title="Cancel Appointment"
                            disabled={app.status === 'cancelled' || app.status === 'completed'}
                        >
                            <X className="h-5 w-5" />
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

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        editingAppointment={editingAppointment}
        patients={patients}
        tests={activeTests}
      />
    </div>
  );
}

export default AppointmentsPage;
