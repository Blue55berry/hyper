import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, User, LogOut, Settings, Church, Menu, X, ChevronLeft, ChevronRight, CreditCard, Calendar, Bell, QrCode, List } from 'lucide-react';
import Button from '../components/ui/Button';

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile toggle
    const [isCollapsed, setIsCollapsed] = useState(false); // Desktop collapse
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, exact: true },
        { name: 'Barcode Search', to: '/dashboard/barcode-search', icon: QrCode },
        { name: 'Barcode List', to: '/dashboard/barcode-list', icon: List },
        { name: 'Calendar', to: '/dashboard/events', icon: Calendar },
        { name: 'Reminders', to: '/dashboard/reminders', icon: Bell },
        { name: 'Churches', to: '/dashboard/churches', icon: Church },
        { name: 'Members', to: '/dashboard/members', icon: Users },
        { name: 'Volunteers', to: '/dashboard/volunteers', icon: User },
        { name: 'Payments', to: '/dashboard/payments', icon: CreditCard },
    ];

    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-gray-900 bg-opacity-75 z-40 md:hidden transition-opacity duration-300 ease-in-out"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar */}
            <div
                className={`
                    fixed inset-y-0 left-0 flex flex-col bg-primary text-white transition-all duration-300 ease-in-out z-50 shadow-2xl
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
                    md:translate-x-0 md:static md:inset-auto md:relative
                    ${isCollapsed ? 'w-20' : 'w-64'}
                `}
            >
                {/* Header / Logo */}
                <div className="flex items-center justify-between h-20 px-4 bg-brand-800 border-b border-brand-700 relative">
                    {!isCollapsed && (
                        <span className="text-xl font-serif font-bold tracking-wider text-white animate-pulse-slow truncate">
                            JMB KING'S PALACE
                        </span>
                    )}
                    {isCollapsed && (
                        <div className="w-full flex justify-center">
                            <span className="text-xl font-bold text-secondary">JMB</span>
                        </div>
                    )}

                    {/* Mobile Close */}
                    <button className="md:hidden text-gray-300 hover:text-white" onClick={() => setSidebarOpen(false)}>
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Floating Collapse Button (Desktop Only) */}
                <button
                    onClick={toggleSidebar}
                    className="hidden md:flex absolute -right-3 top-24 bg-brand-800 text-secondary p-1.5 rounded-full border-2 border-gray-100 shadow-xl cursor-pointer hover:scale-110 hover:bg-brand-700 transition-all duration-300 z-50 items-center justify-center group"
                    title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                    {isCollapsed ?
                        <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" /> :
                        <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
                    }
                </button>

                {/* Nav Items */}
                <div className="flex flex-col flex-1 px-3 py-6 overflow-y-auto space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.to}
                            end={item.exact}
                            className={({ isActive }) => `
                                flex items-center px-4 py-3 rounded-2xl transition-all duration-300 group relative overflow-hidden
                                ${isActive
                                    ? 'text-white bg-white/20 shadow-lg border-r-4 border-secondary'
                                    : 'text-white hover:bg-white/10'}
                                ${isCollapsed ? 'justify-center' : ''}
                            `}
                            onClick={() => setSidebarOpen(false)}
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon
                                        className={`
                                            h-6 w-6 transition-all duration-300 flex-shrink-0
                                            ${isActive ? 'text-secondary scale-110' : 'text-white group-hover:text-secondary group-hover:scale-110'}
                                            ${!isCollapsed ? 'mr-3' : ''}
                                        `}
                                    />
                                    {!isCollapsed && (
                                        <span className="relative z-10 font-medium text-sm transition-opacity duration-300 delay-100">
                                            {item.name}
                                        </span>
                                    )}

                                    {/* Hover Tooltip when collapsed */}
                                    {isCollapsed && (
                                        <div className="absolute left-16 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap pointer-events-none">
                                            {item.name}
                                        </div>
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>

                {/* Footer / User Profile */}
                <div className={`p-4 border-t border-brand-700 bg-brand-800 ${isCollapsed ? 'flex justify-center' : ''}`}>
                    {!isCollapsed ? (
                        <>
                            <div className="flex items-center mb-6 group cursor-pointer" onClick={() => navigate('/dashboard/profile')}>
                                <div className="min-w-[2.5rem] h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold shadow-lg group-hover:ring-2 ring-white transition-all">
                                    A
                                </div>
                                <div className="ml-3 overflow-hidden text-left">
                                    <p className="text-sm font-medium text-white group-hover:text-secondary transition-colors truncate">Admin Profile</p>
                                    <p className="text-xs text-gray-400 truncate">Manage Account</p>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                className="w-full justify-start text-red-300 hover:bg-red-900/30 hover:text-red-200 px-4 py-2 border border-red-500/20 hover:border-red-500/50 transition-all duration-300"
                                onClick={handleLogout}
                            >
                                <LogOut className="mr-3 h-5 w-5" />
                                Sign Out
                            </Button>
                        </>
                    ) : (
                        <div className="flex flex-col items-center space-y-4">
                            <div 
                                className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold text-xs cursor-pointer" 
                                title="Admin Profile"
                                onClick={() => navigate('/dashboard/profile')}
                            >
                                A
                            </div>
                            <button onClick={handleLogout} className="text-red-300 hover:text-white" title="Sign Out">
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50">
                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between bg-primary px-4 py-3 shadow-md">
                    <button className="text-white hover:bg-brand-700 p-2 rounded-md" onClick={() => setSidebarOpen(true)}>
                        <Menu className="h-6 w-6" />
                    </button>
                    <span className="text-lg font-serif font-bold text-secondary">UnityCMS</span>
                    <div className="w-6"></div> {/* Spacer for centering */}
                </div>

                <main className="flex-1 overflow-y-auto p-4 sm:p-8 scroll-smooth">
                    <div className="max-w-7xl mx-auto animate-fadeIn">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
