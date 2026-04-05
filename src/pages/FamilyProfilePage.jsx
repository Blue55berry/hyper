import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Heart, Baby, Phone, Mail, Calendar, MapPin, DollarSign } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Barcode from 'react-barcode';

const FamilyProfilePage = () => {
    const { id: familyId } = useParams();
    const navigate = useNavigate();
    const [familyData, setFamilyData] = useState(null);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFamily = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:5000/api/members/families/${familyId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    console.log("Family Profile Data Fetched:", data); // DEBUG LOG
                    setFamilyData(data);
                } else {
                    console.error("Failed to fetch family profile. Status:", response.status);
                }

                // Fetch Payments
                const paymentResponse = await fetch(`http://localhost:5000/api/payments?family_id=${familyId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (paymentResponse.ok) {
                    setPayments(await paymentResponse.json());
                }

            } catch (error) {
                console.error("Failed to fetch family", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFamily();
    }, [familyId]);

    if (loading) return <div className="p-8 text-center text-accent">Loading family profile...</div>;
    if (!familyData) return <div className="p-8 text-center text-accent">Family not found.</div>;

    const { family, members } = familyData;

    // Categorize members
    const head = members.find(m => m.family_role === 'Head');
    const spouse = members.find(m => m.family_role === 'Spouse');
    const children = members.filter(m => m.family_role === 'Child' || (!['Head', 'Spouse'].includes(m.family_role)));

    const MemberCard = ({ member, roleIcon, roleColor, title }) => (
        <Card className={`relative overflow-hidden group hover:shadow-xl transition-shadow duration-300 ${!member ? 'opacity-50 border-dashed border-2' : ''}`}>
            <div className={`absolute top-0 left-0 w-2 h-full ${roleColor}`}></div>
            <div className="p-6 ml-2">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                        <div className={`p-3 rounded-full ${roleColor.replace('bg-', 'bg-opacity-20 bg-')} ${roleColor.replace('bg-', 'text-')}`}>
                            {roleIcon}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 font-serif">{title}</h3>
                            {member ? (
                                <p className="text-lg font-medium text-primary">{member.first_name} {member.last_name}</p>
                            ) : (
                                <p className="text-sm text-gray-400 italic">No record found</p>
                            )}
                        </div>
                    </div>
                </div>

                {member && (
                    <div className="space-y-2 text-sm text-gray-600 mt-4">
                        <div className="flex items-center">
                            <Phone className="h-4 w-4 mr-2 text-accent" />
                            <span>{member.phone || 'N/A'}</span>
                        </div>
                        <div className="flex items-center">
                            <Mail className="h-4 w-4 mr-2 text-accent" />
                            <span>{member.email || 'N/A'}</span>
                        </div>
                        <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2 text-accent" />
                            <span>{member.dob ? new Date(member.dob).toLocaleDateString() : 'N/A'}</span>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" onClick={() => navigate(-1)}>
                        <ArrowLeft className="h-5 w-5 mr-1" /> Back
                    </Button>
                    <div>
                        <h1 className="text-4xl font-serif font-bold text-primary">{family.family_name}</h1>
                        <div className="flex items-center gap-4 mt-1">
                            <div className="flex items-center text-sm text-accent">
                                <MapPin className="h-4 w-4 mr-1" />
                                {family.address || 'No Address Listed'}
                            </div>
                            {/* Saantha Status Badge */}
                            <div className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center ${(payments.reduce((sum, p) => p.year === new Date().getFullYear() ? sum + p.amount : sum, 0) > 0)
                                ? 'bg-green-500/20 border-green-500/50 text-green-300'
                                : 'bg-yellow-500/20 border-yellow-500/50 text-yellow-300'
                                }`}>
                                <DollarSign className="w-3 h-3 mr-1" />
                                Saantha Paid: ₹{payments.reduce((sum, p) => p.year === new Date().getFullYear() ? sum + p.amount : sum, 0)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-4 md:mt-0 flex flex-col items-center p-3 bg-white border border-gray-100 rounded-2xl shadow-sm min-w-[150px]">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 text-center w-full">Family ID Barcode</p>
                    <div className="scale-75 -my-4 origin-center flex justify-center w-full">
                        {family.family_code ? (
                            <Barcode
                                value={family.family_code}
                                width={1.5}
                                height={50}
                                fontSize={12}
                                background="#ffffff"
                            />
                        ) : (
                            <div className="h-[50px] flex items-center justify-center text-[10px] text-orange-500 font-bold uppercase tracking-tighter">
                                Code Not Set
                            </div>
                        )}
                    </div>
                </div>

                {/* Family Group Photo Display */}
                {family.family_image && (
                    <div className="mt-8">
                        <h2 className="text-xl font-serif font-bold text-brand-800 border-b pb-2 mb-4">Family Group Photo</h2>
                        <div className="w-full max-h-[400px] rounded-3xl overflow-hidden border-4 border-white shadow-2xl bg-gray-50 flex items-center justify-center">
                            <img src={family.family_image} className="w-full h-full object-cover" alt="Family Group" />
                        </div>
                    </div>
                )}
            </div>

            {/* Hierarchy Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Parents Section */}
                <div className="space-y-6">
                    <h2 className="text-xl font-serif font-bold text-brand-800 border-b pb-2">Heads of Household</h2>
                    <MemberCard
                        member={head}
                        title="Head of Family"
                        roleIcon={<User className="h-6 w-6" />}
                        roleColor="bg-brand-700"
                    />
                    <MemberCard
                        member={spouse}
                        title="Spouse"
                        roleIcon={<Heart className="h-6 w-6" />}
                        roleColor="bg-secondary"
                    />
                </div>

                {/* Children Section */}
                <div className="space-y-6">
                    <h2 className="text-xl font-serif font-bold text-brand-800 border-b pb-2">Children & Dependents</h2>
                    {children.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4">
                            {children.map(child => (
                                <MemberCard
                                    key={child._id}
                                    member={child}
                                    title={child.family_role || 'Child'}
                                    roleIcon={<Baby className="h-6 w-6" />}
                                    roleColor="bg-green-600"
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 bg-gray-50 rounded-lg border border-dashed border-gray-300 text-center text-gray-500">
                            No children listed.
                        </div>
                    )}
                </div>
            </div>

            {/* Payment History Section */}
            <div className="mt-8 border-t border-gray-200 pt-6">
                <h2 className="text-xl font-serif font-bold text-brand-800 mb-4">Payment History</h2>
                <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 shadow-sm">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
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
        </div >
    );

};

export default FamilyProfilePage;
