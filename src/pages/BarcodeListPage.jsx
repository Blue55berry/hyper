import React, { useState, useEffect } from 'react';
import { List, Search, ArrowRight, Barcode as BarcodeIcon, Filter, Plus, Pencil } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useNavigate } from 'react-router-dom';

const BarcodeListPage = () => {
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isBySearch, setIsBySearch] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [newArea, setNewArea] = useState({ code: '', name: '', church_id: '' });
    const [churches, setChurches] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
        fetchChurches();
    }, []);

    const fetchChurches = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/churches', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                setChurches(await response.json());
            }
        } catch (error) {
            console.error(error);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/members/barcode/stats', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Error fetching barcode stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddArea = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const url = isEditMode 
                ? `http://localhost:5000/api/members/areas/${editingId}`
                : 'http://localhost:5000/api/members/areas';
            const method = isEditMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newArea)
            });
            if (response.ok) {
                setIsModalOpen(false);
                setNewArea({ code: '', name: '', church_id: '' });
                setIsEditMode(false);
                setEditingId(null);
                fetchStats();
            } else {
                const errorData = await response.json();
                alert(errorData.message || 'Failed to process area');
            }
        } catch (error) {
            console.error('Error processing area:', error);
        }
    };

    const handleEditClick = (e, item) => {
        e.stopPropagation(); // Don't navigate
        setIsEditMode(true);
        setEditingId(item.dbId);
        // Find church_id if possible, or leave blank
        const church = churches.find(c => c.code === item.church) || churches[0];
        setNewArea({ 
            code: item.area, 
            name: item.areaLongName, 
            church_id: item.dbId ? (churches.find(c => c.code === item.church)?._id || '') : (churches[0]?._id || '')
        });
        setIsModalOpen(true);
    };

    const filteredStats = stats.filter(s =>
        s.prefix.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.area.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalFamilies = stats.reduce((acc, curr) => acc + (curr.familyCount || 0), 0);
    const totalMembers = stats.reduce((acc, curr) => acc + (curr.memberCount || 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-6">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary flex items-center">
                        <BarcodeIcon className="mr-3 h-8 w-8 text-secondary" /> Barcode Statistics
                    </h1>
                    {/* <p className="mt-1 text-sm text-accent">Prefix utilization and family counts across all areas.</p> */}
                </div>
                <div className="flex gap-4 items-center">
                    <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Add Area
                    </Button>
                    <div className="flex gap-4">
                        <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-brand-100 text-center">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Families</p>
                            <p className="text-2xl font-bold text-primary">{totalFamilies}</p>
                        </div>
                        <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-brand-100 text-center">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Members</p>
                            <p className="text-2xl font-bold text-secondary">{totalMembers}</p>
                        </div>
                    </div>
                </div>
            </div>

            <Card className="overflow-hidden border-none shadow-xl">
                <div className="p-4 bg-gray-50 border-b border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by prefix or area code..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 ring-primary/20 outline-none transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 text-gray-500 uppercase text-[10px] font-bold tracking-widest border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Prefix</th>
                                <th className="px-6 py-4">Area Name</th>
                                <th className="px-6 py-4 text-center">Families</th>
                                <th className="px-6 py-4 text-center">Members</th>
                                <th className="px-6 py-4 text-center">Utilized</th>
                                <th className="px-6 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                [1, 2, 3].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="6" className="px-6 py-8 bg-gray-50/30"></td>
                                    </tr>
                                ))
                            ) : filteredStats.length > 0 ? (
                                // Sort by utilized first
                                [...filteredStats].sort((a, b) => (b.familyCount || 0) - (a.familyCount || 0)).map((item) => (
                                    <tr
                                        key={item.prefix}
                                        onClick={() => item.familyCount > 0 && navigate(`/dashboard/barcode-list/${item.prefix}`)}
                                        className={`transition-colors group ${item.familyCount > 0 ? 'hover:bg-primary/5 cursor-pointer' : 'opacity-60'}`}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-mono font-bold text-primary text-lg tracking-wider group-hover:text-secondary transition-colors">
                                                    {item.prefix}
                                                </span>
                                                <span className="text-[9px] text-gray-400 font-bold">CHURCH: {item.church} | AREA: {item.area}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-gray-700 uppercase text-xs tracking-tight">
                                                {item.areaLongName}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="inline-flex items-center justify-center h-10 w-16 rounded-xl bg-primary/10 text-primary font-bold text-lg border border-primary/10 group-hover:bg-primary group-hover:text-white transition-all">
                                                {item.familyCount || 0}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="inline-flex items-center justify-center h-10 w-16 rounded-xl bg-secondary/10 text-brand-800 font-bold text-lg border border-secondary/10 group-hover:bg-secondary transition-all">
                                                {item.memberCount || 0}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {item.familyCount > 0 ? (
                                                <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-green-100 text-green-700">
                                                    ACTIVE
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-gray-100 text-gray-400">
                                                    VACANT
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {item.dbId && !['NBS', 'MSN', 'PYM', 'PDN', 'PRM', 'RYP', 'SRN', 'UTH', 'AVN'].includes(item.area) && (
                                                    <button 
                                                        onClick={(e) => handleEditClick(e, item)}
                                                        className="p-2 text-gray-400 hover:text-secondary hover:bg-secondary/10 rounded-lg transition-all"
                                                        title="Edit Area"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                )}
                                                {item.familyCount > 0 && (
                                                    <div className="p-2 text-gray-400 group-hover:text-primary transition-all">
                                                        <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-400 italic">
                                        No barcode prefixes found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal 
                isOpen={isModalOpen} 
                onClose={() => {
                    setIsModalOpen(false);
                    setIsEditMode(false);
                    setEditingId(null);
                    setNewArea({ code: '', name: '', church_id: '' });
                }} 
                title={isEditMode ? "Edit Area Details" : "Add Newly Create Area"}
            >
                <form onSubmit={handleAddArea} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                         <Input 
                            label="Area Pin (3 Letters)" 
                            placeholder="e.g. RYP" 
                            maxLength={3}
                            value={newArea.code}
                            onChange={(e) => setNewArea({...newArea, code: e.target.value.toUpperCase()})}
                            required
                        />
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Church</label>
                            <select
                                className="block w-full px-4 py-3 rounded-md border-gray-300 focus:ring-primary focus:border-primary sm:text-sm border"
                                value={newArea.church_id}
                                onChange={(e) => setNewArea({...newArea, church_id: e.target.value})}
                                required
                            >
                                <option value="">Select Church</option>
                                {churches.map(c => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <Input 
                        label="Full Area Name" 
                        placeholder="e.g. RAYAPURAM" 
                        value={newArea.name}
                        onChange={(e) => setNewArea({...newArea, name: e.target.value.toUpperCase()})}
                        required
                    />
                    <div className="flex justify-end gap-3 mt-6">
                        <Button variant="ghost" onClick={() => {
                            setIsModalOpen(false);
                            setIsEditMode(false);
                            setNewArea({ code: '', name: '', church_id: '' });
                        }}>Cancel</Button>
                        <Button variant="primary" type="submit">
                            {isEditMode ? 'Update Area' : 'Create Area'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default BarcodeListPage;
