import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Users, Plus, Edit, Trash2, Upload, Baby, Smile, UserPlus } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useForm } from 'react-hook-form';
import * as XLSX from 'xlsx';

const ChurchesPage = () => {
    const [churches, setChurches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingChurch, setEditingChurch] = useState(null);
    const [selectionChurch, setSelectionChurch] = useState(null); // Church selected for drill-down
    const [previewData, setPreviewData] = useState([]);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false);

    const navigate = useNavigate();
    const { register, handleSubmit, reset, setValue } = useForm();

    const handleChurchClick = (church) => {
        setSelectionChurch(church);
        setIsSelectionModalOpen(true);
    };

    const fetchChurches = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/churches', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setChurches(data);
            }
        } catch (error) {
            console.error("Failed to fetch churches:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChurches();
    }, []);

    const onOpenModal = (church = null) => {
        setEditingChurch(church);
        if (church) {
            setValue('name', church.name);
            setValue('address', church.address);
        } else {
            reset();
        }
        setIsModalOpen(true);
    };

    // Excel Import Handler
    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: 'binary' });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = XLSX.utils.sheet_to_json(ws);

            // Expected format: [{name: 'Church A', address: '123 St'}]
            // Transform keys to lowercase just in case
            const formattedData = data.map(row => ({
                name: row.Name || row.name || 'Unknown',
                address: row.Address || row.address || 'Unknown'
            }));

            setPreviewData(formattedData);
            setIsPreviewOpen(true);
            e.target.value = null; // reset input
        };
        reader.readAsBinaryString(file);
    };

    const saveImportedData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/churches/bulk', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ churches: previewData })
            });

            if (response.ok) {
                alert('Import successful!');
                setIsPreviewOpen(false);
                setPreviewData([]);
                fetchChurches();
            } else {
                alert('Import failed');
            }
        } catch (error) {
            console.error(error);
            alert('Error creating imported data');
        }
    };

    const onSubmit = async (data) => {
        try {
            const token = localStorage.getItem('token');
            const url = editingChurch
                ? `http://localhost:5000/api/churches/${editingChurch._id}`
                : 'http://localhost:5000/api/churches';

            const method = editingChurch ? 'PUT' : 'POST';

            console.log(`Submitting to ${url} with method ${method}`, data);

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                setIsModalOpen(false);
                reset(); // Clear form after success
                fetchChurches();
                alert(editingChurch ? 'Church updated!' : 'Church created successfully!');
            } else {
                const errData = await response.json();
                alert(`Operation failed: ${errData.message || response.statusText}`);
            }
        } catch (error) {
            console.error("Submission error:", error);
            alert(`An unexpected error occurred: ${error.message}. Check console for details.`);
        }
    };

    const onDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this church?')) return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/churches/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                fetchChurches();
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="p-8 text-center text-accent">Loading sanctuaries...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end border-b border-gray-200 pb-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">Churches</h1>
                    <p className="mt-1 text-sm text-accent">Manage your church branches and locations</p>
                </div>
                <div className="flex space-x-3">
                    <label className="cursor-pointer bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-md shadow-sm text-sm font-medium flex items-center transition-colors">
                        <Upload className="mr-2 h-4 w-4" />
                        Import Excel
                        <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleFileUpload} />
                    </label>
                    <Button variant="primary" onClick={() => onOpenModal(null)}>
                        <Plus className="mr-2 h-4 w-4" /> Add Church
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {churches.map((church) => (
                    <Card key={church._id} className="hover:shadow-2xl transition-shadow duration-300 group cursor-pointer" onClick={() => handleChurchClick(church)}>
                        <div className="h-3 bg-secondary w-full"></div>
                        <div className="p-6">
                            <div className="flex items-start justify-between">
                                <h3 className="text-xl font-bold text-gray-900 mb-2 font-serif group-hover:text-primary transition-colors">
                                    {church.name}
                                </h3>
                                <div className="flex space-x-2">
                                    <button
                                        className="text-gray-400 hover:text-primary p-1"
                                        onClick={(e) => { e.stopPropagation(); onOpenModal(church); }}
                                    >
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    <button
                                        className="text-gray-400 hover:text-red-500 p-1"
                                        onClick={(e) => { e.stopPropagation(); onDelete(church._id); }}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 mt-4">
                                <div className="flex items-center text-sm text-gray-600">
                                    <MapPin className="flex-shrink-0 mr-2 h-4 w-4 text-accent" />
                                    <span>{church.address}</span>
                                </div>
                            </div>

                            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
                                <span className="text-xs font-medium text-gray-400">
                                    Added: {new Date(church.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingChurch ? "Edit Church" : "Add New Church"}
            >
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <Input
                        label="Church Name"
                        {...register('name', { required: true })}
                    />
                    <Input
                        label="Address"
                        {...register('address', { required: true })}
                    />
                    <div className="flex justify-end pt-4 space-x-3">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            {editingChurch ? 'Update Changes' : 'Create Church'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Excel Preview Modal */}
            <Modal
                isOpen={isPreviewOpen}
                onClose={() => setIsPreviewOpen(false)}
                title="Preview Import Data"
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-500">
                        Found {previewData.length} records. Please review before saving.
                    </p>
                    <div className="max-h-60 overflow-y-auto border rounded-md">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {previewData.map((row, idx) => (
                                    <tr key={idx}>
                                        <td className="px-4 py-2 text-sm text-gray-900">{row.name}</td>
                                        <td className="px-4 py-2 text-sm text-gray-500">{row.address}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex justify-end pt-4 space-x-3">
                        <Button type="button" variant="ghost" onClick={() => setIsPreviewOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="button" variant="primary" onClick={saveImportedData}>
                            Confirm & Import
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Selection Modal (Drill-down) */}
            <Modal
                isOpen={isSelectionModalOpen}
                onClose={() => setIsSelectionModalOpen(false)}
                title={`View Data for ${selectionChurch?.name || 'Church'}`}
            >
                <div className="grid grid-cols-2 gap-4 pt-4">
                    <button
                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-secondary hover:bg-secondary/5 transition-all group"
                        onClick={() => navigate(`/dashboard/churches/${selectionChurch._id}/families`)}
                    >
                        <div className="p-3 bg-secondary/10 rounded-full text-secondary mb-3 group-hover:scale-110 transition-transform">
                            <Users className="h-8 w-8" />
                        </div>
                        <span className="font-bold text-gray-800">Church Members</span>
                        <span className="text-xs text-gray-500 mt-1">View Family-wise Data</span>
                    </button>

                    <button
                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-brand-600 hover:bg-brand-600/5 transition-all group"
                        onClick={() => navigate(`/dashboard/volunteers?church_id=${selectionChurch._id}`)}
                    >
                        <div className="p-3 bg-brand-600/10 rounded-full text-brand-600 mb-3 group-hover:scale-110 transition-transform">
                            <div className="h-8 w-8 text-center font-bold">V</div>
                        </div>
                        <span className="font-bold text-gray-800">Volunteers</span>
                        <span className="text-xs text-gray-500 mt-1">View Church Staff</span>
                    </button>

                    <button
                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
                        onClick={() => navigate(`/dashboard/churches/${selectionChurch._id}/families?tab=children`)}
                    >
                        <div className="p-3 bg-indigo-100 rounded-full text-indigo-600 mb-3 group-hover:scale-110 transition-transform">
                            <Baby className="h-8 w-8" />
                        </div>
                        <span className="font-bold text-gray-800">Children</span>
                        <span className="text-xs text-gray-500 mt-1">View Under 13s</span>
                    </button>

                    <button
                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all group"
                        onClick={() => navigate(`/dashboard/churches/${selectionChurch._id}/families?tab=teenagers`)}
                    >
                        <div className="p-3 bg-orange-100 rounded-full text-orange-600 mb-3 group-hover:scale-110 transition-transform">
                            <Smile className="h-8 w-8" />
                        </div>
                        <span className="font-bold text-gray-800">Teenagers</span>
                        <span className="text-xs text-gray-500 mt-1">View 13-19s</span>
                    </button>

                    <button
                        className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all group col-span-2"
                        onClick={() => navigate(`/dashboard/churches/${selectionChurch._id}/families?tab=newcomers`)}
                    >
                        <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 mb-3 group-hover:scale-110 transition-transform">
                            <UserPlus className="h-8 w-8" />
                        </div>
                        <span className="font-bold text-gray-800">New Comers</span>
                        <span className="text-xs text-gray-500 mt-1">View Recent Visitors</span>
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default ChurchesPage;
