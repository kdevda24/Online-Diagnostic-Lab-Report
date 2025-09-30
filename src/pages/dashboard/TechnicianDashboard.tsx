import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData, LabReport } from '../../contexts/DataContext';
import { TestTube, Clock, CheckCircle, AlertTriangle, ChevronUp, ChevronDown, FlaskConical, Pencil } from 'lucide-react';
import ResultsInputModal from '../../components/reports/ResultsInputModal';

// Helper function to get the status badge style
const getStatusBadge = (status: LabReport['status']) => {
    switch (status) {
        case 'completed': return 'bg-green-100 text-green-800';
        case 'in_progress': return 'bg-blue-100 text-blue-800';
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        case 'cancelled': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

function TechnicianDashboard() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { reports, patients, tests } = useData();
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'orderDate', direction: 'desc' });

  // Add a simple loading state check for a cleaner render
  if (isAuthLoading || !user) {
    return (
      <div className="min-h-full flex items-center justify-center bg-gray-50 p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="ml-3 text-lg text-gray-600">Loading Dashboard...</p>
      </div>
    );
  }

  // --- Data Filtering and Processing ---
  const technicianReports = useMemo(() => {
    if (!reports || !patients) return [];

    return reports.filter(
      // Technician sees reports assigned to them OR reports that are pending/in_progress (for open assignment)
      report => report.technician === user?.id || (report.status === 'pending' || report.status === 'in_progress')
    ).map(report => {
        // Augment report data with necessary names for display
        const patient = patients.find(p => p.id === report.patientId);
        // Find a relevant test name from the results array (for display)
        const testName = report.results[0]?.testName || 'Multiple Tests';

        return {
            ...report,
            patientName: patient?.name || 'Unknown Patient',
            testName: testName,
        };
    });
  }, [reports, patients, user?.id]);

  const actionableReports = technicianReports.filter(r => r.status !== 'completed' && r.status !== 'cancelled');

  const pendingReportsCount = actionableReports.filter(report => report.status === 'pending').length;
  const inProgressReportsCount = actionableReports.filter(report => report.status === 'in_progress').length;
  const completedToday = reports.filter(
    report => report.technician === user?.id &&
    report.status === 'completed' && 
    report.completedDate && 
    new Date(report.completedDate).toDateString() === new Date().toDateString()
  ).length;

  const urgentReportsCount = actionableReports.filter(report => report.priority === 'urgent' || report.priority === 'stat').length;

  // --- Sorting Logic ---
  const sortedActionableReports = useMemo(() => {
    let sortableReports = [...actionableReports];
    sortableReports.sort((a, b) => {
        const aVal = (a as any)[sortConfig.key];
        const bVal = (b as any)[sortConfig.key];
        
        let comparison = 0;
        if (sortConfig.key === 'orderDate') {
            const aDate = new Date(aVal).getTime();
            const bDate = new Date(bVal).getTime();
            if (aDate > bDate) comparison = 1;
            if (aDate < bDate) comparison = -1;
        } else {
            if (aVal > bVal) comparison = 1;
            if (aVal < bVal) comparison = -1;
        }
        
        return sortConfig.direction === 'asc' ? comparison : comparison * -1;
    });
    return sortableReports;
  }, [actionableReports, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
        direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const SortIndicator = ({ columnKey }: { columnKey: string }) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === 'asc' ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />;
  };

  // --- UI Handlers ---
  const handleEditResults = (report: LabReport) => {
    setSelectedReport(report);
  };

  const handleModalClose = () => {
    setSelectedReport(null);
  };

  const tableHeaders = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'patientName', label: 'Patient', sortable: false },
    { key: 'testName', label: 'Test Type', sortable: false },
    { key: 'orderDate', label: 'Order Date', sortable: true },
    { key: 'priority', label: 'Priority', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Lab Technician Dashboard</h1>
        <p className="mt-1 text-base text-gray-600">
          Welcome back, {user?.name}. Manage and process pending lab tests.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow-lg rounded-xl p-5 border-t-4 border-yellow-500">
            <dl>
                <dt className="text-sm font-medium text-gray-500 truncate flex items-center"><Clock className="h-4 w-4 mr-1 text-yellow-500" /> Pending Tests</dt>
                <dd className="text-3xl font-extrabold text-gray-900 mt-1">{pendingReportsCount}</dd>
            </dl>
        </div>
        <div className="bg-white overflow-hidden shadow-lg rounded-xl p-5 border-t-4 border-blue-500">
            <dl>
                <dt className="text-sm font-medium text-gray-500 truncate flex items-center"><TestTube className="h-4 w-4 mr-1 text-blue-500" /> In Progress</dt>
                <dd className="text-3xl font-extrabold text-gray-900 mt-1">{inProgressReportsCount}</dd>
            </dl>
        </div>
        <div className="bg-white overflow-hidden shadow-lg rounded-xl p-5 border-t-4 border-red-500">
            <dl>
                <dt className="text-sm font-medium text-gray-500 truncate flex items-center"><AlertTriangle className="h-4 w-4 mr-1 text-red-500" /> Urgent/STAT</dt>
                <dd className="text-3xl font-extrabold text-gray-900 mt-1">{urgentReportsCount}</dd>
            </dl>
        </div>
        <div className="bg-white overflow-hidden shadow-lg rounded-xl p-5 border-t-4 border-green-500">
            <dl>
                <dt className="text-sm font-medium text-gray-500 truncate flex items-center"><CheckCircle className="h-4 w-4 mr-1 text-green-500" /> Completed Today</dt>
                <dd className="text-3xl font-extrabold text-gray-900 mt-1">{completedToday}</dd>
            </dl>
        </div>
      </div>

      {/* Actionable Work Queue */}
      <div className="bg-white shadow-xl rounded-xl">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                <FlaskConical className="h-5 w-5 mr-2 text-gray-600" /> Action Required Reports ({actionableReports.length})
            </h3>
        </div>
        <div className="overflow-x-auto">
            {actionableReports.length === 0 ? (
                <div className="text-center py-12">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-400" />
                    <h3 className="mt-2 text-lg font-medium text-gray-900">Queue Cleared</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        No outstanding reports requiring lab results entry.
                    </p>
                </div>
            ) : (
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {tableHeaders.map((header) => (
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
                            ))}
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {sortedActionableReports.map((report) => (
                            <tr key={report.id} className="hover:bg-yellow-50/30 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{report.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.patientName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{report.testName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(report.orderDate).toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        report.priority === 'stat' ? 'bg-red-100 text-red-800' : report.priority === 'urgent' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {report.priority}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(report.status)}`}>
                                        {report.status.toUpperCase().replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleEditResults(report as LabReport)}
                                        className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                                    >
                                        <Pencil className="h-4 w-4 mr-2" />
                                        Enter Results
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
      </div>
      
      {/* Results Input Modal */}
      {selectedReport && (
        <ResultsInputModal
          isOpen={!!selectedReport}
          onClose={handleModalClose}
          report={selectedReport}
        />
      )}
    </div>
  );
}

export default TechnicianDashboard;
