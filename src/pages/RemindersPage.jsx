import React, { useState, useEffect } from 'react';
import { Cake, Heart, Calendar, Search, Filter, Church } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const RemindersPage = () => {
    const [reminders, setReminders] = useState([]);
    const [churches, setChurches] = useState([]);
    const [selectedChurch, setSelectedChurch] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'Birthday', 'Anniversary'
    const [loading, setLoading] = useState(true);

    const fetchReminders = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const url = selectedChurch === 'all'
                ? 'http://localhost:5000/api/admin/reminders'
                : `http://localhost:5000/api/admin/reminders?church_id=${selectedChurch}`;

            const response = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setReminders(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchChurches = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/churches', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setChurches(await response.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchChurches();
        fetchReminders();
    }, [selectedChurch]);

    const filteredReminders = reminders.filter(r => typeFilter === 'all' || r.type === typeFilter);

    return (
        <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-serif font-bold text-primary">Special Day Reminders</h1>
                    <p className="mt-1 text-sm text-accent">Upcoming Birthdays and Anniversaries</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                        {['all', 'Birthday', 'Anniversary'].map(t => (
                            <button
                                key={t}
                                onClick={() => setTypeFilter(t)}
                                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${typeFilter === t ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {t === 'all' ? 'All' : t === 'Birthday' ? 'Birthdays' : 'Anniversaries'}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
                        <Church className="h-4 w-4 text-gray-400 mr-2" />
                        <select
                            className="bg-transparent border-none focus:ring-0 text-sm font-medium text-gray-700 outline-none"
                            value={selectedChurch}
                            onChange={(e) => setSelectedChurch(e.target.value)}
                        >
                            <option value="all">All Churches</option>
                            {churches.map(c => (
                                <option key={c._id} value={c._id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            ) : filteredReminders.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredReminders.map((reminder) => (
                        <Card key={`${reminder.type}-${reminder.id}`} className="p-6 relative overflow-hidden group hover:shadow-2xl transition-all duration-300 border-none bg-white">
                            <div className={`absolute top-0 left-0 w-1.5 h-full ${reminder.type === 'Birthday' ? 'bg-pink-500' : 'bg-indigo-500'}`}></div>

                            <div className="flex items-start justify-between">
                                <div className={`p-3 rounded-2xl ${reminder.type === 'Birthday' ? 'bg-pink-50 text-pink-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                    {reminder.type === 'Birthday' ? <Cake className="h-6 w-6" /> : <Heart className="h-6 w-6" />}
                                </div>
                                <div className="text-right">
                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest ${reminder.daysAway <= 7 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-gray-100 text-gray-500'}`}>
                                        {reminder.daysAway === 0 ? 'Today!' : reminder.daysAway < 0 ? 'Passed' : `In ${reminder.daysAway} Days`}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4">
                                <h3 className="text-xl font-bold text-gray-900 font-serif">{reminder.title}</h3>
                                <p className="text-xs font-bold text-accent uppercase tracking-wide mt-0.5">{reminder.familyName}</p>
                                <div className="flex items-center text-sm text-gray-500 mt-2">
                                    <Calendar className="h-3 w-3 mr-1" />
                                    {new Date(reminder.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                                </div>
                                <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
                                    <div className="flex items-center text-xs font-semibold text-gray-400">
                                        <Church className="h-3 w-3 mr-1" />
                                        {reminder.churchName}
                                    </div>
                                    {/* <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/5">
                                        Send Greeting
                                    </Button> */}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="p-20 text-center bg-white border-dashed border-2 border-gray-200">
                    <div className="flex flex-col items-center">
                        <Calendar className="h-16 w-16 text-gray-200 mb-4" />
                        <h3 className="text-xl font-bold text-gray-900">No upcoming reminders</h3>
                        <p className="text-gray-500 text-sm mt-1">No {typeFilter === 'all' ? 'birthdays or anniversaries' : typeFilter.toLowerCase() + 's'} found for the next 30 days.</p>
                    </div>
                </Card>
            )}
        </div>
    );
};

export default RemindersPage;
