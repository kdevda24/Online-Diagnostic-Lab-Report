import React, { useState, useMemo } from 'react';
import { useData, Test } from '../../contexts/DataContext';
import { Plus, Search, TestTube, DollarSign, Clock, CheckCircle, X, ChevronUp, ChevronDown } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

// --- Test Modal Component ---
interface TestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (test: Partial<Test>) => void;
  editingTest: Test | null;
}

function TestModal({ isOpen, onClose, onSubmit, editingTest }: TestModalProps) {
  const [formData, setFormData] = useState<Partial<Test>>({
    name: editingTest?.name || '',
    category: editingTest?.category || '',
    description: editingTest?.description || '',
    normalRange: editingTest?.normalRange || '',
    price: editingTest?.price || 0,
    duration: editingTest?.duration || '30',
    preparationInstructions: editingTest?.preparationInstructions || '',
    isActive: editingTest?.isActive ?? true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.price || !formData.normalRange) {
        alert('Please fill out Name, Category, Price, and Normal Range.');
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
              {editingTest ? 'Edit Test' : 'Add New Test'}
            </h3>
            
            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Name and Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">Test Name</label>
                  <input type="text" name="name" id="name" required value={formData.name} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
                </div>
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700">Category</label>
                  <input type="text" name="category" id="category" required value={formData.category} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
                </div>
              </div>

              {/* Price and Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price ($)</label>
                  <input type="number" name="price" id="price" required value={formData.price} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" step="0.01" />
                </div>
                <div>
                  <label htmlFor="duration" className="block text-sm font-medium text-gray-700">Est. Duration (mins)</label>
                  <input type="number" name="duration" id="duration" required value={formData.duration} onChange={handleChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
                </div>
              </div>

              {/* Normal Range */}
              <div>
                <label htmlFor="normalRange" className="block text-sm font-medium text-gray-700">Normal Range / Reference Values</label>
                <textarea name="normalRange" id="normalRange" required value={formData.normalRange} onChange={handleChange} rows={2} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={3} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
              </div>

              {/* Instructions */}
              <div>
                <label htmlFor="preparationInstructions" className="block text-sm font-medium text-gray-700">Preparation Instructions</label>
                <textarea name="preparationInstructions" id="preparationInstructions" value={formData.preparationInstructions} onChange={handleChange} rows={3} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm p-2" />
              </div>

              {/* Is Active */}
              <div className="flex items-center">
                <input id="isActive" name="isActive" type="checkbox" checked={formData.isActive} onChange={handleChange}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="ml-2 block text-sm font-medium text-gray-900">
                  Test is Active (Available for ordering)
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onClose} className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors">
                  {editingTest ? 'Save Changes' : 'Create Test'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Main Tests Page Component ---
function TestsPage() {
  const { tests, addTest, updateTest } = useData();
  const { addNotification } = useNotifications();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<Test | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' }>({ key: 'name', direction: 'ascending' });

  const handleOpenCreate = () => {
    setEditingTest(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (test: Test) => {
    setEditingTest(test);
    setIsModalOpen(true);
  };

  const handleSubmit = (testData: Partial<Test>) => {
    if (editingTest) {
      updateTest(editingTest.id, testData);
      addNotification({ type: 'success', title: 'Test Updated', message: `${testData.name} updated successfully.` });
    } else {
      addTest(testData as Omit<Test, 'id'>);
      addNotification({ type: 'success', title: 'Test Added', message: `${testData.name} created successfully.` });
    }
  };

  const handleDelete = (testId: string, testName: string) => {
    if (window.confirm(`Are you sure you want to delete the test "${testName}"? (Demo: This action is irreversible)`)) {
      // In a real app, this would call a deleteTest function in DataContext.
      // For this demo, we'll mark it as inactive.
      updateTest(testId, { isActive: false, name: `${testName} (ARCHIVED)` });
      addNotification({ type: 'warning', title: 'Test Archived', message: `${testName} has been archived in this demo.` });
    }
  };

  const filteredTests = useMemo(() => {
    let sortableTests = [...tests];

    // Filter
    if (searchTerm) {
      const lowerCaseSearch = searchTerm.toLowerCase();
      sortableTests = sortableTests.filter(test =>
        test.name.toLowerCase().includes(lowerCaseSearch) ||
        test.category.toLowerCase().includes(lowerCaseSearch) ||
        test.description.toLowerCase().includes(lowerCaseSearch)
      );
    }

    // Sort
    sortableTests.sort((a, b) => {
      const aVal = (a as any)[sortConfig.key];
      const bVal = (b as any)[sortConfig.key];
      
      let comparison = 0;
      if (aVal > bVal) comparison = 1;
      if (aVal < bVal) comparison = -1;
      
      return sortConfig.direction === 'ascending' ? comparison : comparison * -1;
    });

    return sortableTests;
  }, [tests, searchTerm, sortConfig]);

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
    { key: 'name', label: 'Test Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'price', label: 'Price', sortable: true },
    { key: 'duration', label: 'Duration (mins)', sortable: true },
    { key: 'isActive', label: 'Status', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
            <TestTube className="h-7 w-7 mr-3 text-blue-600" /> Laboratory Test Catalog
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage the list of diagnostic procedures and reference information.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add New Test
        </button>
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
              placeholder="Search by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          {filteredTests.length === 0 ? (
             <div className="text-center py-12">
                <TestTube className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-lg font-medium text-gray-900">No Tests Found</h3>
                <p className="mt-1 text-sm text-gray-500">
                    Create a new test or check your search filters.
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
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTests.map((test) => (
                  <tr key={test.id} className="hover:bg-blue-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{test.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{test.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <DollarSign className="h-4 w-4 inline mr-1 text-green-600" />{test.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {test.duration} min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium ${
                            test.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                            {test.isActive ? 'Active' : 'Archived'}
                        </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button 
                            onClick={() => handleOpenEdit(test)} 
                            className="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-100"
                            title="Edit Test"
                        >
                            <Pencil className="h-5 w-5" />
                        </button>
                        <button 
                            onClick={() => handleDelete(test.id, test.name)} 
                            className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-100"
                            title="Archive Test (Demo Delete)"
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

      <TestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        editingTest={editingTest}
      />
    </div>
  );
}

export default TestsPage;
