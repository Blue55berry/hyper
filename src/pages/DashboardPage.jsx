import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Church, Heart, Activity, UserPlus, Baby, Calendar as CalendarIcon } from 'lucide-react';
import Card from '../components/ui/Card';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import ModernCalendar from '../components/dashboard/ModernCalendar';
import EventModal from '../components/dashboard/EventModal';

const DashboardPage = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ churches: 0, members: 0, families: 0, children: 0, volunteers: 0, teenagers: 0, singles: 0, newcomers: 0 });
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/admin/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error("Failed to fetch stats");
        }
    };

    const fetchEvents = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/events', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setEvents(data);
            }
        } catch (error) {
            console.error("Failed to fetch events");
        }
    };

    useEffect(() => {
        const initDashboard = async () => {
            setLoading(true);
            await Promise.all([fetchStats(), fetchEvents()]);
            setLoading(false);
        };
        initDashboard();
    }, []);

    const handleAddEvent = (date) => {
        setSelectedDate(date);
        setSelectedEvent(null);
        setIsEventModalOpen(true);
    };

    const handleEditEvent = (event) => {
        setSelectedEvent(event);
        setIsEventModalOpen(true);
    };

    const handleSaveEvent = async (eventData) => {
        try {
            const token = localStorage.getItem('token');
            const url = selectedEvent
                ? `http://localhost:5000/api/events/${selectedEvent._id}`
                : 'http://localhost:5000/api/events';
            const method = selectedEvent ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(eventData)
            });

            if (response.ok) {
                await fetchEvents();
                setIsEventModalOpen(false);
            }
        } catch (error) {
            console.error("Failed to save event");
        }
    };

    const handleDeleteEvent = async (eventId) => {
        if (!window.confirm("Are you sure you want to delete this event?")) return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/events/${eventId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.ok) {
                await fetchEvents();
                setIsEventModalOpen(false);
            }
        } catch (error) {
            console.error("Failed to delete event");
        }
    };

    // Data for graphs
    const populationData = [
        { name: 'Children', count: stats.children || 0, fill: 'url(#colorChildren)' },
        { name: 'Teenagers', count: stats.teenagers || 0, fill: 'url(#colorTeenagers)' },
        { name: 'Singles', count: stats.singles || 0, fill: 'url(#colorSingles)' },
        { name: 'Volunteers', count: stats.volunteers || 0, fill: 'url(#colorVolunteers)' },
        { name: 'Adults', count: Math.max(0, (stats.members || 0) - (stats.children || 0) - (stats.teenagers || 0) - (stats.singles || 0)), fill: 'url(#colorAdults)' },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10 animate-fadeIn">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-serif font-bold text-gray-900 tracking-tight">Church Dashboard</h1>
                    {/* <p className="mt-1 text-base text-gray-500 font-medium italic">Empowering your ministry with real-time insights.</p> */}
                </div>
                {/* <div className="hidden sm:flex items-center space-x-2">
                    <span className="flex h-3 w-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 tracking-wider">
                        LIVE
                    </span>
                </div> */}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[
                    { title: 'Members', value: stats.members, icon: Users, color: 'blue', label: 'TOTAL MEMBERS', path: '/dashboard/members' },
                    { title: 'Families', value: stats.families, icon: Heart, color: 'pink', label: 'FAMILIES LINKED', path: '/dashboard/members' },
                    { title: 'Volunteers', value: stats.volunteers, icon: Activity, color: 'emerald', label: 'ACTIVE VOLUNTEERS', path: '/dashboard/members' },
                ].map((stat, i) => (
                    <Card
                        key={i}
                        onClick={() => navigate(stat.path)}
                        className="group p-6 border-none shadow-xl bg-white flex items-center hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden relative cursor-pointer"
                    >
                        <div className={`absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-${stat.color}-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>
                        <div className={`p-4 rounded-2xl bg-${stat.color}-50 text-${stat.color}-600 mr-5 group-hover:bg-${stat.color}-600 group-hover:text-white transition-colors duration-300`}>
                            <stat.icon className="h-8 w-8" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                            <p className="text-3xl font-black text-gray-900 leading-none tracking-tight">{stat.value}</p>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-stretch">
                {/* Population Chart */}
                <Card className="p-8 border-none shadow-2xl bg-white xl:col-span-1 rounded-[2.5rem] flex flex-col group relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-primary to-secondary"></div>
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">Population Distribution</h3>
                            <p className="text-xs text-gray-400 font-medium">Community breakdown</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                            <Users className="h-6 w-6" />
                        </div>
                    </div>

                    <div className="h-[350px] w-full mt-auto relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={populationData}
                                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient id="colorAdults" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.4} />
                                    </linearGradient>
                                    <linearGradient id="colorVolunteers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.4} />
                                    </linearGradient>
                                    <linearGradient id="colorChildren" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.4} />
                                    </linearGradient>
                                    <linearGradient id="colorTeenagers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.4} />
                                    </linearGradient>
                                    <linearGradient id="colorSingles" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.4} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 13, fontWeight: 700 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                                />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc', radius: 12 }}
                                    contentStyle={{
                                        borderRadius: '24px',
                                        border: 'none',
                                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)',
                                        padding: '16px 20px'
                                    }}
                                    itemStyle={{ fontWeight: 800, color: '#0f172a' }}
                                />
                                <Bar
                                    dataKey="count"
                                    radius={[15, 15, 15, 15]}
                                    barSize={50}
                                    animationDuration={1500}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-5 gap-2 mt-8 pt-6 border-t border-gray-50">
                        {populationData.map((d, i) => (
                            <div key={i} className="text-center">
                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{d.name}</p>
                                <p className="text-sm font-black text-gray-800 tracking-tight">{d.count}</p>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Modern Calendar */}
                <div className="xl:col-span-2">
                    <ModernCalendar
                        events={events}
                        onAddEvent={handleAddEvent}
                        onUpdateEvent={handleEditEvent}
                        onDeleteEvent={handleDeleteEvent}
                    />
                </div>
            </div>

            <EventModal
                isOpen={isEventModalOpen}
                onClose={() => setIsEventModalOpen(false)}
                event={selectedEvent}
                date={selectedDate}
                onSave={handleSaveEvent}
                onDelete={handleDeleteEvent}
            />
        </div>
    );
};

export default DashboardPage;
