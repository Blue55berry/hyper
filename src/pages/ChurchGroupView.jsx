import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, User, Baby, Smile } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const ChurchGroupView = () => {
    const { id: churchId, type: groupType } = useParams(); // type: 'child' or 'teen'
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const title = groupType === 'child' ? 'Children' : 'Teenagers';
    const subtitle = groupType === 'child' ? 'Under 13 years old' : '13 - 19 years old';
    const Icon = groupType === 'child' ? Baby : Smile;
    const bgClass = groupType === 'child' ? 'bg-indigo-100 text-indigo-600' : 'bg-orange-100 text-orange-600';

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const token = localStorage.getItem('token');
                // Use the age_group filter added to backend
                const response = await fetch(`http://localhost:5000/api/members?church_id=${churchId}&age_group=${groupType}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setMembers(data);
                }
            } catch (error) {
                console.error("Failed to fetch group members", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMembers();
    }, [churchId, groupType]);

    if (loading) return <div className="p-8 text-center text-accent">Loading {title}...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4 mb-6">
                <Button variant="ghost" onClick={() => navigate('/dashboard/churches')}>
                    <ArrowLeft className="h-5 w-5 mr-2" /> Back to Churches
                </Button>
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">{title}</h1>
                    <p className="text-sm text-accent">{subtitle}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {members.length > 0 ? (
                    members.map((member) => (
                        <Card
                            key={member._id}
                            className="p-6 cursor-pointer hover:shadow-lg transition-shadow"
                            onClick={() => navigate(`/dashboard/member/${member._id}`)} // Or family profile?
                        >
                            <div className="flex items-center space-x-4">
                                <div className={`h-12 w-12 rounded-full flex items-center justify-center ${bgClass}`}>
                                    <Icon className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{member.first_name} {member.last_name}</h3>
                                    <div className="text-sm text-gray-500">
                                        {member.dob ? `${new Date().getFullYear() - new Date(member.dob).getFullYear()} years old` : 'Age N/A'}
                                    </div>
                                    <div className="text-xs text-brand-600 mt-1">
                                        {member.family_id?.family_name || 'No Family Linked'}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-3 text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-500">No {title.toLowerCase()} found in this church.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChurchGroupView;
