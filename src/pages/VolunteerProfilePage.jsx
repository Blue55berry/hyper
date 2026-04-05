import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, ArrowLeft, Shield, Users, Calendar, Phone, Mail } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const VolunteerProfilePage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [volunteer, setVolunteer] = useState(null);
    const [familyMembers, setFamilyMembers] = useState([]);

    useEffect(() => {
        const fetchVolunteerDetails = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`http://localhost:5000/api/volunteers/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    setVolunteer(data.volunteer);
                    setFamilyMembers(data.familyMembers);
                } else {
                    alert('Volunteer not found');
                    navigate('/volunteers');
                }
            } catch (error) {
                console.error(error);
                navigate('/volunteers');
            } finally {
                setLoading(false);
            }
        };

        fetchVolunteerDetails();
    }, [id, navigate]);

    if (loading) {
        return <div className="p-8 text-center">Loading profile...</div>;
    }

    if (!volunteer) return null;

    const memberProfile = volunteer.member_id;

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" onClick={() => navigate('/dashboard/volunteers')}>
                    <ArrowLeft className="h-5 w-5 mr-2" /> Back
                </Button>
                <h1 className="text-3xl font-serif font-bold text-primary">Volunteer Profile</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Profile Card */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="p-6 text-center">
                        <div className="h-24 w-24 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Shield className="h-12 w-12 text-brand-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">{volunteer.username}</h2>
                        <p className="text-gray-500">{volunteer.department} Department</p>

                        <div className="mt-6 flex flex-col space-y-3 items-center">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                Active Volunteer
                            </span>
                            <span className="text-sm text-gray-500">
                                Joined {new Date(volunteer.created_at).toLocaleDateString()}
                            </span>
                        </div>
                    </Card>

                    {/* Linked Member Details */}
                    {memberProfile ? (
                        <Card className="p-6">
                            <h3 className="font-bold text-lg mb-4 flex items-center">
                                <User className="h-5 w-5 mr-2 text-primary" />
                                Personal Info
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center text-gray-600">
                                    <span className="font-medium w-24">Full Name:</span>
                                    <span>{memberProfile.first_name} {memberProfile.last_name}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Phone className="h-4 w-4 mr-2" />
                                    <span>{memberProfile.phone || 'N/A'}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Mail className="h-4 w-4 mr-2" />
                                    <span>{memberProfile.email || 'N/A'}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    <span>{memberProfile.dob ? new Date(memberProfile.dob).toLocaleDateString() : 'N/A'}</span>
                                </div>
                            </div>
                        </Card>
                    ) : (
                        <Card className="p-6 bg-yellow-50 border-yellow-200">
                            <div className="text-center">
                                <p className="text-yellow-800 mb-2 font-medium">No Member Profile Linked</p>
                                <p className="text-sm text-yellow-600 mb-4">Link this account to a member profile to see family details.</p>
                                {/* Future: Add Link Button */}
                            </div>
                        </Card>
                    )}
                </div>

                {/* Right Column: Branch & Family */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Branch Info */}
                    <Card className="p-6">
                        <h3 className="font-bold text-lg mb-4">Church Association</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-gray-500 uppercase">Assigned Branch</label>
                                <p className="font-medium text-gray-900">{volunteer.branch_id?.name || 'Headquarters / Global'}</p>
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 uppercase">Role</label>
                                <p className="font-medium text-gray-900">{volunteer.role}</p>
                            </div>
                        </div>
                    </Card>

                    {/* Family Members Section */}
                    {memberProfile && (
                        <Card className="p-6">
                            <h3 className="font-bold text-lg mb-4 flex items-center">
                                <Users className="h-5 w-5 mr-2 text-primary" />
                                Family Members
                            </h3>

                            {familyMembers.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {familyMembers.map(member => (
                                        <div key={member._id} className="flex items-center p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                                            <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold mr-3">
                                                {member.first_name[0]}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{member.first_name} {member.last_name}</p>
                                                <p className="text-xs text-gray-500">{member.family_role}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 italic">No family members found.</p>
                            )}
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VolunteerProfilePage;
