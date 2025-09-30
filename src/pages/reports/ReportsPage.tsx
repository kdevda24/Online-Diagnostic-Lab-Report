import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData, LabReport, ReportResult, Patient, Test } from '../../contexts/DataContext';
import { FileText, Search, Clock, CheckCircle, AlertTriangle, X, Download, Filter, TrendingUp, ChevronUp, ChevronDown } from 'lucide-react';

// Helper function to determine the overall status badge style for a report
const getReportStatusBadge = (status: LabReport['status']) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'in_progress':
      return 'bg-blue-100 text-blue-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Helper function to determine the results status icon and style
const getResultsStatus = (results?: ReportResult[]): { status: string, icon: React.ReactNode, color: string, badge: string } => {
    if (!results || results.length === 0) {
        return { status: 'N/A', icon: <Clock className="h-4 w-4" />, color: 'text-gray-500', badge: 'bg-gray-100 text-gray-800' };
    }

    const hasCritical = results.some(r => r.status === 'critical');
    const hasAbnormal = results.some(r => r.status === 'abnormal');

    if (hasCritical) {
        return { 
            status: 'Critical', 
            icon: <AlertTriangle className="h-4 w-4" />, 
            color: 'text-red-600', 
            badge: 'bg-red-100 text-red-800' 
        };
    }
    if (hasAbnormal) {
        return { 
            status: 'Abnormal', 
            icon: <TrendingUp className="h-4 w-4" />, 
            color: 'text-yellow-600', 
            badge: 'bg-yellow-100 text-yellow-800' 
        };
    }
    return { 
        status: 'Normal', 
        icon: <CheckCircle className="h-4 w-4" />, 
        color: 'text-green-600',
        badge: 'bg-green-100 text-green-800'
    };
};

// --- Report Detail Modal Component ---
interface ReportDetailModalProps {
    report: LabReport;
    patient: Patient | undefined;
    tests: Test[];
    onClose: () => void;
}

