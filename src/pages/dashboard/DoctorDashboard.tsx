import React, { useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { Users, FileText, Calendar, TrendingUp } from 'lucide-react';

function DoctorDashboard() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { reports, patients, appointments } = useData();

  // Robust Loading Guard
  if (isAuthLoading) {
    return (
        <div className="min-h-full flex items-center justify-center bg-gray-50 p-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="ml-3 text-lg text-gray-600">Loading Doctor View...</p>
        </div>
    );
  }
  
  if (!user) return null;

  // --- Data Processing ---

  const doctorReports = useMemo(() => {
    // CRITICAL: Defensive data check
    if (!reports || reports.length === 0) return [];
    return reports.filter(report => report.orderedBy === user.id);
  }, [reports, user.id]);


  const recentReports = useMemo(() => {
    return doctorReports
      .filter(report => report.status === 'completed')
      .sort((a, b) => new Date(b.completedDate || '').getTime() - new Date(a.completedDate || '').getTime())
      .slice(0, 5);
  }, [doctorReports]);

  const pendingReports = useMemo(() => {
      return doctorReports.filter(report => report.status === 'pending' || report.status === 'in_progress');
  }, [doctorReports]);

  const abnormalResults = useMemo(() => {
    // Relying on resultsStatus added to LabReport in DataContext
    return doctorReports.filter(report => report.resultsStatus === 'abnormal' || report.resultsStatus === 'critical');
  }, [doctorReports]);
  
  const todayAppointments = useMemo(() => {
    if (!appointments || appointments.length === 0) return [];
    return appointments.filter(appointment => {
        const appointmentDate = new Date(appointment.date);
        const today = new Date();
        return appointmentDate.toDateString() === today.toDateString();
    });
  }, [appointments]);

  const getPatientName = (patientId: string) => {
    // Defensive check on patients array
    if (!patients || patients.length === 0) return 'Unknown Patient';
    const patient = patients.find(p => p.id === patientId);
    return patient?.name || 'Unknown Patient';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Doctor Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Welcome back, {user.name}. Here's an overview of your patients and reports.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Patients</dt>
                  <dd className="text-lg font-medium text-gray-900">{patients.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Reports Ordered</dt>
                  <dd className="text-lg font-medium text-gray-900">{doctorReports.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-6 w-6 text-purple-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Today's Appointments</dt>
                  <dd className="text-lg font-medium text-gray-900">{todayAppointments.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-6 w-6 text-red-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Abnormal Results</dt>
                  <dd className="text-lg font-medium text-gray-900">{abnormalResults.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Reports */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Recent Lab Reports</h3>
            {recentReports.length === 0 ? (
              <p className="text-sm text-gray-500">No completed reports yet.</p>
            ) : (
              <div className="space-y-3">
                {recentReports.map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {getPatientName(report.patientId)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Report #{report.id} - {new Date(report.completedDate || '').toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      report.resultsStatus === 'normal' 
                        ? 'bg-green-100 text-green-800'
                        : report.resultsStatus === 'abnormal'
                        ? 'bg-yellow-100 text-yellow-800'
                        : report.resultsStatus === 'critical'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {report.resultsStatus || 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pending Reports */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Pending Reports</h3>
            {pendingReports.length === 0 ? (
              <p className="text-sm text-gray-500">No pending reports.</p>
            ) : (
              <div className="space-y-3">
                {pendingReports.slice(0, 5).map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {getPatientName(report.patientId)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Report #{report.id} - Ordered {new Date(report.orderDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      report.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {report.status === 'in_progress' ? 'In Progress' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Critical Results Alert */}
      {abnormalResults.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <TrendingUp className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                Attention Required
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>
                  You have {abnormalResults.length} report(s) with abnormal or critical results that may require immediate attention.
                </p>
              </div>
              <div className="mt-4">
                <div className="-mx-2 -my-1.5 flex">
                  <button className="bg-red-50 px-2 py-1.5 rounded-md text-sm font-medium text-red-800 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-red-50 focus:ring-red-600">
                    Review Reports
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <FileText className="h-4 w-4 mr-2" />
              Order New Test
            </button>
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <Users className="h-4 w-4 mr-2" />
              View Patients
            </button>
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Appointment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorDashboard;
