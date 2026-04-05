import React, { useEffect, useState } from 'react';
import { Search, Filter, Eye, Plus, FileUp, Download, AlertCircle, CheckCircle2, Pencil, Image as ImageIcon, User, Camera, Users, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useForm } from 'react-hook-form';

const MembersPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importing, setImporting] = useState(false);
    const [importResult, setImportResult] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm();
    const [churches, setChurches] = useState([]);
    const [families, setFamilies] = useState([]);
    const [areas, setAreas] = useState([]); // Added
    const [viewTab, setViewTab] = useState('all'); // all, members, newcomers

    const selectedChurchId = watch('church_id');
    const selectedFamilyId = watch('family_id');
    const newFamilyName = watch('family_name');
    const sameAsPhone = watch('same_as_phone'); // Added
    const phoneValue = watch('phone'); // Added
    const [familyImagePreview, setFamilyImagePreview] = useState(null); // Added

    const fetchMembers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/members', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setMembers(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                setValue('profile_image', reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleFamilyImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFamilyImagePreview(reader.result);
                setValue('family_image', reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const downloadTemplate = () => {
        const headers = ["First Name", "Last Name", "Email", "Phone", "DOB", "Baptism Date", "Church Name", "Family Name", "Role", "Family Role"];
        const rows = [
            ["John", "Doe", "john@example.com", "1234567890", "1990-01-01", "2010-05-20", "Grace Cathedral", "Doe Family", "Member", "Head"]
        ];

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "member_import_template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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
        } catch (e) {
            console.error(e);
        }
    };

    const fetchFamilies = async (churchId) => {
        if (!churchId) {
            setFamilies([]);
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/members/church/${churchId}/families`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setFamilies(data);
            }
        } catch (e) {
            console.error("Failed to fetch families", e);
        }
    };

    const fetchAreas = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/members/areas', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                setAreas(await response.json());
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchMembers();
        fetchChurches();
        fetchAreas();
    }, []);

    // Watch for church selection changes
    useEffect(() => {
        if (sameAsPhone && phoneValue) {
            setValue('whatsapp_number', phoneValue);
        }
    }, [sameAsPhone, phoneValue, setValue]);

    useEffect(() => {
        if (selectedChurchId) {
            fetchFamilies(selectedChurchId);
            setValue('family_id', ''); // Reset family selection when church changes
        } else {
            setFamilies([]);
        }
    }, [selectedChurchId, setValue]);

    const onSubmitMember = async (data) => {
        try {
            const token = localStorage.getItem('token');
            const url = isEditMode
                ? `http://localhost:5000/api/members/${editingMember._id}`
                : 'http://localhost:5000/api/members';
            const method = isEditMode ? 'PUT' : 'POST';

            if (data.family_id === "") delete data.family_id;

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
                reset();
                setImagePreview(null);
                setFamilyImagePreview(null); // Added
                fetchMembers();
                setIsEditMode(false);
                setEditingMember(null);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const [barcodeCounter, setBarcodeCounter] = useState(null);
    const [allBarcodeStats, setAllBarcodeStats] = useState([]); // [NEW]

    const fetchAllBarcodeStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/members/barcode/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setAllBarcodeStats(await response.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const fetchBarcodeCount = (prefix) => {
        if (!prefix || prefix.length < 2) {
            setBarcodeCounter(null);
            return;
        }
        
        const normalizedInput = prefix.toUpperCase().replace(/[^A-Z]/g, '');
        
        const areaStat = allBarcodeStats.find(s => {
            if (!s?._id) return false;
            const normalizedId = s._id.toUpperCase().replace(/[^A-Z]/g, '');
            return normalizedId === normalizedInput || 
                   normalizedInput.endsWith(normalizedId) || 
                   normalizedId.endsWith(normalizedInput);
        });
        
        setBarcodeCounter(areaStat ? areaStat.count : 0);
    };

    useEffect(() => {
        if (isModalOpen) {
            fetchAllBarcodeStats();
        }
    }, [isModalOpen]);

    const handleEdit = (member) => {
        setEditingMember(member);
        setIsEditMode(true);
        reset({
            first_name: member.first_name,
            last_name: member.last_name,
            email: member.email,
            phone: member.phone,
            dob: member.dob ? new Date(member.dob).toISOString().split('T')[0] : '',
            church_id: member.church_id?._id || '',
            family_id: member.family_id?._id || '',
            role: member.role || 'Member',
            family_role: member.family_role || 'Son',
            gender: member.gender || '',
            profile_image: member.profile_image || '',
            adhaar_number: member.adhaar_number || '',
            adhaar_name: member.adhaar_name || '',
            blood_group: member.blood_group || '',
            family_code: member.family_id?.family_code || '',
            whatsapp_number: member.whatsapp_number || '',
            saantha_amount: member.saantha_amount || 0,
            baptism_date: member.baptism_date ? new Date(member.baptism_date).toISOString().split('T')[0] : '',
        });
        setImagePreview(member.profile_image || null);
        setFamilyImagePreview(member.family_id?.family_image || null);
        setIsModalOpen(true);
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setImporting(true);
        setImportResult(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/admin/import-members', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            });

            const result = await response.json();
            setImportResult(result);
            if (response.ok) {
                fetchMembers();
            }
        } catch (err) {
            setImportResult({ message: "Import failed due to server error" });
        } finally {
            setImporting(false);
        }
    };

    const handleExportMembers = () => {
        if (filteredMembers.length === 0) {
            alert("No members found to export");
            return;
        }

        const dataToExport = filteredMembers.map((m, index) => ({
            'S.NO': index + 1,
            'MEMBER CODE': m.member_code || m.family_id?.family_code || 'N/A',
            'FIRST NAME': m.first_name,
            'LAST NAME': m.last_name || '',
            'FAMILY NAME': m.family_id?.family_name || 'N/A',
            'CHURCH': m.church_id?.name || 'N/A',
            'SAANTHA (₹)': m.saantha_amount || 0,
            'ROLE': m.role,
            'GENDER': m.gender || 'N/A',
            'PHONE': m.phone || 'N/A',
            'EMAIL': m.email || 'N/A',
            'DOB': m.dob ? new Date(m.dob).toLocaleDateString() : 'N/A',
            'DEPARTMENT': m.department || 'General'
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Members");
        
        // Auto-size columns
        const colWidths = Object.keys(dataToExport[0] || {}).map(key => ({
            wch: Math.max(key.length, ...dataToExport.map(row => (row[key] || "").toString().length)) + 2
        }));
        worksheet['!cols'] = colWidths;

        XLSX.writeFile(workbook, `Church_Members_Directory_${new Date().toLocaleDateString()}.xlsx`);
    };

    const filteredMembers = members.filter(member => {
        const matchesSearch = (member.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (member.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (member.email || '').toLowerCase().includes(searchTerm.toLowerCase());
        
        if (!matchesSearch) return false;

        if (viewTab === 'members') return member.role !== 'New Comer';
        if (viewTab === 'newcomers') return member.role === 'New Comer';
        return true;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-gray-200 pb-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">Members Directory</h1>
                    <p className="mt-1 text-sm text-accent">View and manage church members</p>
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    <Button 
                        variant="outline" 
                        onClick={handleExportMembers}
                        className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:text-emerald-800 transition-all"
                    >
                        <FileSpreadsheet className="mr-2 h-4 w-4" /> Export
                    </Button>
                    <Button variant="outline" onClick={() => setIsImportModalOpen(true)} className="flex-1 sm:flex-none">
                        <FileUp className="mr-2 h-4 w-4" /> Import
                    </Button>
                    <Button 
                        variant="outline" 
                        onClick={() => { setIsEditMode(false); setEditingMember(null); reset({ role: 'New Comer' }); setIsModalOpen(true); }}
                        className="flex-1 sm:flex-none border-secondary text-secondary hover:bg-secondary/5"
                    >
                        <Plus className="mr-2 h-4 w-4" /> New Comer
                    </Button>
                    <Button 
                        variant="primary" 
                        onClick={() => { setIsEditMode(false); setEditingMember(null); reset({ role: 'Member' }); setIsModalOpen(true); }}
                        className="flex-1 sm:flex-none"
                    >
                        <Plus className="mr-2 h-4 w-4" /> Church Member
                    </Button>
                </div>
            </div>

            <div className="flex bg-gray-100 p-1 rounded-xl w-fit">
                {[
                    { id: 'all', label: 'All Records' },
                    { id: 'members', label: 'Church Members' },
                    { id: 'newcomers', label: 'New Comers' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setViewTab(tab.id)}
                        className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${
                            viewTab === tab.id 
                            ? 'bg-white text-primary shadow-sm' 
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <Card className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search members..."
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition duration-150 ease-in-out"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </Card>

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Family</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Church</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Saantha (₹)</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredMembers.length > 0 ? filteredMembers.map((member) => (
                                <tr key={member._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden">
                                                {member.profile_image ? (
                                                    <img src={member.profile_image} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <>{member.first_name?.[0]}{member.last_name?.[0]}</>
                                                )}
                                            </div>
                                            <div className="ml-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="text-sm font-medium text-gray-900">{member.first_name} {member.last_name}</div>
                                                    {(member.member_code || member.family_id?.family_code) && (
                                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary/5 text-primary border border-primary/10 tracking-widest uppercase">
                                                            {member.member_code || member.family_id.family_code}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-sm text-gray-500">{member.email || 'No email'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{member.family_id?.family_name || member.family_name || 'N/A'}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{member.church_id?.name || member.church_name || 'N/A'}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">₹{member.saantha_amount || 0}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">{member.role}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(member)} className="text-gray-400 hover:text-primary">
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <a href={`/dashboard/member/${member._id}`} className="p-2 text-gray-400 hover:text-primary rounded-md transition-colors">
                                                <Eye className="h-4 w-4" />
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No members found. Add one to get started!</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setImagePreview(null); }} title={isEditMode ? 'Edit Member' : 'Add New Member'} size="2xl">
                <form onSubmit={handleSubmit(onSubmitMember)} className="space-y-4">
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative group">
                            <div className="h-24 w-24 rounded-full border-4 border-primary/20 bg-gray-50 flex items-center justify-center overflow-hidden transition-all group-hover:border-primary">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                                ) : (
                                    <User className="h-12 w-12 text-gray-300" />
                                )}
                            </div>
                            <label className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full cursor-pointer shadow-lg hover:bg-primary-dark transition-colors">
                                <Camera className="h-4 w-4" />
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                            </label>
                            <input type="hidden" {...register('profile_image')} />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Member Profile Photo</p>
                    </div>

                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 mb-6">
                        {/* Family Photo Section */}
                        <div className="flex flex-col items-center mb-4 pb-4 border-b border-primary/10">
                            <div className="relative group">
                                <div className="h-28 w-44 rounded-xl border-2 border-dashed border-primary/20 bg-gray-50 flex items-center justify-center overflow-hidden transition-all group-hover:border-primary/40">
                                    {familyImagePreview ? (
                                        <img src={familyImagePreview} alt="Family Group" className="h-full w-full object-cover" />
                                    ) : (
                                        <div className="text-center p-2">
                                            <Users className="h-6 w-6 text-gray-300 mx-auto mb-1" />
                                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Upload Family Group Photo</p>
                                        </div>
                                    )}
                                </div>
                                <label className="absolute -bottom-2 -right-2 bg-secondary text-slate-900 p-1.5 rounded-lg cursor-pointer shadow-md hover:scale-110 transition-transform">
                                    <Camera className="h-3.5 w-3.5" />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFamilyImageChange} />
                                </label>
                                <input type="hidden" {...register('family_image')} />
                            </div>
                        </div>

                        <div className="flex items-center justify-between mb-3">
                            <p className="text-sm text-primary font-bold flex items-center">
                                <Download className="h-4 w-4 mr-2" /> Family Identification Code
                            </p>
                            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Manual Option</span>
                        </div>
                        <Input 
                            placeholder="Enter 8-char code (Optional)" 
                            className="bg-white border-primary/20 focus:border-primary font-mono uppercase tracking-widest text-center"
                            {...register('family_code', {
                                onChange: (e) => {
                                    const val = e.target.value;
                                    const prefix = val.replace(/[0-9]/g, '');
                                    fetchBarcodeCount(prefix);
                                }
                            })} 
                        />
                        {barcodeCounter !== null && (
                            <p className="text-[11px] font-bold text-emerald-600 mt-2 text-center uppercase tracking-widest bg-emerald-50 py-1 rounded-lg border border-emerald-100">
                                Current Count in this Area: <span className="text-emerald-700 text-sm pl-1">{barcodeCounter}</span>
                            </p>
                        )}
                        <p className="text-[10px] text-gray-400 mt-2 font-medium">Leave empty to auto-generate based on church and area rules.</p>
                        
                        {/* Area Code Guide */}
                        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 p-3 bg-white/40 rounded-xl border border-primary/5 text-[10px] select-none">
                            {[
                                { code: 'NBS', area: 'NEW BUS STAND' },
                                { code: 'MSN', area: 'M.S.NAGAR' },
                                { code: 'PYM', area: 'POYAMPALAYAM' },
                                { code: 'PDN', area: 'PANDIYAN NAGAR' },
                                { code: 'PRM', area: 'PERUMANALLUR' },
                                { code: 'RYP', area: 'RAYAPURAM' },
                                { code: 'SRN', area: 'SRI NAGAR' },
                                { code: 'UTH', area: 'UTHUKULI' },
                                { code: 'AVN', area: 'AVINASHI' }
                            ].map(item => {
                                const areaStat = allBarcodeStats.find(s => {
                                    if (!s?._id) return false;
                                    const normalizedId = s._id.toUpperCase().replace(/[^A-Z]/g, '');
                                    const normalizedItem = item.code.toUpperCase().replace(/[^A-Z]/g, '');
                                    return normalizedId.endsWith(normalizedItem);
                                });
                                const count = areaStat ? areaStat.count : 0;
                                return (
                                    <div key={item.code} 
                                        onClick={() => { setValue('family_code', item.code); fetchBarcodeCount(item.code); }}
                                        className="flex items-center justify-between border-b border-primary/5 pb-1 group hover:bg-white/50 px-1.5 rounded transition-all cursor-pointer hover:scale-[1.02]"
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-bold text-primary min-w-[28px]">{item.code}</span>
                                            <span className="text-gray-400 font-medium truncate max-w-[80px] group-hover:text-primary transition-colors">{item.area}</span>
                                        </div>
                                        <div className="flex items-center">
                                            {count === 0 ? (
                                                <span className="text-[8px] font-black text-emerald-500 bg-emerald-50 px-1 rounded-sm border border-emerald-100">NEW</span>
                                            ) : (
                                                <span className="text-[10px] font-bold text-accent bg-accent/5 px-1.5 rounded-full">{count}</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="First Name" {...register('first_name', { required: 'Required' })} error={errors.first_name?.message} />
                        <Input label="Initial" {...register('last_name', { required: 'Required' })} error={errors.last_name?.message} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Email" type="email" {...register('email')} />
                        <div className="space-y-1">
                            <Input label="Phone" {...register('phone')} />
                            <label className="flex items-center text-[10px] text-gray-500 font-bold uppercase tracking-wider  cursor-pointer hover:text-primary transition-colors pl-1">
                                <input 
                                    type="checkbox" 
                                    className="mr-1.5 h-3 w-3 rounded text-primary focus:ring-primary border-gray-300"
                                    {...register('same_as_phone')}
                                />
                                Same as WhatsApp
                            </label>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="WhatsApp Number" {...register('whatsapp_number')} />
                        <Input label="Baptism Date" type="date" {...register('baptism_date')} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <Input 
                                label="Date of Birth" 
                                type="date" 
                                {...register('dob')} 
                            />
                            {watch('dob') && (
                                <p className="text-[10px] font-bold text-secondary uppercase tracking-wider pl-1">
                                    Calculated Age: <span className="text-primary">{(() => {
                                        const birthDate = new Date(watch('dob'));
                                        const today = new Date();
                                        let age = today.getFullYear() - birthDate.getFullYear();
                                        const m = today.getMonth() - birthDate.getMonth();
                                        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
                                        return age;
                                    })()} Years</span>
                                </p>
                            )}
                        </div>
                        <div className="space-y-1">
                            <Input 
                                label="Adhaar Number" 
                                placeholder="XXXX XXXX XXXX"
                                maxLength={14}
                                {...register('adhaar_number', {
                                    onChange: (e) => {
                                        const value = e.target.value.replace(/\D/g, '');
                                        const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
                                        setValue('adhaar_number', formatted.slice(0, 14));
                                    }
                                })} 
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Input
                            label="Name as in Aadhaar"
                            placeholder="Exact name as printed on Aadhaar card"
                            {...register('adhaar_name')}
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-1 pl-1">Gender</label>
                            <select
                                {...register('gender')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 outline-none transition-all text-sm font-medium"
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-widest mb-1 pl-1">Blood Group</label>
                            <select
                                {...register('blood_group')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 outline-none transition-all text-sm font-medium"
                            >
                                <option value="">Select Blood Group</option>
                                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                                    <option key={bg} value={bg}>{bg}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="block text-sm font-bold text-primary uppercase tracking-tight mb-1">Family Role</label>
                            <select 
                                {...register('family_role', { required: 'Required' })}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 outline-none transition-all text-sm font-medium"
                            >
                                <option value="">Select Role</option>
                                <option value="Head">Head</option>
                                <option value="Spouse">Spouse</option>
                                <option value="Son">Son</option>
                                <option value="Daughter">Daughter</option>
                                <option value="Single">Single</option>
                                <option value="Dependent">Dependent</option>
                            </select>
                            {errors.family_role && <p className="text-[10px] text-red-500 font-bold uppercase mt-1 pl-1">{errors.family_role.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <label className="block text-sm font-bold text-primary uppercase tracking-tight mb-1">Status / Role</label>
                            <select 
                                {...register('role')}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 outline-none transition-all text-sm font-medium"
                            >
                                <option value="Member">Regular Member</option>
                                <option value="Volunteer">Church Volunteer</option>
                                <option value="New Comer">New Comer (Visitor)</option>
                            </select>
                        </div>
                    </div>

                    {/* Conditional Wedding Anniversary Field */}
                    {(watch('family_role') === 'Head' || watch('family_role') === 'Spouse') && (
                        <div className="animate-fade-in bg-secondary/5 p-4 rounded-xl border border-secondary/20 flex flex-col items-center">
                            <p className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-3">Celebratory Life Events</p>
                            <div className="w-full">
                                <Input 
                                    label="Wedding Anniversary" 
                                    type="date" 
                                    {...register('wedding_date')}
                                    className="bg-white" 
                                />
                            </div>
                        </div>
                    )}

                    <Input label="Santha Amount (Annual)" type="number" {...register('saantha_amount')} placeholder="0" />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Church</label>
                        <select
                            {...register('church_id', { required: 'Church is required' })}
                            className="block w-full px-4 py-3 rounded-md border-gray-300 focus:ring-primary focus:border-primary sm:text-sm border"
                        >
                            <option value="">Select a Church</option>
                            {churches.map(church => (
                                <option key={church._id} value={church._id}>{church.name}</option>
                            ))}
                        </select>
                        {errors.church_id && <p className="mt-1 text-sm text-red-600">{errors.church_id.message}</p>}
                    </div>

                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <label className="block text-sm font-medium text-primary mb-2">Family Assignment</label>

                        {/* Option 1: Select Existing */}
                        <div className="mb-4">
                            <label className="block text-xs text-gray-500 mb-1">Select Existing Family</label>
                            <select
                                {...register('family_id')}
                                className="block w-full px-4 py-2 rounded-md border-gray-300 focus:ring-primary focus:border-primary sm:text-sm border disabled:bg-gray-100 disabled:text-gray-400"
                                disabled={!selectedChurchId || families.length === 0}
                            >
                                <option value="">-- Choose from {families.length} families --</option>
                                {families.map(family => (
                                    <option key={family._id} value={family._id}>{family.family_name}</option>
                                ))}
                            </select>
                            {selectedChurchId && families.length === 0 && (
                                <p className="text-xs text-orange-500 mt-1">No families found in this church. Create one below.</p>
                            )}
                        </div>

                        <div className="relative flex items-center justify-center mb-4">
                            <div className="border-t border-gray-300 w-full"></div>
                            <span className="bg-gray-50 px-2 text-xs text-gray-500 uppercase">OR</span>
                            <div className="border-t border-gray-300 w-full"></div>
                        </div>

                        {/* Option 2: Create New (with Auto-suggest) */}
                        <Input
                            label="Create New Family"
                            {...register('family_name')}
                            list="family-suggestions"
                            placeholder="e.g. The Robinson Family"
                        />
                        <datalist id="family-suggestions">
                            {families.map(family => (
                                <option key={family._id} value={family.family_name} />
                            ))}
                        </datalist>
                    </div>

                    {/* Address and Area field for new family */}
                    {!selectedFamilyId && newFamilyName && (
                        <div className="animate-fade-in-down space-y-4">
                            <div className="p-3 bg-secondary/5 rounded-xl border border-secondary/10">
                                <label className="block text-xs font-bold text-secondary uppercase tracking-widest mb-2">Area Assignment</label>
                                <select
                                    {...register('area', { required: newFamilyName ? 'Area is required' : false })}
                                    className="block w-full px-4 py-2 rounded-md border-gray-300 focus:ring-primary focus:border-primary sm:text-sm border"
                                >
                                    <option value="">-- Choose Area --</option>
                                    <option value="NBS">NEW BUS STAND (NBS)</option>
                                    <option value="MSN">M.S.NAGAR (MSN)</option>
                                    <option value="PYM">POYAMPALAYAM (PYM)</option>
                                    <option value="PDN">PANDIYAN NAGAR (PDN)</option>
                                    <option value="PRM">PERUMANALLUR (PRM)</option>
                                    <option value="RYP">RAYAPURAM (RYP)</option>
                                    <option value="SRN">SRI NAGAR (SRN)</option>
                                    <option value="UTH">UTHUKULI (UTH)</option>
                                    <option value="AVN">AVINASHI (AVN)</option>
                                    {areas.map(a => (
                                        <option key={a._id} value={a.code}>{a.name} ({a.code})</option>
                                    ))}
                                </select>
                                {errors.area && <p className="text-[10px] text-red-500 font-bold uppercase mt-1 pl-1">{errors.area.message}</p>}
                            </div>

                            <Input
                                label="Family Address"
                                placeholder="Enter address for the new family"
                                {...register('family_address')}
                            />
                        </div>
                    )}

                    <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                        <Button type="submit" variant="primary" className="w-full sm:ml-3 sm:w-auto" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : 'Save Member'}
                        </Button>
                        <Button type="button" variant="ghost" className="mt-3 w-full sm:mt-0 sm:w-auto" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Bulk Import Modal */}
            <Modal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} title="Bulk Import Members">
                <div className="space-y-6 py-4 px-2">
                    <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                        <h4 className="flex items-center text-primary font-bold mb-2">
                            <Download className="mr-2 h-4 w-4" /> Step 1: Download Template
                        </h4>
                        <p className="text-sm text-gray-600 mb-3">Ensure your Excel file follows our standard format for seamless importing.</p>
                        <Button variant="outline" size="sm" className="bg-white" onClick={downloadTemplate}>Download CSV Template</Button>
                    </div>

                    <div className="space-y-3">
                        <h4 className="flex items-center text-primary font-bold">
                            <FileUp className="mr-2 h-4 w-4" /> Step 2: Upload File
                        </h4>
                        <div className="relative group cursor-pointer">
                            <input
                                type="file"
                                accept=".xlsx, .xls, .csv"
                                onChange={handleImport}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                disabled={importing}
                            />
                            <div className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${importing ? 'bg-gray-50 border-gray-200' : 'border-primary/20 bg-primary/5 group-hover:bg-primary/10 group-hover:border-primary/40'}`}>
                                {importing ? (
                                    <div className="flex flex-col items-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
                                        <p className="text-sm font-medium text-gray-900">Importing members...</p>
                                    </div>
                                ) : (
                                    <>
                                        <FileUp className="h-10 w-10 text-primary/40 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                                        <p className="text-sm font-bold text-gray-900">Click or drag to upload Excel/CSV</p>
                                        <p className="text-xs text-gray-500 mt-1">Columns: Church Name, Family Name, First Name, Last Name, Phone, DOB, Marriage Date</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {importResult && (
                        <div className={`p-4 rounded-xl border ${importResult.errors?.length === 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-orange-50 border-orange-100'}`}>
                            <div className="flex items-start">
                                {importResult.errors?.length === 0 ? (
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                                ) : (
                                    <AlertCircle className="h-5 w-5 text-orange-500 mr-2 shrink-0 mt-0.5" />
                                )}
                                <div>
                                    <p className={`text-sm font-bold ${importResult.errors?.length === 0 ? 'text-emerald-900' : 'text-orange-900'}`}>
                                        {importResult.message}
                                    </p>
                                    {importResult.errors?.length > 0 && (
                                        <div className="mt-2 max-h-32 overflow-y-auto">
                                            {importResult.errors.map((err, i) => (
                                                <p key={i} className="text-xs text-orange-700 font-medium whitespace-pre-wrap">• Row {err.row}: {err.error}</p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end pt-4">
                        <Button variant="ghost" onClick={() => { setIsImportModalOpen(false); setImportResult(null); }}>
                            Close
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default MembersPage;