function ReportDetailModal({ report, patient, tests, onClose }: ReportDetailModalProps) {
    const { status, results } = getResultsStatus(report.results);
    const hasResults = report.status === 'completed' && results && report.results?.length > 0;
    
    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} aria-hidden="true"></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex justify-between items-start">
                            <h3 className="text-xl leading-6 font-bold text-gray-900 flex items-center" id="modal-title">
                                <FileText className="h-6 w-6 mr-2 text-blue-600" /> Lab Report #{report.id}
                            </h3>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        
                        <div className="mt-4 space-y-6">
                            {/* Patient Info Card */}
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <h4 className="text-lg font-semibold text-gray-800 mb-2">Patient Details</h4>
                                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                    <p><strong>Name:</strong> {patient?.name || 'N/A'}</p>
                                    <p><strong>Email:</strong> {patient?.email || 'N/A'}</p>
                                    <p><strong>Date of Birth:</strong> {patient?.dateOfBirth || 'N/A'}</p>
                                    <p><strong>Phone:</strong> {patient?.phone || 'N/A'}</p>
                                </div>
                            </div>
                            
                            {/* Status and Dates */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b pb-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Order Date</p>
                                    <p className="mt-1 text-sm text-gray-900">{new Date(report.orderDate).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Status</p>
                                    <span className={`mt-1 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${getReportStatusBadge(report.status)}`}>
                                        {report.status.toUpperCase().replace('_', ' ')}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Results Status</p>
                                    <span className={`mt-1 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${status.badge}`}>
                                        {status.status}
                                    </span>
                                </div>
                            </div>

                            {/* Report Results */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-800">Test Results</h4>
                                {!hasResults ? (
                                    <div className="p-4 bg-yellow-50 rounded-lg text-yellow-800 text-sm flex items-center">
                                        <AlertTriangle className="h-5 w-5 mr-2" />
                                        This report is {report.status.replace('_', ' ')} and does not yet contain results.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {report.results.map((result, index) => (
                                            <div key={index} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                                                <div className="flex justify-between items-center">
                                                    <p className="text-md font-medium text-gray-900">{result.testName}</p>
                                                    <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${getResultsStatus([result]).badge}`}>
                                                        {result.status}
                                                    </span>
                                                </div>
                                                <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-gray-600">
                                                    <p><strong>Result:</strong> <span className="font-semibold">{result.value}</span> {result.unit}</p>
                                                    <p><strong>Normal Range:</strong> {result.normalRange}</p>
                                                </div>
                                                {result.notes && (
                                                    <p className={`mt-2 text-xs p-2 rounded ${getResultsStatus([result]).badge}`}>
                                                        <strong className="capitalize">{result.status} Note:</strong> {result.notes}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        <button
                            type="button"
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm transition-colors"
                            onClick={onClose}
                        >
                            <Download className="h-5 w-5 mr-2" /> Download Report
                        </button>
                        <button
                            type="button"
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:w-auto sm:text-sm transition-colors"
                            onClick={onClose}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- Main Reports Page Component ---

function ReportsPage() {
    const { user } = useAuth();
    const { reports, patients, tests } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | LabReport['status']>('all');
    const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' }>({ key: 'orderDate', direction: 'descending' });

    // Combine data for display
    const augmentedReports = useMemo(() => {
        return reports.map(report => {
            const patient = patients.find(p => p.id === report.patientId);
            const testNames = tests.filter(t => report.results?.some(r => r.testName.includes(t.name))).map(t => t.name);

            return {
                ...report,
                patientName: patient?.name || 'Unknown Patient',
                patientEmail: patient?.email || '',
                resultStatus: getResultsStatus(report.results).status,
                testNames: testNames.join(', ') || 'N/A'
            };
        });
    }, [reports, patients, tests]);

    // Role-based access filtering
    const visibleReports = useMemo(() => {
        let filtered = augmentedReports;

        // 1. Filter by User Role (Patient only sees their own reports)
        if (user?.role === 'patient') {
            filtered = filtered.filter(report => report.patientId === user.id);
        }

        // 2. Filter by Search Term
        if (searchTerm) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(report => 
                report.id.toLowerCase().includes(lowerCaseSearch) ||
                report.patientName.toLowerCase().includes(lowerCaseSearch) ||
                report.patientEmail.toLowerCase().includes(lowerCaseSearch) ||
                report.testNames.toLowerCase().includes(lowerCaseSearch)
            );
        }

        // 3. Filter by Status
        if (filterStatus !== 'all') {
            filtered = filtered.filter(report => report.status === filterStatus);
        }

        // 4. Sort
        filtered.sort((a, b) => {
            if (sortConfig.key === 'patientName') {
                const aVal = a.patientName;
                const bVal = b.patientName;
                if (aVal < bVal) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aVal > bVal) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            }
            if (sortConfig.key === 'orderDate' || sortConfig.key === 'completedDate') {
                const aDate = new Date(a[sortConfig.key] || 0).getTime();
                const bDate = new Date(b[sortConfig.key] || 0).getTime();
                if (aDate < bDate) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aDate > bDate) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            }
            // Default sort for strings (id, status, priority)
            const aVal = a[sortConfig.key as keyof LabReport] as string;
            const bVal = b[sortConfig.key as keyof LabReport] as string;
            if (aVal < bVal) return sortConfig.direction === 'ascending' ? -1 : 1;
            if (aVal > bVal) return sortConfig.direction === 'ascending' ? 1 : -1;
            return 0;
        });

        return filtered;
    }, [augmentedReports, user, searchTerm, filterStatus, sortConfig]);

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

    const tableHeaders = [
        { key: 'id', label: 'Report ID', sortable: true },
        { key: 'patientName', label: 'Patient', sortable: true, hidden: user?.role === 'patient' },
        { key: 'testNames', label: 'Tests Included', sortable: false },
        { key: 'orderDate', label: 'Ordered', sortable: true },
        { key: 'status', label: 'Status', sortable: true },
        { key: 'resultStatus', label: 'Results', sortable: false },
        { key: 'priority', label: 'Priority', sortable: true },
    ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
            <FileText className="h-7 w-7 mr-3 text-blue-600" /> Laboratory Reports
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {user?.role === 'patient' 
            ? 'View your comprehensive test results and historical reports.'
            : 'Manage and track all patient laboratory reports in real-time.'}
        </p>
      </div>

      <div className="bg-white shadow-xl rounded-xl">
        <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            {/* Search Input */}
            <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Search by ID, patient, or test name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            {/* Status Filter */}
            <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <Filter className="h-5 w-5 text-gray-400" />
                </div>
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as 'all' | LabReport['status'])}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white text-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm appearance-none"
                >
                    <option value="all">All Statuses</option>
                    <option value="completed">Completed</option>
                    <option value="in_progress">In Progress</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <ChevronDown className="h-4 w-4" />
                </div>
            </div>

            {/* Quick Action Button (For non-patients) */}
            {user?.role !== 'patient' && (
                <button 
                    className="inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    onClick={() => console.log('Simulate redirect to New Report form')}
                >
                    <Plus className="h-5 w-5 mr-2" /> New Report
                </button>
            )}
        </div>

        {/* Reports Table */}
        <div className="overflow-x-auto">
          {visibleReports.length === 0 ? (
             <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">No Reports Found</h3>
                <p className="mt-1 text-sm text-gray-500">
                    Your current filters returned no matching lab reports.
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
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {visibleReports.map((report) => {
                    const { status, icon, badge } = getResultsStatus(report.results);

                    return (
                        <tr key={report.id} className="hover:bg-blue-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{report.id}</td>
                            {user?.role !== 'patient' && (
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.patientName}</td>
                            )}
                            <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={report.testNames}>{report.testNames}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(report.orderDate).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${getReportStatusBadge(report.status)}`}>
                                    {report.status.toUpperCase().replace('_', ' ')}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${badge}`}>
                                    {icon} <span className="ml-1">{status}</span>
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    report.priority === 'stat' ? 'bg-red-100 text-red-800' : report.priority === 'urgent' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                    {report.priority}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                    onClick={() => setSelectedReport(report)}
                                    className="text-blue-600 hover:text-blue-900 p-2 rounded-md bg-blue-50 hover:bg-blue-100 transition-colors"
                                >
                                    View Details
                                </button>
                            </td>
                        </tr>
                    );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
      
      {/* Render Modal if a report is selected */}
      {selectedReport && (
        <ReportDetailModal 
            report={selectedReport} 
            patient={patients.find(p => p.id === selectedReport.patientId)}
            tests={tests}
            onClose={() => setSelectedReport(null)} 
        />
      )}
    </div>
  );
}

export default ReportsPage;
