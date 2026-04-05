import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, Calendar, Plus, Search, Eye, Download } from 'lucide-react';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';

const PaymentsPage = () => {
    const [payments, setPayments] = useState([]);
    const [churches, setChurches] = useState([]);
    const [families, setFamilies] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterType, setFilterType] = useState('all');
    const [selectedYear, setSelectedYear] = useState("");
    const [selectedMonth, setSelectedMonth] = useState('');
    const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm();
    const navigate = useNavigate();

    const [viewTab, setViewTab] = useState('paid'); // 'paid' or 'unpaid'
    const [allFamilies, setAllFamilies] = useState([]);

    const selectedChurchId = watch('church_id');

    // Fetch all families for compliance tracking
    useEffect(() => {
        const fetchAllFamilies = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:5000/api/members/families', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.ok) {
                    setAllFamilies(await response.json());
                }
            } catch (e) {
                console.error(e);
            }
        };
        fetchAllFamilies();
    }, []);

    // Fetch initial data
    useEffect(() => {
        fetchChurches();
        fetchPayments();
    }, [selectedYear, selectedMonth]);

    // Watch for church selection to fetch families
    useEffect(() => {
        if (selectedChurchId) {
            fetchFamilies(selectedChurchId);
            setValue('family_id', '');
        } else {
            setFamilies([]);
        }
    }, [selectedChurchId, setValue]);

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

    const fetchFamilies = async (churchId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/members/church/${churchId}/families`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setFamilies(await response.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const fetchPayments = async () => {
        try {
            const token = localStorage.getItem('token');
            let query = '';
            if (selectedYear) query += `year=${selectedYear}&`;
            if (selectedMonth) query += `month=${selectedMonth}&`;

            const response = await fetch(`http://localhost:5000/api/payments?${query}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                setPayments(await response.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const onSubmit = async (data) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/payments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                setIsModalOpen(false);
                reset();
                fetchPayments();
            } else {
                alert('Failed to record payment');
            }
        } catch (error) {
            console.error(error);
            alert('Error recording payment');
        }
    };

    // Filter Logic
    const filteredPayments = payments.filter((payment) => {
        if (filterType === 'all') return true;

        const paymentDate = new Date(payment.date);
        const today = new Date();
        const paymentDateStr = paymentDate.toDateString();
        const todayStr = today.toDateString();

        if (filterType === 'day') return paymentDateStr === todayStr;
        if (filterType === 'week') {
            const date = new Date();
            const firstDayOfWeek = new Date(date.setDate(date.getDate() - date.getDay()));
            firstDayOfWeek.setHours(0, 0, 0, 0);
            return paymentDate >= firstDayOfWeek;
        }
        if (filterType === 'month') {
            return paymentDate.getMonth() === today.getMonth() && paymentDate.getFullYear() === today.getFullYear();
        }
        return true;
    });

    const exportToExcel = () => {
        const data = viewTab === 'paid' ? filteredPayments : unpaidFamilies;
        const filename = viewTab === 'paid' ? `Paid_Saantha_${targetYear}.xlsx` : `Unpaid_Saantha_${targetYear}.xlsx`;
        
        const sheetData = viewTab === 'paid' ? data.map(p => ({
            Date: new Date(p.date).toLocaleDateString(),
            Family: p.family_id?.family_name || 'N/A',
            Church: p.church_id?.name || 'N/A',
            Year: p.year,
            Amount: p.amount,
            Type: p.payment_type,
            Notes: p.notes || ''
        })) : data.map(f => ({
            Family: f.family_name,
            Church: f.church_id?.name || 'Main Parish',
            Year: targetYear,
            Status: 'Pending Saantha',
            ID: f._id.substring(f._id.length - 6).toUpperCase()
        }));

        const worksheet = XLSX.utils.json_to_sheet(sheetData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, viewTab === 'paid' ? "Paid" : "Unpaid");
        XLSX.writeFile(workbook, filename);
    };

    const generateReceipt = (payment) => {
        const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a5' });
        doc.setDrawColor(0);
        doc.setLineWidth(1);
        doc.rect(5, 5, 138.5, 200);
        doc.setFont('SourceSansPro-Bold', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(139, 0, 0);
        doc.text(payment.church_id?.name || "CHURCH RECEIPT", 74.25, 25, { align: 'center' });
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("Official Payment Receipt", 74.25, 30, { align: 'center' });
        doc.setDrawColor(200);
        doc.line(15, 38, 133.5, 38);
        doc.setFontSize(12);
        doc.setTextColor(0);
        let y = 50;
        doc.text(`Receipt No: #${payment._id.substring(payment._id.length - 6).toUpperCase()}`, 15, y);
        doc.text(`Date: ${new Date(payment.date).toLocaleDateString()}`, 133.5, y, { align: 'right' });
        y += 15;
        doc.setFontSize(14);
        doc.text("Received From:", 15, y);
        doc.setFont('helvetica', 'bold');
        doc.text(payment.family_id?.family_name || "N/A", 55, y);
        y += 10;
        doc.setFont('helvetica', 'normal');
        doc.text("Payment For:", 15, y);
        doc.setFont('helvetica', 'bold');
        doc.text(`${payment.payment_type} - Year ${payment.year}`, 55, y);
        y += 10;
        doc.setFont('helvetica', 'normal');
        doc.text("Notes:", 15, y);
        doc.text(payment.notes || "No additional notes", 55, y);
        y += 20;
        doc.setFillColor(245, 245, 245);
        doc.rect(15, y, 118.5, 15, 'F');
        doc.setFontSize(16);
        doc.setTextColor(0, 100, 0);
        doc.text(`TOTAL AMOUNT:  ₹${payment.amount.toLocaleString()}`, 74.25, y + 10, { align: 'center' });
        y += 40;
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text("________________________", 100, y);
        doc.text("Authorized Signature", 103, y + 5);
        doc.setFontSize(8);
        doc.text("Thank you for your faithful contribution.", 74.25, 190, { align: 'center' });
        doc.save(`Receipt_${payment.family_id?.family_name}_${payment._id.substring(0, 5)}.pdf`);
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Payment History", 14, 20);
        const tableColumn = ["Date", "Family", "Church", "Year", "Amount", "Type", "Notes"];
        const tableRows = payments.map(payment => [
            new Date(payment.date).toLocaleDateString(),
            payment.family_id?.family_name || 'N/A',
            payment.church_id?.name || 'N/A',
            payment.year,
            payment.amount,
            payment.payment_type,
            payment.notes || ''
        ]);
        doc.autoTable({ head: [tableColumn], body: tableRows, startY: 25 });
        doc.save("Payments.pdf");
    };

    const handleViewFamily = (e, familyId) => {
        e.stopPropagation();
        const id = familyId?._id || familyId;
        if (id) navigate(`/dashboard/family/${id}`);
    };

    const handleRecordForUnpaid = (family) => {
        setValue('church_id', family.church_id?._id || family.church_id);
        // We'll trust the useEffect to fetch families for that church
        setTimeout(() => {
            setValue('family_id', family._id);
            // We want to show the family name in the search input too
            const inputField = document.querySelector('input[placeholder="Type to search family..."]');
            if (inputField) inputField.value = family.family_name;
            setValue('year', targetYear);
            setIsModalOpen(true);
        }, 300);
    };

    const targetYear = selectedYear || new Date().getFullYear().toString();
    
    const unpaidFamilies = React.useMemo(() => {
        const paidFamilyIds = new Set(
            payments
                .filter(p => p.year.toString() === targetYear && p.payment_type === 'Saantha')
                .map(p => p.family_id?._id || p.family_id)
        );
        return allFamilies.filter(f => !paidFamilyIds.has(f._id));
    }, [allFamilies, payments, targetYear]);

    const [chartView, setChartView] = useState('monthly'); // 'monthly' or 'yearly'

    // Data Transformation for Graph
    const chartData = React.useMemo(() => {
        if (chartView === 'monthly') {
            const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const dataMap = {};
            months.forEach(m => dataMap[m] = 0);
            filteredPayments.forEach(p => {
                const date = new Date(p.date);
                const m = months[date.getMonth()];
                dataMap[m] += (p.amount || 0);
            });
            return months.map(m => ({ name: m, total: dataMap[m] }));
        } else {
            // Yearly analysis from all historical payments
            const years = [];
            const currentYear = new Date().getFullYear();
            for (let i = 4; i >= 0; i--) years.push((currentYear - i).toString());
            
            const dataMap = {};
            years.forEach(y => dataMap[y] = 0);
            
            payments.forEach(p => {
                const y = p.year.toString();
                if (dataMap[y] !== undefined) {
                    dataMap[y] += (p.amount || 0);
                }
            });
            
            return years.map(y => ({ name: y, total: dataMap[y] }));
        }
    }, [filteredPayments, payments, chartView]);

    const totalCollection = filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-gray-200 pb-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">Saantha Payments</h1>
                    <p className="mt-1 text-sm text-accent">Track annual church payments by family.</p>
                </div>
                <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Record Payment
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card className="p-6 bg-white border-l-4 border-primary h-full">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-primary/10 text-primary">
                                <DollarSign className="h-8 w-8" />
                            </div>
                            <div className="ml-4">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Collections</p>
                                <h3 className="text-3xl font-bold text-gray-900">₹{totalCollection.toLocaleString()}</h3>
                                <p className="text-[10px] text-green-600 font-bold mt-1">↑ Dynamic calculation active</p>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="lg:col-span-2">
                    <Card className="p-6 bg-white border-none shadow-xl relative overflow-hidden h-[240px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-primary uppercase tracking-widest">Collection Trend</h3>
                            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                                <button 
                                    className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${chartView === 'monthly' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                                    onClick={() => setChartView('monthly')}
                                >
                                    Monthly
                                </button>
                                <button 
                                    className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${chartView === 'yearly' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                                    onClick={() => setChartView('yearly')}
                                >
                                    Annual
                                </button>
                            </div>
                        </div>
                        <div className="h-[160px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#5E4075" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#5E4075" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis 
                                        dataKey="name" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fontSize: 10, fill: '#94a3b8', fontWeight: 600}} 
                                        dy={10}
                                    />
                                    <YAxis hide={true} />
                                    <RechartsTooltip 
                                        contentStyle={{ backgroundColor: '#fff', borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        itemStyle={{ color: '#5E4075', fontWeight: 'bold' }}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="total" 
                                        stroke="#5E4075" 
                                        strokeWidth={3}
                                        fillOpacity={1} 
                                        fill="url(#colorTotal)" 
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>
            </div>

            <Card className="overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        <button 
                            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${viewTab === 'paid' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                            onClick={() => setViewTab('paid')}
                        >
                            Payment Records <span className="ml-1 text-[10px] bg-primary/10 px-1.5 py-0.5 rounded-full">{filteredPayments.length}</span>
                        </button>
                        <button 
                            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${viewTab === 'unpaid' ? 'bg-white shadow-md text-secondary' : 'text-slate-500 hover:text-slate-700'}`}
                            onClick={() => setViewTab('unpaid')}
                        >
                            Unpaid Families <span className="ml-1 text-[10px] bg-secondary/10 px-1.5 py-0.5 rounded-full">{unpaidFamilies.length}</span>
                        </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <select
                            className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-primary focus:border-primary outline-none"
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                        >
                            <option value="">All Years</option>
                            {[...Array(5)].map((_, i) => (
                                <option key={i} value={new Date().getFullYear() - i}>{new Date().getFullYear() - i}</option>
                            ))}
                        </select>
                        <select
                            className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:ring-primary focus:border-primary outline-none"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                        >
                            <option value="">All Months</option>
                            {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => (
                                <option key={i} value={i + 1}>{m}</option>
                            ))}
                        </select>

                        <span className="border-l border-gray-300 mx-1 h-6 hidden sm:inline-block align-middle"></span>

                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            {['all', 'day', 'week', 'month'].map(type => (
                                <button
                                    key={type}
                                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${filterType === type ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                                    onClick={() => setFilterType(type)}
                                >
                                    {type.charAt(0).toUpperCase() + type.slice(1)}
                                </button>
                            ))}
                        </div>

                        <span className="border-l border-gray-300 mx-1 h-6 hidden sm:inline-block align-middle"></span>
                        <div className="flex gap-2">
                            <Button 
                                variant={viewTab === 'paid' ? "primary" : "outline"} 
                                size="sm" 
                                onClick={exportToExcel} 
                                className="flex items-center gap-2 px-3"
                            >
                                <Download className="h-4 w-4" />
                                <span className="text-[10px] font-bold uppercase whitespace-nowrap">
                                    Download {viewTab === 'paid' ? 'Paid' : 'Unpaid'} List
                                </span>
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {viewTab === 'paid' ? (
                                    <>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Family</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Church</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    </>
                                ) : (
                                    <>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Family Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Church Parish</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pending Year</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tracking ID</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    </>
                                )}
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {viewTab === 'paid' ? (
                                filteredPayments.length > 0 ? filteredPayments.map((payment) => (
                                    <tr key={payment._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(payment.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {payment.family_id?.family_name || 'Unknown Family'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {payment.church_id?.name || 'Unknown Church'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {payment.year}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">
                                            ₹{payment.amount}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {payment.payment_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                {payment.family_id && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-gray-400 hover:text-primary p-1"
                                                        onClick={(e) => handleViewFamily(e, payment.family_id)}
                                                        title="View Family Profile"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-gray-400 hover:text-secondary p-1"
                                                    onClick={() => generateReceipt(payment)}
                                                    title="Download Receipt"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-4 text-center text-gray-500 text-xs font-bold uppercase tracking-widest italic">No payment records found for this period.</td>
                                    </tr>
                                )
                            ) : (
                                unpaidFamilies.length > 0 ? unpaidFamilies.map((family) => (
                                    <tr key={family._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800">
                                            {family.family_name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                            {family.church_id?.name || 'Main Parish'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-600">
                                            {targetYear}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-slate-400">
                                            #{family._id.substring(family._id.length - 6).toUpperCase()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 inline-flex text-[10px] leading-4 font-bold rounded-full bg-orange-100 text-orange-800 uppercase tracking-tighter">
                                                Pending Saantha
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-primary hover:bg-primary/5 font-bold text-xs uppercase"
                                                    onClick={() => handleRecordForUnpaid(family)}
                                                >
                                                    Record Now
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-slate-400 hover:text-primary p-1"
                                                    onClick={(e) => handleViewFamily(e, family._id)}
                                                    title="View Family Profile"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-4 text-center text-emerald-500 font-bold uppercase text-xs tracking-[0.2em] italic">
                                            🎉 Excellent! All families have completed Saantha for {targetYear}
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record New Payment">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Church</label>
                        <select
                            {...register('church_id', { required: 'Church is required' })}
                            className="block w-full px-4 py-3 rounded-md border-gray-300 focus:ring-primary focus:border-primary sm:text-sm border"
                        >
                            <option value="">Select a Church</option>
                            {churches.map(church => (
                                <option key={church._id} value={church._id}>{church.name}</option>
                            ))}
                        </select>
                        {errors.church_id && <p className="mt-1 text-sm text-red-600">{errors.church_id.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Family</label>
                        <Input
                            list="family-suggestions"
                            placeholder={selectedChurchId ? "Type to search family..." : "Select Church first"}
                            disabled={!selectedChurchId}
                            onChange={(e) => {
                                const val = e.target.value;
                                const family = families.find(f => f.family_name === val);
                                if (family) {
                                    setValue('family_id', family._id);
                                } else {
                                    setValue('family_id', ''); // Clear ID if name doesn't match
                                }
                            }}
                        />
                        <datalist id="family-suggestions">
                            {families.map(family => (
                                <option key={family._id} value={family.family_name} />
                            ))}
                        </datalist>
                        {/* Hidden input to store proper ID for form submission */}
                        <input type="hidden" {...register('family_id', { required: 'Family is required' })} />
                        {errors.family_id && <p className="mt-1 text-sm text-red-600">Please select a valid family from the list</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="Amount (₹)"
                            type="number"
                            {...register('amount', { required: 'Amount is required' })}
                            placeholder="0.00"
                        />
                        <Input
                            label="Year"
                            type="number"
                            defaultValue={new Date().getFullYear()}
                            {...register('year', { required: 'Year is required' })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
                            <input
                                type="date"
                                defaultValue={new Date().toISOString().split('T')[0]}
                                {...register('date', { required: 'Date is required' })}
                                className="block w-full px-4 py-3 rounded-md border-gray-300 focus:ring-primary focus:border-primary sm:text-sm border"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type</label>
                            <select
                                {...register('payment_type')}
                                className="block w-full px-4 py-3 rounded-md border-gray-300 focus:ring-primary focus:border-primary sm:text-sm border"
                            >
                                <option value="Saantha">Santha</option>
                                <option value="Donation">Donation</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <Input label="Notes" {...register('notes')} placeholder="Optional notes..." />

                    <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                        <Button type="submit" variant="primary" className="w-full sm:ml-3 sm:w-auto" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : 'Record Payment'}
                        </Button>
                        <Button type="button" variant="ghost" className="mt-3 w-full sm:mt-0 sm:w-auto" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default PaymentsPage;
