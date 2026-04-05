import React, { useState, useEffect } from 'react';
import ModernCalendar from '../components/dashboard/ModernCalendar';
import EventModal from '../components/dashboard/EventModal';
import { Calendar as CalendarIcon, Filter, Search } from 'lucide-react';

const EventsPage = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEventModalOpen, setIsEventModalOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);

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
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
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
                return { success: true };
            } else {
                const errorData = await response.json();
                return { success: false, message: errorData.message || "Failed to save event" };
            }
        } catch (error) {
            console.error("Failed to save event");
            return { success: false, message: "An unexpected error occurred while saving the event." };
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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="h-full space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-serif font-bold text-primary">Church Events</h1>
                    <p className="mt-1 text-sm text-accent">Manage and schedule church activities</p>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Search events..."
                            className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-full md:w-64"
                        />
                    </div>
                </div>
            </div>

            {/* Main Calendar View */}
            <div className="mt-4 grow min-h-[700px]">
                <ModernCalendar
                    events={events}
                    onAddEvent={handleAddEvent}
                    onUpdateEvent={handleEditEvent}
                    onDeleteEvent={handleDeleteEvent}
                />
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

export default EventsPage;
