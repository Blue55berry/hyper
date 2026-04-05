import React, { useEffect, useState } from 'react';
import { User, Trash2, Plus, Shield, Filter, X, LayoutGrid, Edit2 } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { useForm } from 'react-hook-form';
import { useSearchParams, useNavigate } from 'react-router-dom';

const VolunteersPage = () => {
    const [volunteers, setVolunteers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [churches, setChurches] = useState([]);
    const [members, setMembers] = useState([]);
    // departments now stores objects: { _id, name }
    const [dbDepartments, setDbDepartments] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
    const [editingDept, setEditingDept] = useState(null);
    const [filterDepartment, setFilterDepartment] = useState('All');
    
    const { register, handleSubmit, reset } = useForm();
    const { register: regDept, handleSubmit: handleDeptSubmit, reset: resetDept, setValue: setDeptValue } = useForm();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const churchIdFilter = searchParams.get('church_id');

    // Default hardcoded ones for UI logic
    const defaultDeptNames = ['General', 'Media', 'Choir', 'Ushers', 'Sunday School', 'Hospitality', 'Technical'];

    const fetchVolunteers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/volunteers', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) setVolunteers(await response.json());
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const fetchChurches = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/churches', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) setChurches(await response.json());
        } catch (e) { console.error(e); }
    };

    const fetchMembers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/members', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) setMembers(await response.json());
        } catch (e) { console.error(e); }
    };

    const fetchDepartments = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/volunteers/departments', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setDbDepartments(await response.json());
            }
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        fetchVolunteers();
        fetchChurches();
        fetchMembers();
        fetchDepartments();
    }, []);

    // Combine defaults and DB departments for the filter bar
    const filterOptions = ['All', ...new Set([...defaultDeptNames, ...dbDepartments.map(d => d.name)])];

    const onAddVolunteer = async (data) => {
        try {
            const token = localStorage.getItem('token');
            const branchId = data.branch_id || churchIdFilter || null;
            const payload = { ...data, password: 'password123', branch_id: branchId };
            const response = await fetch('http://localhost:5000/api/volunteers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                setIsModalOpen(false);
                reset();
                fetchVolunteers();
            }
        } catch (error) { console.error(error); }
    };

    const handleDeptManageSubmit = async (data) => {
        try {
            const token = localStorage.getItem('token');
            const url = editingDept 
                ? `http://localhost:5000/api/volunteers/departments/${editingDept._id}`
                : 'http://localhost:5000/api/volunteers/departments';
            const method = editingDept ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ name: data.dept_name })
            });

            if (response.ok) {
                setEditingDept(null);
                resetDept();
                fetchDepartments();
            } else {
                const err = await response.json();
                alert(err.message || 'Error');
            }
        } catch (error) { console.error(error); }
    };

    const deleteDept = async (id) => {
        if (!confirm('All volunteers in this department will still exist, but the category will be removed. Continue?')) return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/volunteers/departments/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) fetchDepartments();
        } catch (error) { console.error(error); }
    };

    const filteredVolunteers = volunteers.filter(v => {
        const matchesChurch = churchIdFilter ? (v.branch_id?._id === churchIdFilter || v.branch_id === churchIdFilter) : true;
        const matchesDept = filterDepartment === 'All' ? true : (v.department === filterDepartment);
        return matchesChurch && matchesDept;
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end border-b border-gray-200 pb-4 text-primary">
                <div>
                    <h1 className="text-4xl font-serif font-bold tracking-tight">Volunteers</h1>
                    <p className="mt-1 text-sm text-accent opacity-80">Track and organize church departments</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => { setIsDeptModalOpen(true); setEditingDept(null); resetDept(); }} className="gap-2 border-primary/20 text-primary hover:bg-primary/5">
                        <LayoutGrid className="h-4 w-4" /> Manage Depts
                    </Button>
                    <Button variant="primary" onClick={() => setIsModalOpen(true)} className="gap-2 shadow-lg shadow-brand-900/20">
                        <Plus className="h-4 w-4" /> Add Volunteer
                    </Button>
                </div>
            </div>

            {/* Department Filter Bar */}
            <div className="flex gap-2 pb-4 overflow-x-auto scroller-hide">
                {filterOptions.map(dept => (
                    <button
                        key={dept}
                        onClick={() => setFilterDepartment(dept)}
                        className={`px-5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${filterDepartment === dept
                            ? 'bg-primary text-white shadow-lg scale-105'
                            : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100 hover:border-primary/20'
                            }`}
                    >
                        {dept}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVolunteers.length > 0 ? (
                    filteredVolunteers.map((vol) => (
                        <div key={vol._id} className="relative group cursor-pointer" onClick={() => navigate(`/dashboard/volunteers/${vol._id}`)}>
                            <Card className="p-6 flex flex-col items-center text-center hover:shadow-xl transition-all hover:-translate-y-1 border-t-4 border-green-500 overflow-hidden">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDeleteVolunteer(vol._id); }}
                                    className="absolute top-4 right-4 text-gray-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>

                                <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center mb-4 ring-8 ring-green-500/5 group-hover:ring-green-500/10 transition-all">
                                    <Shield className="h-10 w-10 text-green-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 font-serif mb-1">{vol.username}</h3>
                                <p className="text-sm text-gray-500 mb-3">{vol.branch_id?.name || 'Central Head Office'}</p>
                                <div className="px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-widest">
                                    {vol.department || 'General'}
                                </div>
                            </Card>
                        </div>
                    ))
                ) : (
                    <div className="col-span-3 text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-100">
                        <User className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                        <p className="text-gray-400 font-medium italic">No volunteers active in {filterDepartment} department.</p>
                    </div>
                )}
            </div>

            {/* VOLUNTEER MODAL */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Volunteer Staff">
                <form onSubmit={handleSubmit(onAddVolunteer)} className="space-y-4">
                    <Input label="Username" {...register('username', { required: true })} placeholder="e.g. mike_media" />
                    <div>
                        <label className="block text-sm font-bold text-primary uppercase tracking-wider mb-2">Church Location</label>
                        <select
                            {...register('branch_id', { required: !churchIdFilter })}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 outline-none transition-all text-sm font-medium"
                            defaultValue={churchIdFilter || ""}
                        >
                            <option value="">Select Location</option>
                            {churches.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-primary uppercase tracking-wider mb-2">Department</label>
                        <Input list="dept-suggestions" {...register('department')} placeholder="Type or select department..." />
                        <datalist id="dept-suggestions">
                            {filterOptions.filter(d => d !== 'All').map(d => <option key={d} value={d} />)}
                        </datalist>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-primary uppercase tracking-wider mb-2">Link Member Profile</label>
                        <select
                            {...register('member_id')}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 outline-none transition-all text-sm font-medium"
                        >
                            <option value="">No link (Unique account)</option>
                            {members.map(m => <option key={m._id} value={m._id}>{m.first_name} {m.last_name}</option>)}
                        </select>
                    </div>
                    <div className="flex justify-end pt-4"><Button type="submit" variant="primary" className="px-10">Create Account</Button></div>
                </form>
            </Modal>

            {/* DEPARTMENT MANAGEMENT MODAL */}
            <Modal isOpen={isDeptModalOpen} onClose={() => setIsDeptModalOpen(false)} title="Manage Departments">
                <div className="space-y-6">
                    <form onSubmit={handleDeptSubmit(handleDeptManageSubmit)} className="flex items-end gap-2 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <div className="flex-1">
                            <Input label={editingDept ? "Edit Name" : "New Name"} {...regDept('dept_name', { required: true })} placeholder="e.g. MUSIC" />
                        </div>
                        <Button type="submit" variant="primary" className="h-[46px] mb-1">
                            {editingDept ? "Update" : "Create"}
                        </Button>
                        {editingDept && (
                            <Button type="button" variant="ghost" onClick={() => { setEditingDept(null); resetDept(); }} className="h-[46px] mb-1">Cancel</Button>
                        )}
                    </form>

                    <div>
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 pl-1">Existing Custom Departments</h4>
                        <div className="space-y-2">
                            {dbDepartments.map(dept => (
                                <div key={dept._id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-white hover:border-primary/20 transition-all group">
                                    <span className="font-bold text-primary">{dept.name}</span>
                                    <div className="flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={() => { setEditingDept(dept); setDeptValue('dept_name', dept.name); }} 
                                            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded"
                                        >
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button 
                                            onClick={() => deleteDept(dept._id)} 
                                            className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {dbDepartments.length === 0 && <p className="text-sm text-gray-400 text-center italic py-4">No custom departments yet.</p>}
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default VolunteersPage;
