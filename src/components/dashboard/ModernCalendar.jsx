import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, MoreVertical, Edit2, Trash2, Clock, MapPin, AlignLeft } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';

const ModernCalendar = ({ events, onAddEvent, onUpdateEvent, onDeleteEvent }) => {
    const [currentDate, setCurrentDate] = useState(dayjs());
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [view, setView] = useState('calendar'); // 'calendar' or 'list'

    const startOfMonth = currentDate.startOf('month');
    const endOfMonth = currentDate.endOf('month');
    const startDay = startOfMonth.startOf('week');
    const endDay = endOfMonth.endOf('week');

    const days = [];
    let day = startDay;
    while (day.isBefore(endDay)) {
        days.push(day);
        day = day.add(1, 'day');
    }

    const getDayEvents = (d) => {
        return events.filter(e => dayjs(e.date).isSame(d, 'day'));
    };

    const selectedDayEvents = getDayEvents(selectedDate);

    return (
        <Card className="flex flex-col h-full overflow-hidden border-none shadow-2xl bg-white/80 backdrop-blur-md rounded-3xl">
            {/* Header / Menubar */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div className="flex items-center space-x-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <CalendarIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">Church Events</h3>
                        <p className="text-xs text-gray-500">{currentDate.format('MMMM YYYY')}</p>
                    </div>
                </div>

                <div className="flex items-center bg-gray-50 rounded-xl p-1 pointer-events-auto">
                    <button
                        onClick={() => setView('calendar')}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-all ${view === 'calendar' ? 'bg-white shadow-sm text-primary font-semibold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Calendar
                    </button>
                    <button
                        onClick={() => setView('list')}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-all ${view === 'list' ? 'bg-white shadow-sm text-primary font-semibold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Monthly List
                    </button>
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => setCurrentDate(currentDate.subtract(1, 'month'))}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ChevronLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <button
                        onClick={() => setCurrentDate(dayjs())}
                        className="px-3 py-1 text-sm font-medium text-primary hover:bg-primary/5 rounded-lg"
                    >
                        Today
                    </button>
                    <button
                        onClick={() => setCurrentDate(currentDate.add(1, 'month'))}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ChevronRight className="h-5 w-5 text-gray-600" />
                    </button>
                </div>
            </div>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Calendar View */}
                <div className={`flex-1 p-6 ${view === 'calendar' ? 'block' : 'hidden'}`}>
                    <div className="grid grid-cols-7 mb-4">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <div key={d} className="text-center text-xs font-bold text-gray-400 uppercase tracking-wider">{d}</div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {days.map((d, i) => {
                            const isCurrentMonth = d.isSame(currentDate, 'month');
                            const isSelected = d.isSame(selectedDate, 'day');
                            const isToday = d.isSame(dayjs(), 'day');
                            const dayEvents = getDayEvents(d);

                            return (
                                <button
                                    key={i}
                                    onClick={() => setSelectedDate(d)}
                                    className={`
                    relative h-14 w-full flex flex-col items-center justify-center rounded-2xl transition-all duration-300
                    ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-700'}
                    ${isSelected ? 'bg-primary text-white shadow-lg scale-105 z-10' : 'hover:bg-primary/5'}
                    ${isToday && !isSelected ? 'border-2 border-primary/20 bg-primary/5' : ''}
                  `}
                                >
                                    <span className="text-sm font-semibold">{d.format('D')}</span>
                                    {dayEvents.length > 0 && (
                                        <div className="flex mt-1 space-x-0.5">
                                            {dayEvents.slice(0, 3).map((_, idx) => (
                                                <div key={idx} className={`h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-primary'}`} />
                                            ))}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* List View (Optional Monthly List) */}
                <div className={`flex-1 p-6 overflow-y-auto ${view === 'list' ? 'block' : 'hidden'}`}>
                    <div className="space-y-4">
                        {events
                            .filter(e => dayjs(e.date).isSame(currentDate, 'month'))
                            .sort((a, b) => dayjs(a.date).diff(dayjs(b.date)))
                            .map(event => (
                                <div key={event._id} className="flex items-center p-4 bg-gray-50 rounded-2xl hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedDate(dayjs(event.date))}>
                                    <div className="w-12 h-12 flex flex-col items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 mr-4">
                                        <span className="text-xs font-bold text-primary uppercase">{dayjs(event.date).format('MMM')}</span>
                                        <span className="text-lg font-bold text-gray-800">{dayjs(event.date).format('DD')}</span>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-800 flex items-center gap-2">
                                            {event.title}
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider ${event.type === 'service' ? 'bg-blue-100 text-blue-600' :
                                                event.type === 'meeting' ? 'bg-purple-100 text-purple-600' :
                                                    event.type === 'celebration' ? 'bg-pink-100 text-pink-600' :
                                                        'bg-gray-100 text-gray-600'
                                                }`}>
                                                {event.type}
                                            </span>
                                        </h4>
                                        <div className="flex items-center text-xs text-gray-500 mt-1">
                                            <Clock className="h-3 w-3 mr-1" />
                                            <span>{event.startTime ? `${event.startTime} - ${event.endTime}` : 'All Day'}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        }
                        {events.filter(e => dayjs(e.date).isSame(currentDate, 'month')).length === 0 && (
                            <div className="text-center py-10">
                                <p className="text-gray-400">No events scheduled for this month</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Selected Date Events Panel (On the right/bottom) */}
                <div className="w-full lg:w-80 bg-gray-50/50 border-l border-gray-100 p-6 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h4 className="font-bold text-gray-800">Schedule</h4>
                            <p className="text-xs text-primary font-medium">{selectedDate.format('dddd, D MMMM')}</p>
                        </div>
                        <button
                            onClick={() => onAddEvent(selectedDate)}
                            className="p-2 bg-primary text-white rounded-xl shadow-lg hover:scale-105 transition-transform"
                        >
                            <Plus className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar">
                        {selectedDayEvents.length > 0 ? (
                            selectedDayEvents.map(event => (
                                <div key={event._id} className="group relative bg-white p-4 rounded-2xl shadow-sm border border-transparent hover:border-primary/20 transition-all">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider ${event.type === 'service' ? 'bg-blue-100 text-blue-600' :
                                                event.type === 'meeting' ? 'bg-purple-100 text-purple-600' :
                                                    event.type === 'celebration' ? 'bg-pink-100 text-pink-600' :
                                                        'bg-gray-100 text-gray-600'
                                            }`}>
                                            {event.type}
                                        </span>
                                        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => onUpdateEvent(event)} className="p-1 hover:text-primary"><Edit2 className="h-4 w-4" /></button>
                                            <button onClick={() => onDeleteEvent(event._id)} className="p-1 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                                        </div>
                                    </div>
                                    <h5 className="font-bold text-gray-800 mb-1">{event.title}</h5>
                                    <div className="space-y-1">
                                        <div className="flex items-center text-[11px] text-gray-500">
                                            <Clock className="h-3 w-3 mr-1" />
                                            <span>{event.startTime ? `${event.startTime} - ${event.endTime}` : 'All Day'}</span>
                                        </div>
                                        <div className="flex items-center text-[11px] text-gray-500 line-clamp-2">
                                            <AlignLeft className="h-3 w-3 mr-1 flex-shrink-0" />
                                            <span>{event.description || 'No description'}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                                    <CalendarIcon className="h-8 w-8" />
                                </div>
                                <p className="text-sm font-medium text-gray-400">No events found</p>
                                <button
                                    onClick={() => onAddEvent(selectedDate)}
                                    className="mt-2 text-xs text-primary font-bold hover:underline"
                                >
                                    Add something?
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default ModernCalendar;
