import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Users, User, Phone, MapPin, Hash, QrCode } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const BarcodeAreaDetailsPage = () => {
    const { prefix } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchAreaDetails();
    }, [prefix]);

    const fetchAreaDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/members/barcode/area/${prefix}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const result = await response.json();
                setData(result);
            }
        } catch (error) {
            console.error('Error fetching area details:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!data || data.results.length === 0) {
        return (
            <div className="text-center py-20">
                <Card className="max-w-md mx-auto p-8">
                    <QrCode className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                    <h2 className="text-xl font-bold text-gray-700 mb-2">No Data Found</h2>
                    <p className="text-gray-500 mb-6">There are no families registered under the prefix "{prefix}" yet.</p>
                    <Button onClick={() => navigate('/dashboard/barcode-list')}>Go Back</Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-gray-200 pb-6">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate('/dashboard/barcode-list')}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ChevronLeft className="h-6 w-6 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-3">
                            Area Details: <span className="text-secondary">{prefix.toUpperCase()}</span>
                        </h1>
                        <p className="text-sm text-accent">Found {data.results.length} families in this area.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {data.results.map(({ family, members }) => (
                    <Card key={family._id} className="overflow-hidden border-none shadow-lg hover:shadow-xl transition-all border-l-4 border-l-secondary">
                        <div className="p-6 bg-white">
                            <div className="flex flex-col md:flex-row justify-between gap-4 mb-6 border-b border-gray-50 pb-4">
                                <div className="flex items-start gap-4">
                                    <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
                                        {family.family_image ? (
                                            <img src={family.family_image} alt="Family" className="h-full w-full object-cover rounded-2xl" />
                                        ) : (
                                            <Users className="h-8 w-8" />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800 uppercase tracking-tight">
                                            {family.family_name}
                                        </h3>
                                        <div className="flex flex-wrap gap-3 mt-1">
                                            <span className="flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded border border-gray-100 italic">
                                                <Hash className="h-3 w-3 mr-1" /> {family.family_code}
                                            </span>
                                            <span className="flex items-center text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/5 px-2 py-0.5 rounded border border-primary/10">
                                                <Users className="h-3 w-3 mr-1" /> {members.length} Members
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end">
                                    <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => navigate(`/dashboard/family/${family._id}`)}
                                        className="text-xs py-1 h-8"
                                    >
                                        View Profile
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {members.map((member) => (
                                    <div 
                                        key={member._id}
                                        onClick={() => navigate(`/dashboard/member/${member._id}`)}
                                        className="p-3 rounded-xl bg-gray-50/50 border border-gray-100 hover:border-primary/20 hover:bg-white hover:shadow-md cursor-pointer transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-white border border-gray-100 flex items-center justify-center text-gray-400 group-hover:text-primary transition-colors overflow-hidden">
                                                {member.profile_image ? (
                                                    <img src={member.profile_image} alt={member.first_name} className="h-full w-full object-cover" />
                                                ) : (
                                                    <User className="h-5 w-5" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-gray-800 truncate group-hover:text-primary transition-colors">
                                                    {member.first_name} {member.last_name}
                                                </p>
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider italic">
                                                    {member.family_role || 'Member'}
                                                </p>
                                            </div>
                                        </div>
                                        {member.phone && (
                                            <div className="mt-2 pt-2 border-t border-gray-100 flex items-center text-[10px] text-gray-500 font-medium tracking-tight">
                                                <Phone className="h-3 w-3 mr-1.5 text-gray-400" />
                                                {member.phone}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default BarcodeAreaDetailsPage;
