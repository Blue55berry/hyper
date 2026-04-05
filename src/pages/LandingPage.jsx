import React from 'react';
import { MapPin, ArrowRight, Calendar, Clock, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="flex-shrink-0 flex items-center">
                                <Heart className="h-8 w-8 text-primary fill-primary" />
                                <span className="ml-2 text-xl font-bold text-gray-900">Unity Church</span>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Link to="/login" className="text-gray-500 hover:text-gray-900 font-medium">
                                Member Portal
                            </Link>
                            <Link
                                to="/visit"
                                className="bg-primary hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                            >
                                Plan a Visit
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative bg-gray-900">
                <div className="absolute inset-0 overflow-hidden">
                    <img
                        src="https://images.unsplash.com/photo-1438232992991-995b7058bbb3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80"
                        alt="Congregation"
                        className="w-full h-full object-cover opacity-40"
                    />
                </div>
                <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
                    <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                        Welcome Home
                    </h1>
                    <p className="mt-6 text-xl text-gray-300 max-w-3xl">
                        A community of believers united in faith, love, and service. Wherever you are on your journey, you have a place here.
                    </p>
                    <div className="mt-10">
                        <a
                            href="#campuses"
                            className="inline-flex items-center bg-white text-gray-900 px-6 py-3 border border-transparent text-base font-medium rounded-md hover:bg-gray-50 transition-colors"
                        >
                            Find Your Campus
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </a>
                    </div>
                </div>
            </div>

            {/* Campus Section */}
            <div id="campuses" className="bg-gray-50 py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                            One Church, Multiple Locations
                        </h2>
                        <p className="mt-4 text-lg text-gray-500">
                            Join us at a campus near you for worship, teaching, and community.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {/* Downtown Campus */}
                        <div className="bg-white overflow-hidden shadow-lg rounded-lg hover:shadow-xl transition-shadow duration-300">
                            <div className="h-48 bg-gray-200 relative">
                                <img
                                    src="https://images.unsplash.com/photo-1548625361-9889ab540f22?auto=format&fit=crop&q=80&w=800"
                                    alt="Downtown Campus"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-900">
                                    Downtown
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                    <MapPin className="h-5 w-5 text-primary mr-2" />
                                    Downtown Campus
                                </h3>
                                <p className="mt-2 text-gray-500 text-sm">
                                    123 Main St, City Center
                                </p>
                                <div className="mt-4 space-y-2">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Sundays
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Clock className="h-4 w-4 mr-2" />
                                        9:00 AM & 11:00 AM
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <button className="w-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 py-2 rounded-md text-sm font-semibold transition-colors">
                                        Plan a Visit
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* North Campus */}
                        <div className="bg-white overflow-hidden shadow-lg rounded-lg hover:shadow-xl transition-shadow duration-300">
                            <div className="h-48 bg-gray-200 relative">
                                <img
                                    src="https://images.unsplash.com/photo-1445498852377-ff4767175928?auto=format&fit=crop&q=80&w=800"
                                    alt="North Campus"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-900">
                                    North
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                    <MapPin className="h-5 w-5 text-primary mr-2" />
                                    North Campus
                                </h3>
                                <p className="mt-2 text-gray-500 text-sm">
                                    550 Highland Ave, Northside
                                </p>
                                <div className="mt-4 space-y-2">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Sundays
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Clock className="h-4 w-4 mr-2" />
                                        10:30 AM
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <button className="w-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 py-2 rounded-md text-sm font-semibold transition-colors">
                                        Plan a Visit
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* East Campus */}
                        <div className="bg-white overflow-hidden shadow-lg rounded-lg hover:shadow-xl transition-shadow duration-300">
                            <div className="h-48 bg-gray-200 relative">
                                <img
                                    src="https://images.unsplash.com/photo-1437603568260-1950d3ca6eab?auto=format&fit=crop&q=80&w=800"
                                    alt="East Campus"
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-900">
                                    East
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                    <MapPin className="h-5 w-5 text-primary mr-2" />
                                    East Campus
                                </h3>
                                <p className="mt-2 text-gray-500 text-sm">
                                    8802 Eastlake Blvd
                                </p>
                                <div className="mt-4 space-y-2">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Sundays
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600">
                                        <Clock className="h-4 w-4 mr-2" />
                                        9:30 AM & 11:30 AM
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <button className="w-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 py-2 rounded-md text-sm font-semibold transition-colors">
                                        Plan a Visit
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <Heart className="h-8 w-8 text-primary fill-primary mx-auto mb-4" />
                    <p className="text-gray-400">&copy; 2024 Unity Church. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
