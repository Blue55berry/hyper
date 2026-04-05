import React, { useState, useEffect } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { User, Lock, Save, ShieldCheck } from 'lucide-react';

const ProfilePage = () => {
    const [userData, setUserData] = useState({ username: '', password: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        setUserData(prev => ({ ...prev, username: user.username || '' }));
    }, []);

    const handleChange = (e) => {
        setUserData({ ...userData, [e.target.name]: e.target.value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        
        if (userData.password && userData.password !== userData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match' });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/admin/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    username: userData.username,
                    password: userData.password || undefined
                })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('user', JSON.stringify({ _id: data._id, username: data.username, role: data.role }));
                localStorage.setItem('token', data.token);
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
                setUserData(prev => ({ ...prev, password: '', confirmPassword: '' }));
            } else {
                setMessage({ type: 'error', text: 'Failed to update profile' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An error occurred' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="flex items-center space-x-4 border-b border-gray-100 pb-6">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <ShieldCheck className="h-10 w-10" />
                </div>
                <div>
                    <h1 className="text-3xl font-serif font-bold text-gray-900">Admin Profile</h1>
                    <p className="text-gray-500">Manage your administrative credentials and security</p>
                </div>
            </div>

            <Card className="p-8 border-none shadow-2xl bg-white rounded-[2rem] overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary to-secondary"></div>
                
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2 text-primary font-bold text-xs uppercase tracking-widest mb-2">
                            <User className="h-4 w-4" />
                            <span>Basic Information</span>
                        </div>
                        <Input
                            label="Username"
                            name="username"
                            value={userData.username}
                            onChange={handleChange}
                            placeholder="Enter username"
                        />
                    </div>

                    <div className="pt-6 border-t border-gray-50 space-y-4">
                        <div className="flex items-center space-x-2 text-primary font-bold text-xs uppercase tracking-widest mb-2">
                            <Lock className="h-4 w-4" />
                            <span>Security Settings</span>
                        </div>
                        <p className="text-xs text-gray-400 italic">Leave password blank if you don't want to change it</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label="New Password"
                                name="password"
                                type="password"
                                value={userData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                            />
                            <Input
                                label="Confirm New Password"
                                name="confirmPassword"
                                type="password"
                                value={userData.confirmPassword}
                                onChange={handleChange}
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {message.text && (
                        <div className={`p-4 rounded-xl text-sm font-bold animate-fadeIn ${
                            message.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                        }`}>
                            {message.text}
                        </div>
                    )}

                    <div className="flex justify-end pt-6">
                        <Button
                            type="submit"
                            variant="primary"
                            className="px-8 flex items-center space-x-2"
                            disabled={loading}
                        >
                            <Save className="h-4 w-4" />
                            <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default ProfilePage;
