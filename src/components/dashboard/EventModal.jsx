import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { Calendar, Trash2, X } from 'lucide-react';
import dayjs from 'dayjs';

const EventModal = ({ isOpen, onClose, event, onSave, onDelete, date }) => {
    const [formData, setFormData] = useState({
        title: '',
        date: dayjs().format('YYYY-MM-DD'),
        startTime: '09:00',
        endTime: '10:00',
        description: '',
        type: 'service'
    });
    const [localError, setLocalError] = useState(null);

    useEffect(() => {
        setLocalError(null);
        if (event) {
            setFormData({
                title: event.title || '',
                date: dayjs(event.date).format('YYYY-MM-DD'),
                startTime: event.startTime || '09:00',
                endTime: event.endTime || '10:00',
                description: event.description || '',
                type: event.type || 'service'
            });
        } else if (date) {
            setFormData({
                title: '',
                date: dayjs(date).format('YYYY-MM-DD'),
                startTime: '09:00',
                endTime: '10:00',
                description: '',
                type: 'service'
            });
        }
    }, [event, date, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setLocalError(null); // Clear error on edit
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError(null);
        const result = await onSave(formData);
        if (result && !result.success) {
            setLocalError(result.message);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={event ? 'Edit Event' : 'Add Church Event'}>
            <form onSubmit={handleSubmit} className="space-y-6">
                
                {localError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-start text-sm">
                        <X className="h-4 w-4 mt-0.5 mr-2 flex-shrink-0" />
                        <span className="font-medium">{localError}</span>
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 leading-tight">Event Title</label>
                        <Input
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Sunday Service, Choir Practice"
                            required
                            className="w-full border-gray-200 focus:border-primary focus:ring-primary rounded-xl"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1 leading-tight">Date</label>
                            <Input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                required
                                className="w-full border-gray-200 focus:border-primary focus:ring-primary rounded-xl"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1 leading-tight">Start Time</label>
                                <Input
                                    type="time"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleChange}
                                    required
                                    className="w-full border-gray-200 focus:border-primary focus:ring-primary rounded-xl"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1 leading-tight">End Time</label>
                                <Input
                                    type="time"
                                    name="endTime"
                                    value={formData.endTime}
                                    onChange={handleChange}
                                    required
                                    className="w-full border-gray-200 focus:border-primary focus:ring-primary rounded-xl"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1 leading-tight">Type</label>
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:ring-primary rounded-xl text-sm"
                            >
                                <option value="service">Service</option>
                                <option value="meeting">Meeting</option>
                                <option value="celebration">Celebration</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 leading-tight">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Provide more details about the event..."
                            rows="3"
                            className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:ring-primary rounded-xl text-sm resize-none"
                        ></textarea>
                    </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                    {event && (
                        <button
                            type="button"
                            onClick={() => onDelete(event._id)}
                            className="flex items-center space-x-2 text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors font-semibold text-sm"
                        >
                            <Trash2 className="h-4 w-4" />
                            <span>Delete</span>
                        </button>
                    )}
                    <div className="flex space-x-2 ml-auto">
                        <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
                        <Button type="submit" variant="primary">{event ? 'Update Event' : 'Create Event'}</Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default EventModal;
