import React, { useState, useEffect, useMemo } from 'react';
import { LabReport, ReportResult, Test, useData } from '../../contexts/DataContext';
import { CheckCircle, X, Save, AlertTriangle, TrendingUp, TestTube, FileText } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

interface ResultsInputModalProps {
    isOpen: boolean;
    onClose: () => void;
    report: LabReport;
}

// Helper to determine the initial status of the entire report based on results
const determineOverallStatus = (results: ReportResult[]): 'normal' | 'abnormal' | 'critical' => {
    if (results.some(r => r.status === 'critical')) return 'critical';
    if (results.some(r => r.status === 'abnormal')) return 'abnormal';
    return 'normal';
};

function ResultsInputModal({ isOpen, onClose, report }: ResultsInputModalProps) {
    const { tests, patients, updateReport } = useData();
    const { addNotification } = useNotifications();
    
    // Convert current results (or create initial empty results) to local state for editing
    const [localResults, setLocalResults] = useState<ReportResult[]>(report.results || []);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const patient = patients.find(p => p.id === report.patientId);
    
    const reportTests = useMemo(() => {
        // Find the full test details corresponding to the results in the report
        if (!report.results) return [];
        return report.results.map(result => {
            return {
                ...tests.find(t => t.name === result.testName),
                ...result,
            } as (Test & ReportResult);
        });
    }, [report.results, tests]);

    // Effect to initialize/reset local state when the modal opens or report changes
    useEffect(() => {
        if (isOpen && report && report.results) {
            setLocalResults(report.results);
        }
    }, [isOpen, report]);

    const handleResultChange = (index: number, field: keyof ReportResult, value: string | 'normal' | 'abnormal' | 'critical') => {
        setLocalResults(prev =>
            prev.map((result, i) =>
                i === index ? { ...result, [field]: value } : result
            )
        );
    };

    const handleSaveAndComplete = async () => {
        setIsSubmitting(true);
        
        try {
            // 1. Final status check before saving
            const overallStatus = determineOverallStatus(localResults);

            // 2. Prepare the update payload
            const updatePayload = {
                status: 'completed' as LabReport['status'],
                completedDate: new Date().toISOString(),
                results: localResults,
                resultsStatus: overallStatus, 
            };

            // 3. Update the report in the DataContext
            await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay
            updateReport(report.id, updatePayload);

            addNotification({
                type: 'success',
                title: 'Report Completed',
                message: `Report ${report.id} finalized with overall status: ${overallStatus.toUpperCase()}`
            });

            onClose();
        } catch (error) {
            console.error("Failed to complete report:", error);
            addNotification({
                type: 'error',
                title: 'Submission Failed',
                message: 'Could not save and complete report. Check console for details.'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} aria-hidden="true"></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex justify-between items-center border-b pb-3 mb-4">
                            <h3 className="text-xl leading-6 font-bold text-gray-900 flex items-center">
                                <FileText className="h-6 w-6 mr-2 text-blue-600" />
                                Processing Report #{report.id}
                            </h3>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-700">
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        
                        {/* Patient and Report Metadata */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-6 p-3 bg-blue-50 rounded-lg">
                            <div><span className="font-medium">Patient:</span> {patient?.name || 'N/A'}</div>
                            <div><span className="font-medium">Order Date:</span> {new Date(report.orderDate).toLocaleDateString()}</div>
                            <div><span className="font-medium">Priority:</span> <span className="capitalize">{report.priority}</span></div>
                            <div><span className="font-medium">Status:</span> <span className="capitalize text-blue-700 font-semibold">{report.status.replace('_', ' ')}</span></div>
                        </div>

                        {/* Dynamic Results Input Area */}
                        <div className="space-y-6">
                            <h4 className="text-lg font-semibold text-gray-800 flex items-center">
                                <TestTube className="h-5 w-5 mr-2 text-gray-600" /> Test Results Entry ({localResults.length} Tests)
                            </h4>
                            
                            {localResults.length === 0 && (
                                <div className="p-4 bg-yellow-100 rounded-lg text-yellow-800 text-sm">
                                    No results defined for this report. (Report is likely missing required test entries.)
                                </div>
                            )}

                            {localResults.map((result, index) => {
                                const testDetails = reportTests[index] || {};

                                const StatusButton = ({ status, label, icon }: { status: ReportResult['status'], label: string, icon: React.ReactNode }) => (
                                    <button
                                        type="button"
                                        onClick={() => handleResultChange(index, 'status', status)}
                                        className={`flex items-center text-xs font-medium px-3 py-1 rounded-full transition-all ${
                                            result.status === status
                                            ? `ring-2 ring-offset-2 ${status === 'critical' ? 'bg-red-600 text-white ring-red-500' : status === 'abnormal' ? 'bg-yellow-600 text-white ring-yellow-500' : 'bg-green-600 text-white ring-green-500'}`
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        {icon}
                                        <span className="ml-1">{label}</span>
                                    </button>
                                );

                                return (
                                    <div key={index} className="border border-gray-200 p-4 rounded-lg shadow-sm bg-white">
                                        <h5 className="text-md font-bold mb-3 flex justify-between items-center">
                                            <span>{testDetails.testName}</span>
                                            <span className="text-xs font-normal text-gray-500">Normal Range: {testDetails.normalRange}</span>
                                        </h5>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {/* Result Value and Unit */}
                                            <div>
                                                <label className="block text-xs font-medium text-gray-500">Result Value ({testDetails.unit})</label>
                                                <input
                                                    type="text"
                                                    value={result.value}
                                                    onChange={(e) => handleResultChange(index, 'value', e.target.value)}
                                                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>

                                            {/* Status Selection */}
                                            <div className="md:col-span-2">
                                                <label className="block text-xs font-medium text-gray-500 mb-1">Result Status</label>
                                                <div className="flex space-x-2">
                                                    <StatusButton status="normal" label="Normal" icon={<CheckCircle className="h-4 w-4" />} />
                                                    <StatusButton status="abnormal" label="Abnormal" icon={<TrendingUp className="h-4 w-4" />} />
                                                    <StatusButton status="critical" label="Critical" icon={<AlertTriangle className="h-4 w-4" />} />
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {/* Technician Notes */}
                                        <div className="mt-4">
                                            <label className="block text-xs font-medium text-gray-500">Technician Notes</label>
                                            <textarea
                                                rows={2}
                                                value={result.notes || ''}
                                                onChange={(e) => handleResultChange(index, 'notes', e.target.value)}
                                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2 text-sm"
                                                placeholder="Add notes, context, or technical observations..."
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    
                    {/* Footer Actions */}
                    <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        <button
                            type="button"
                            onClick={handleSaveAndComplete}
                            disabled={isSubmitting}
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 sm:ml-3 sm:w-auto sm:text-sm transition-colors disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Finalizing...
                                </div>
                            ) : (
                                <><Save className="h-5 w-5 mr-2" /> Save & Complete Report</>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:w-auto sm:text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ResultsInputModal;
