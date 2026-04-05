import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Phone, Calendar, ArrowLeft, Home, Heart, DollarSign, Mail, MapPin, BadgeCheck, PhoneCall, QrCode, Download as DownloadIcon } from 'lucide-react';
import Barcode from 'react-barcode';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

// Mock Data
const MOCK_MEMBER = {
    _id: '1', first_name: 'John', last_name: 'Doe', role: 'Member',
    phone: '555-0123', dob: '1980-01-01',
    family_id: { _id: 'f1', family_name: 'The Doe Family', address: '123 Main St' },
    church_id: { name: 'Grace Community Church' }
};

const MOCK_FAMILY_MEMBERS = [
    { _id: '1', first_name: 'John', last_name: 'Doe', family_role: 'Head', role: 'Member', dob: '1980-01-01' },
    { _id: '2', first_name: 'Jane', last_name: 'Doe', family_role: 'Spouse', role: 'Member', dob: '1982-05-15' },
    { _id: '3', first_name: 'Jimmy', last_name: 'Doe', family_role: 'Child', role: 'Member', dob: '2010-08-20' },
];

const FamilyDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [member, setMember] = useState(null);
    const [familyMembers, setFamilyMembers] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMemberDetails = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');

            // 1. Fetch Member Details
            let memberData = MOCK_MEMBER;
            const memberResponse = await fetch(`http://localhost:5000/api/members/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (memberResponse.ok) {
                memberData = await memberResponse.json();
            }
            setMember(memberData);

            // 2. Fetch Family Details
            if (memberData.family_id) {
                const familyId = typeof memberData.family_id === 'string' ? memberData.family_id : memberData.family_id._id;
                console.log("Fetching details for family ID:", familyId); // DEBUG LOG

                const familyResponse = await fetch(`http://localhost:5000/api/members/families/${familyId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (familyResponse.ok) {
                    const familyData = await familyResponse.json();
                    setFamilyMembers(familyData.members);
                }

                // 3. Fetch Family Payments
                fetchFamilyPayments(familyId);
            } else {
                console.log("Member has no family_id linked");
            }
        } catch (error) {
            console.error("Error fetching details", error);
            // setMember(MOCK_MEMBER); // Don't show mock member on error
            // setFamilyMembers(MOCK_FAMILY_MEMBERS); // Don't show mock family
        } finally {
            setLoading(false);
        }
    };

    const fetchFamilyPayments = async (familyId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/payments?family_id=${familyId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                console.log("Fetched payments for family:", familyId, data); // DEBUG LOG
                setPayments(data);
            } else {
                console.error("Failed to fetch payments, status:", response.status);
            }
        } catch (e) {
            console.error("Error fetching family payments:", e);
        }
    };

    useEffect(() => {
        fetchMemberDetails();
    }, [id]);

    if (loading) return <div className="p-8 text-center">Loading details...</div>;
    if (!member) return <div className="p-8 text-center">Member not found</div>;

    return (
        <div className="space-y-6">
            <Button variant="ghost" onClick={() => navigate(-1)} className="pl-0 hover:bg-transparent hover:text-primary">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Directory
            </Button>

            {/* Modern Header Profile Section */}
            <div className="relative overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
                {/* Visual Background Decals */}
                <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-primary/20 blur-3xl"></div>
                <div className="absolute -left-20 -bottom-20 h-96 w-96 rounded-full bg-secondary/10 blur-3xl"></div>
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Heart className="w-80 h-80 text-white" />
                </div>

                <div className="relative z-10 px-8 py-10">
                    <div className="flex flex-col lg:flex-row items-center lg:items-end gap-8">
                        {/* Professional Profile Image */}
                        <div className="relative group">
                            <div className="h-40 w-40 sm:h-48 sm:w-48 rounded-2xl border-4 border-white/10 overflow-hidden shadow-2xl transition-all duration-500 group-hover:rotate-1 group-hover:scale-105">
                                {member.profile_image ? (
                                    <img src={member.profile_image} alt={`${member.first_name} ${member.last_name}`} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full bg-gradient-to-br from-primary to-slate-800 flex items-center justify-center text-6xl font-serif text-white uppercase">
                                        {member.first_name[0]}{member.last_name[0]}
                                    </div>
                                )}
                            </div>
                            <div className="absolute -bottom-3 -right-3 bg-secondary p-2 rounded-xl shadow-lg border-2 border-slate-900">
                                <BadgeCheck className="h-6 w-6 text-slate-900" />
                            </div>
                        </div>

                        {/* Member Identity & Primary Info */}
                        <div className="flex-1 text-center lg:text-left">
                            <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-4 mb-4">
                                <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white tracking-tight">
                                    {member.first_name} <span className="text-secondary">{member.last_name}</span>
                                </h1>
                                <span className="inline-flex items-center px-4 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-xs font-bold uppercase tracking-widest text-secondary shadow-lg mx-auto lg:mx-0">
                                    {member.role || 'Member'}
                                </span>
                            </div>

                            <div className="flex flex-wrap justify-center lg:justify-start gap-6 text-slate-300">
                                <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                                    <Home className="h-4 w-4 text-secondary" />
                                    <span className="text-sm font-medium">{member.church_id?.name || 'Main Campus'}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                                    <User className="h-4 w-4 text-secondary" />
                                    <span className="text-sm font-medium">{member.family_id?.family_name || 'Individual Record'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Financial Snapshot */}
                        <div className="lg:ml-auto">
                            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-xl">
                                <div className="flex items-center justify-between gap-8 mb-4">
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Annual Saantha</p>
                                        <h3 className="text-2xl font-bold text-white flex items-center">
                                            <DollarSign className="h-5 w-5 text-secondary mr-1" />
                                            {payments.reduce((sum, p) => p.year === new Date().getFullYear() ? sum + p.amount : sum, 0)}
                                            <span className="text-slate-500 text-sm ml-1 font-normal">/ ₹{member.saantha_amount || 0}</span>
                                        </h3>
                                    </div>
                                    <div className={`p-3 rounded-2xl ${(payments.reduce((sum, p) => p.year === new Date().getFullYear() ? sum + p.amount : sum, 0) >= (member.saantha_amount || 0) && (member.saantha_amount || 0) > 0) ? 'bg-green-500/20 text-green-400' : 'bg-secondary/20 text-secondary'}`}>
                                        <p className="text-[10px] font-bold uppercase tracking-tighter">Status</p>
                                        <p className="text-xs font-bold">{(payments.reduce((sum, p) => p.year === new Date().getFullYear() ? sum + p.amount : sum, 0) >= (member.saantha_amount || 0)) ? 'PAID' : 'PENDING'}</p>
                                    </div>
                                </div>
                                <button className="w-full py-2.5 rounded-xl bg-secondary text-slate-900 text-xs font-bold hover:bg-secondary-dark transition-all shadow-lg hover:shadow-secondary/20">
                                    Record Contribution
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Quick Contact & Date Strip */}
                    <div className="mt-10 pt-8 border-t border-white/5 flex flex-wrap justify-center lg:justify-start gap-8">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-full bg-secondary/10 border border-secondary/20">
                                <PhoneCall className="h-5 w-5 text-secondary" />
                            </div>
                            <div>
                                <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Phone Contact</p>
                                <p className="text-sm font-bold text-white">{member.phone || 'Not Available'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-full bg-secondary/10 border border-secondary/20">
                                <Calendar className="h-5 w-5 text-secondary" />
                            </div>
                            <div>
                                <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Date of Birth</p>
                                <p className="text-sm font-bold text-white">{member.dob ? new Date(member.dob).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not Provided'}</p>
                            </div>
                        </div>
                        {member.email && (
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-full bg-secondary/10 border border-secondary/20">
                                    <Mail className="h-5 w-5 text-secondary" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Email Address</p>
                                    <p className="text-sm font-bold text-white">{member.email}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Detailed Member Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Personal Identity Card */}
                <Card className="p-6 bg-white border-none shadow-xl hover:shadow-2xl transition-all duration-300">
                    <h3 className="text-sm font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                        <BadgeCheck className="h-4 w-4" /> Personal Identity
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                            <span className="text-xs font-medium text-slate-400">Gender</span>
                            <span className="text-sm font-bold text-slate-700">{member.gender || 'Not Specified'}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                            <span className="text-xs font-medium text-slate-400">Blood Group</span>
                            <span className="text-sm font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-lg">{member.blood_group || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                            <span className="text-xs font-medium text-slate-400">Family Role</span>
                            <span className="text-sm font-bold text-secondary">{member.family_role || 'Member'}</span>
                        </div>
                    </div>
                </Card>

                {/* Secure Documents Card */}
                <Card className="p-6 bg-white border-none shadow-xl hover:shadow-2xl transition-all duration-300">
                    <h3 className="text-sm font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                        <QrCode className="h-4 w-4" /> Identification
                    </h3>
                    <div className="space-y-4">
                        <div className="pb-2">
                            <p className="text-[10px] font-medium text-slate-400 uppercase mb-1">Aadhar Name</p>
                            <p className="text-sm font-bold text-slate-700 truncate">{member.adhaar_name || 'Not Provided'}</p>
                        </div>
                        <div className="pb-2">
                            <p className="text-[10px] font-medium text-slate-400 uppercase mb-1">Aadhar Number</p>
                            <p className="text-sm font-mono font-bold text-slate-600 tracking-wider">
                                {member.adhaar_number || 'XXXX XXXX XXXX'}
                            </p>
                        </div>
                    </div>
                </Card>

                {/* Pastoral Records Card */}
                <Card className="p-6 bg-white border-none shadow-xl hover:shadow-2xl transition-all duration-300">
                    <h3 className="text-sm font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                        <BadgeCheck className="h-4 w-4" /> Pastoral Records
                    </h3>
                    <div className="space-y-4">
                        <div className="pb-2">
                            <p className="text-[10px] font-medium text-slate-400 uppercase mb-1">Baptism Date</p>
                            <p className="text-sm font-bold text-slate-700">
                                {member.baptism_date ? new Date(member.baptism_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Pending Record'}
                            </p>
                        </div>
                        <div className="pb-2">
                            <p className="text-[10px] font-medium text-slate-400 uppercase mb-1">Wedding Anniversary</p>
                            <p className="text-sm font-bold text-slate-700">
                                {member.wedding_date ? new Date(member.wedding_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                            </p>
                        </div>
                    </div>
                </Card>

                {/* Extended Contact Card */}
                <Card className="p-6 bg-white border-none shadow-xl hover:shadow-2xl transition-all duration-300">
                    <h3 className="text-sm font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Phone className="h-4 w-4" /> Comms Hub
                    </h3>
                    <div className="space-y-4">
                        <div className="pb-2">
                            <p className="text-[10px] font-medium text-slate-400 uppercase mb-1">WhatsApp Primary</p>
                            <p className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                {member.whatsapp_number || member.phone || 'No WhatsApp'}
                            </p>
                        </div>
                        <div className="pb-2">
                            <p className="text-[10px] font-medium text-slate-400 uppercase mb-1">Status</p>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary">
                                {member.role || 'Regular Member'}
                            </span>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Family Identification Card (Barcode) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <Card className="p-6 bg-white border-none shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden relative group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>

                        <div className="flex items-center justify-between mb-6 relative z-10">
                            <h3 className="text-lg font-serif font-bold text-slate-800 flex items-center gap-2">
                                <QrCode className="h-5 w-5 text-primary" />
                                Family Digital ID
                            </h3>
                            <button className="text-slate-400 hover:text-primary transition-colors">
                                <DownloadIcon className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center border border-slate-100 shadow-inner">
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-4 w-full flex justify-center overflow-hidden">
                                {member.family_id?.family_code ? (
                                    <Barcode
                                        value={member.family_id.family_code}
                                        width={1.5}
                                        height={50}
                                        fontSize={12}
                                        background="transparent"
                                    />
                                ) : (
                                    <div className="h-[50px] flex items-center justify-center text-xs text-orange-400 font-bold tracking-widest uppercase">
                                        No Code Assigned
                                    </div>
                                )}
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Family Token</p>
                                <p className="text-xs font-mono font-bold text-slate-600 truncate max-w-[200px]">
                                    {member.family_id?.family_code || "MISSING-CODE"}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-50 space-y-3">
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400 font-medium tracking-wide">Family Name:</span>
                                <span className="text-slate-800 font-bold">{member.family_id?.family_name || 'Individual'}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400 font-medium tracking-wide">Church Parish:</span>
                                <span className="text-slate-800 font-bold">{member.church_id?.name || 'Main Campus'}</span>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Additional Info / Notes Box */}
                <div className="lg:col-span-2">
                    <Card className="h-full p-6 bg-white border-none shadow-xl flex flex-col">
                        <h3 className="text-lg font-serif font-bold text-slate-800 mb-4 border-b border-slate-50 pb-4">
                            Parish Notes & Observations
                        </h3>
                        <div className="flex-1 bg-slate-50 rounded-2xl p-6 border border-slate-100 border-dashed flex items-center justify-center text-center">
                            <div>
                                <MapPin className="h-8 w-8 text-slate-200 mx-auto mb-3" />
                                <p className="text-sm text-slate-400 italic font-medium">No specialized pastoral notes have been recorded for this member yet.</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Family Tree / Members Section */}
            <div>
                <h2 className="text-2xl font-serif font-bold text-primary mb-4 border-l-4 border-secondary pl-4">
                    Family Members
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {familyMembers.map((famMember) => (
                        <Card
                            key={famMember._id}
                            className={`transition-all duration-300 hover:-translate-y-1 cursor-pointer ${famMember._id === member._id ? 'ring-2 ring-primary bg-primary/5 shadow-inner' : 'hover:shadow-xl hover:ring-1 hover:ring-secondary/50'}`}
                            onClick={() => navigate(`/dashboard/member/${famMember._id}`)}
                        >
                            <div className="p-6 flex items-center space-x-4">
                                <div className="h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold overflow-hidden border-2 border-white shadow-sm">
                                    {famMember.profile_image ? (
                                        <img src={famMember.profile_image} alt={famMember.first_name} className="h-full w-full object-cover" />
                                    ) : (
                                        <span className="text-xl">{famMember.first_name[0]}</span>
                                    )}
                                </div>
                                <div>
                                    <h3 className={`text-lg font-bold ${famMember._id === member._id ? 'text-primary' : 'text-gray-900'}`}>
                                        {famMember.first_name} {famMember.last_name}
                                    </h3>
                                    <p className="text-xs font-semibold text-accent uppercase tracking-wider">{famMember.family_role || 'Member'}</p>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Payment History Section */}
                <div className="mt-8 border-t border-gray-100 pt-6">
                    <h3 className="text-xl font-serif font-bold text-gray-800 mb-4">Payment History</h3>
                    <div className="overflow-x-auto bg-gray-50 rounded-lg border border-gray-200">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {payments.length > 0 ? payments.map((payment) => (
                                    <tr key={payment._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(payment.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {payment.year}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                                            ₹{payment.amount}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {payment.payment_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                                            {payment.notes || '-'}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No payment history found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div >
    );
};

export default FamilyDetailsPage;
