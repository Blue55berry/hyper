import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Search, ArrowRight, X, AlertCircle } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const BarcodeSearchPage = () => {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        if (!code || code.length < 8) {
            setError('Please enter a valid 8-character code');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/members/family/search/${code}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                // Navigate to the family's profile/details
                // We'll just pick the first member of the family or a specific profile page if it exists
                if (data.members && data.members.length > 0) {
                    navigate(`/dashboard/member/${data.members[0]._id}`);
                } else {
                    setError('Family found but no members linked');
                }
            } else {
                const errorData = await response.json();
                setError(errorData.message || 'Family not found. Please check the code.');
            }
        } catch (err) {
            console.error('Search error:', err);
            setError('System error. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-12 px-4">
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center p-4 bg-secondary/20 rounded-3xl mb-6 shadow-sm border border-secondary/10">
                    <QrCode className="h-12 w-12 text-secondary" />
                </div>
                <h1 className="text-4xl font-serif font-bold text-primary mb-3">Barcode Search</h1>
                <p className="text-gray-500 max-w-md mx-auto">
                    Enter the 8-character family code (e.g., PPNBS001) to quickly locate a family record.
                </p>
            </div>

            <Card className="p-8 bg-white border-none shadow-2xl relative overflow-hidden group">
                {/* Visual Flair */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform"></div>
                
                <form onSubmit={handleSearch} className="relative z-10 space-y-6">
                    <div className="space-y-4">
                        <label className="text-sm font-bold text-gray-700 uppercase tracking-widest flex items-center gap-2">
                            <Search className="h-4 w-4 text-secondary" />
                            Input Family Code
                        </label>
                        <div className="relative group">
                            <Input
                                type="text"
                                placeholder="e.g. PPNBS001"
                                className="pl-6 h-16 text-2xl font-mono tracking-[0.3em] uppercase bg-slate-50 border-2 border-slate-100 focus:border-secondary focus:ring-0 rounded-2xl transition-all"
                                value={code}
                                onChange={(e) => setCode(e.target.value.toUpperCase())}
                                maxLength={8}
                            />
                            {code && (
                                <button
                                    type="button"
                                    onClick={() => setCode('')}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-200 rounded-full transition-colors"
                                >
                                    <X className="h-5 w-5 text-gray-400" />
                                </button>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-xl animate-shake">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                            <p className="text-sm font-medium text-red-600">{error}</p>
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full h-16 text-lg font-bold bg-primary hover:bg-slate-900 shadow-xl hover:shadow-primary/30 active:scale-[0.98] transition-all rounded-2xl group flex items-center justify-center gap-3"
                        disabled={loading || code.length < 8}
                    >
                        {loading ? 'Searching Record...' : 'Initiate Search'}
                        {!loading && <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />}
                    </Button>
                </form>

                <div className="mt-10 pt-8 border-t border-slate-50">
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">Search Guidelines</h3>
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="p-3 bg-slate-50 rounded-xl border border-dotted border-slate-200">
                             <span className="block text-xs font-bold text-primary mb-1">CHURCH</span>
                             <span className="text-[10px] text-gray-500 font-mono">2 CHARS</span>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl border border-dotted border-slate-200">
                             <span className="block text-xs font-bold text-primary mb-1">AREA</span>
                             <span className="text-[10px] text-gray-500 font-mono">3 CHARS</span>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl border border-dotted border-slate-200">
                             <span className="block text-xs font-bold text-primary mb-1">SERIAL</span>
                             <span className="text-[10px] text-gray-500 font-mono">3 DIGITS</span>
                        </div>
                    </div>
                </div>
            </Card>

            <div className="mt-12 text-center text-slate-400 text-sm italic font-medium">
                The device camera scanner integration will be available in the mobile application.
            </div>
        </div>
    );
};

export default BarcodeSearchPage;
