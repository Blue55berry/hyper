import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Users, ArrowLeft, Download, FileSpreadsheet, Layers, Phone, ChevronDown, ChevronRight } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const ChurchFamilyView = () => {
    const { id: churchId } = useParams();
    const location = useLocation();
    const [families, setFamilies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedFamily, setExpandedFamily] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState(new URLSearchParams(location.search).get('tab') || 'all'); // all, children, singles, newcomers
    const navigate = useNavigate();

    const fetchFamilies = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/members/church/${churchId}/families`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setFamilies(data);
            }
        } catch (error) {
            console.error("Failed to fetch families", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFamilies();
        
        // Refresh when window gets focus (useful after coming back from edit tab)
        window.addEventListener('focus', fetchFamilies);
        return () => window.removeEventListener('focus', fetchFamilies);
    }, [churchId]);



    const toggleFamily = (familyId) => {
        setExpandedFamily(prev => prev === familyId ? null : familyId);
    };

    // ── Helper: build a row array for a single member ──────────────────────────
    const buildMemberRow = (m, index, family) => ({
        'S.NO': index + 1,
        'FAMILY NAME': family.family_name,
        'FAMILY CODE': family.family_code || '-',
        'NAME': `${m.first_name || 'Unnamed'} ${m.last_name || ''}`.trim(),
        'ROLE': m.family_role || 'Member',
        'GENDER': m.gender || '-',
        'FAMILY ROLE': m.family_role || '-',
        'BLOOD GROUP': m.blood_group || '-',
        'DATE OF BIRTH': m.dob ? new Date(m.dob).toLocaleDateString('en-IN') : '-',
        'BAPTISM DATE': m.baptism_date ? new Date(m.baptism_date).toLocaleDateString('en-IN') : '-',
        'PHONE': m.phone || '-',
        'WHATSAPP': m.whatsapp_number || '-',
        'AADHAAR NUMBER': m.adhaar_number || '-',
        'SANTHA AMOUNT (FAMILY)': family.saantha_amount || 0,
    });

    // ── Apply column widths to a worksheet ──────────────────────────────────────
    const applyColumnWidths = (ws) => {
        ws['!cols'] = [
            { wch: 6 },  // S.NO
            { wch: 22 }, // FAMILY NAME
            { wch: 14 }, // FAMILY CODE
            { wch: 26 }, // NAME
            { wch: 26 }, // AADHAAR NAME
            { wch: 10 }, // GENDER
            { wch: 14 }, // FAMILY ROLE
            { wch: 13 }, // BLOOD GROUP
            { wch: 14 }, // DOB
            { wch: 14 }, // BAPTISM
            { wch: 14 }, // PHONE
            { wch: 14 }, // WHATSAPP
            { wch: 18 }, // AADHAAR
            { wch: 14 }, // SANTHA
        ];
    };

    // ── Export a SINGLE family as its own xlsx file ─────────────────────────────
    const handleExportExcel = (family) => {
        const members = family.members || [];
        if (members.length === 0) {
            alert('No members found to export!');
            return;
        }

        const data = members.map((m, i) =>
            buildMemberRow(m, i, family)
        );

        const ws = XLSX.utils.json_to_sheet(data);
        applyColumnWidths(ws);

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Members');
        XLSX.writeFile(wb, `${family.family_name}_Members.xlsx`);
    };

    // ── Export ALL families: summary sheet + one sheet per family ───────────────
    const handleExportAllExcel = () => {
        const allFamilies = families.filter(f => (f.members || []).length > 0);
        if (allFamilies.length === 0) {
            alert('No family data available to export!');
            return;
        }

        const wb = XLSX.utils.book_new();

        // ── Sheet 1: Summary ──────────────────────────────────────────────────
        const summaryData = families.map((f, i) => ({
            'S.NO': i + 1,
            'FAMILY NAME': f.family_name,
            'FAMILY CODE': f.family_code || '-',
            'TOTAL MEMBERS': (f.members || []).length,
            'HEAD OF FAMILY': (() => {
                const head = (f.members || []).find(m => m.family_role === 'Head') || (f.members || [])[0];
                return head ? `${head.first_name} ${head.last_name || ''}`.trim() : '-';
            })(),
            'SANTHA AMOUNT': f.saantha_amount || 0,
        }));

        const summaryWs = XLSX.utils.json_to_sheet(summaryData);
        summaryWs['!cols'] = [
            { wch: 6 }, { wch: 24 }, { wch: 14 }, { wch: 15 }, { wch: 26 }
        ];
        XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

        // ── All Members Sheet ──────────────────────────────────────────────────
        const allRows = [];
        families.forEach(f => {
            const familyMembers = (f.members || []).filter(m => m && (m.first_name || m.last_name));
            familyMembers.forEach((m, i) => {
                allRows.push(buildMemberRow(m, i, f));
            });
        });
        
        if (allRows.length > 0) {
            const allWs = XLSX.utils.json_to_sheet(allRows);
            applyColumnWidths(allWs);
            XLSX.utils.book_append_sheet(wb, allWs, "All Church Members");
        }

        // ── Per-family sheets ──────────────────────────────────────────────────
        allFamilies.forEach(f => {
            const validMembers = (f.members || []).filter(m => m && (m.first_name || m.last_name));
            if (validMembers.length > 0) {
                const data = validMembers.map((m, i) => buildMemberRow(m, i, f));
                const ws = XLSX.utils.json_to_sheet(data);
                applyColumnWidths(ws);
                // Sheet names must be unique and <= 31 chars
                let sheetName = (f.family_name || 'Family').replace(/[\\/:*?[\]]/g, '').substring(0, 25);
                if (wb.SheetNames.includes(sheetName)) {
                    sheetName = `${sheetName} (${f.family_code?.slice(-3) || Math.floor(Math.random() * 100)})`;
                }
                XLSX.utils.book_append_sheet(wb, ws, sheetName);
            }
        });

        XLSX.writeFile(wb, `Church_All_Families_${new Date().toLocaleDateString('en-IN').replace(/\//g, '-')}.xlsx`);
    };

    // ── Export PDF Details ──────────────────────────────────────────────────
    const handleExportFamily = (family) => {
        const doc = new jsPDF();
        const members = family.members || [];
        const head = members.find(m => m.family_role === 'Head') || members[0];
        
        const calculateAge = (dob) => {
            if (!dob) return '-';
            const birthDate = new Date(dob);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
            return age;
        };

        // ── Drawing Frame ──
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        doc.setLineWidth(1.5);
        doc.rect(5, 5, pageWidth - 10, pageHeight - 10);
        doc.setLineWidth(0.5);
        doc.rect(7, 7, pageWidth - 14, pageHeight - 14);

        // ── Header ──
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(0, 0, 0);
        doc.text("JESUS MY BELOVED KING'S PALACE", pageWidth / 2, 25, { align: 'center' });

        // ── Info Section ──
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        let currentY = 50;
        const labelX = 40;
        const valueX = 100;
        const lineLength = 75;

        const infoItems = [
            { label: 'FAMILY CODE :', value: family.family_code || '-' },
            { label: 'HEAD OF THE FAMILY :', value: head ? `${head.first_name || ''} ${head.last_name || ''}`.toUpperCase().trim() : '-' },
            { label: 'NUMBER OF PERSONS :', value: members.length.toString() }
        ];

        infoItems.forEach(item => {
            doc.setFont('helvetica', 'bold');
            doc.text(item.label, labelX, currentY);
            doc.setFont('helvetica', 'normal');
            doc.text(item.value, pageWidth / 2 + 15, currentY, { align: 'center' });
            doc.line(valueX, currentY + 1.5, valueX + lineLength + 15, currentY + 1.5);
            currentY += 10;
        });

        // ── Table Title ──
        currentY += 8;
        doc.setFont('helvetica', 'bold');
        doc.text("FAMILY MEMBERS :", labelX - 10, currentY);

        // ── Members Table ──
        const tableData = members.map((m, i) => [
            i + 1,
            `${m.first_name || ''} ${m.last_name || ''}`.trim(),
            m.adhaar_name || '-',
            calculateAge(m.dob),
            m.dob ? new Date(m.dob).toLocaleDateString('en-GB') : '-',
            m.baptism_date ? new Date(m.baptism_date).toLocaleDateString('en-GB') : '-',
            m.phone || '-',
            m.whatsapp_number || '-',
            m.adhaar_number || '-'
        ]);

        autoTable(doc, {
            startY: currentY + 4,
            head: [['S.NO.', 'NAME', 'NAME AS IN AADHAAR', 'AGE', 'D.O.B.', 'BAPTISM DATE', 'MOB.NO.', 'W.NO', 'ADHAAR NUMBER']],
            body: tableData,
            theme: 'grid',
            headStyles: { 
                fillColor: [255, 255, 255], 
                textColor: [0, 0, 0], 
                fontStyle: 'bold', 
                lineWidth: 0.5, 
                lineColor: [0, 0, 0],
                halign: 'center',
                fontSize: 8
            },
            styles: { 
                textColor: [0, 0, 0], 
                fontSize: 8, 
                cellPadding: 2,
                lineWidth: 0.1,
                lineColor: [0, 0, 0],
                halign: 'center'
            },
            columnStyles: {
                0: { cellWidth: 10 },
                1: { halign: 'left', fontStyle: 'bold', cellWidth: 35 },
                2: { halign: 'left', cellWidth: 30 },
                3: { cellWidth: 10 },
                8: { cellWidth: 30 }
            },
            margin: { left: 10, right: 10 }
        });

        doc.save(`${family.family_name}_Profile.pdf`);
    };

    const calculateAge = (dob) => {
        if (!dob) return '-';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
        return age;
    };

    const filteredFamilies = families.map(f => {
        let members = f.members || [];
        
        // Search filter
        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            const familyMatches = f.family_name.toLowerCase().includes(lowerSearch) || 
                                f.family_code?.toLowerCase().includes(lowerSearch);
            
            const matchingMembers = members.filter(m => 
                m.first_name?.toLowerCase().includes(lowerSearch) || 
                m.last_name?.toLowerCase().includes(lowerSearch) ||
                m.member_code?.toLowerCase().includes(lowerSearch)
            );

            if (!familyMatches && matchingMembers.length === 0) return null;
            // If family matches, keep all members, otherwise just matches
            if (!familyMatches) members = matchingMembers;
        }

        // Tag filter
        if (filterType === 'children') {
            members = members.filter(m => {
                if (!m.dob) return false;
                const birthDate = new Date(m.dob);
                const age = new Date().getFullYear() - birthDate.getFullYear();
                return age < 13;
            });
            if (members.length === 0) return null;
        } else if (filterType === 'teenagers') {
            members = members.filter(m => {
                if (!m.dob) return false;
                const birthDate = new Date(m.dob);
                const age = new Date().getFullYear() - birthDate.getFullYear();
                return age >= 13 && age <= 19;
            });
            if (members.length === 0) return null;
        } else if (filterType === 'singles') {
            // Singles defined as family with 1 member or specifically no spouse/child role
            const isSingleFamily = (f.members || []).length === 1;
            const singleMembers = members.filter(m => 
                m.family_role === 'Single' || 
                (!['Head', 'Spouse', 'Child'].includes(m.family_role))
            );
            if (!isSingleFamily && singleMembers.length === 0) return null;
            if (!isSingleFamily) members = singleMembers;
        } else if (filterType === 'newcomers') {
            members = members.filter(m => m.role === 'New Comer');
            if (members.length === 0) return null;
        }

        // Role-based sorting (Head > Spouse > Children > Singles > Others)
        const rolePriority = { 'Head': 1, 'Spouse': 2, 'Son': 3, 'Daughter': 3, 'Single': 4, 'Dependent': 5 };
        members.sort((a, b) => (rolePriority[a.family_role] || 10) - (rolePriority[b.family_role] || 10));

        return { ...f, members };
    }).filter(Boolean);

    const totalMembers = families.reduce((sum, f) => sum + (f.members?.length || 0), 0);
    const currentViewTotal = filteredFamilies.reduce((sum, f) => sum + (f.members?.length || 0), 0);

    if (loading) return (
        <div className="min-h-[400px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm font-medium text-accent">Gathering church data...</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* ── Header ── */}
            <div className="flex items-center justify-between mb-2 flex-wrap gap-4">
                <div className="flex items-center space-x-4">
                    <Button variant="ghost" onClick={() => navigate('/dashboard/churches')}>
                        <ArrowLeft className="h-5 w-5 mr-2" /> Back
                    </Button>
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-primary">Church Families</h1>
                        {/* <p className="text-sm text-accent">
                            {families.length} {families.length === 1 ? 'family' : 'families'} · {totalMembers} members
                        </p> */}
                    </div>
                </div>

                {/* ── Export All Button ── */}
                {families.length > 0 && (
                    <div className="flex items-center gap-3">
                        {/* <div className="text-right hidden sm:block">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Export All Data</p>
                            <p className="text-xs text-gray-400">Summary + all families in one file</p>
                        </div> */}
                        <Button
                            variant="primary"
                            className="flex items-center gap-2 px-5 py-2.5 shadow-md hover:shadow-lg transition-all"
                            onClick={handleExportAllExcel}
                        >
                            <Layers className="h-4 w-4" />
                            <span className="font-semibold">Export All</span>
                        </Button>
                    </div>
                )}
            </div>

            {/* ── Search & Filter Bar ── */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[200px] relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Users className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search family or member name..."
                        className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-primary focus:border-primary transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    {[
                        { id: 'all', label: 'All Families' },
                        { id: 'children', label: 'Childrens' },
                        { id: 'teenagers', label: 'Teenagers' },
                        { id: 'singles', label: 'Singles' },
                        { id: 'newcomers', label: 'New Comers' }
                    ].map(type => (
                        <button
                            key={type.id}
                            onClick={() => setFilterType(type.id)}
                            className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                                filterType === type.id 
                                ? 'bg-white text-primary shadow-sm' 
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {type.label}
                        </button>
                    ))}
                </div>

                <div className="text-xs font-bold text-accent uppercase tracking-wider ml-auto">
                    Showing: {currentViewTotal} {filterType !== 'all' ? filterType : 'members'}
                </div>
            </div>

            {/* ── Family Cards ── */}
            <div className="space-y-4">
                {filteredFamilies.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-xl shadow-sm border border-dashed border-gray-200">
                        <Users className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">No results match your search or filters.</p>
                        <Button variant="ghost" size="sm" className="mt-4" onClick={() => {setSearchTerm(''); setFilterType('all');}}>
                            Clear All Filters
                        </Button>
                    </div>
                ) : (
                    filteredFamilies.map((family) => (
                        <Card key={family._id} className="overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">

                            {/* ── Family Header ── */}
                            <div 
                                className="px-5 py-4 flex items-center justify-between bg-gray-50 border-b border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors"
                                onClick={() => toggleFamily(family._id)}
                            >
                                <div className="flex items-center gap-4 flex-1">
                                    {family.family_image ? (
                                        <div className="h-12 w-20 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0 shadow-sm">
                                            <img src={family.family_image} className="w-full h-full object-cover" alt="Family" />
                                        </div>
                                    ) : (
                                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                            <Users className="h-5 w-5 text-primary" />
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-lg font-bold text-gray-900 font-serif leading-tight truncate">
                                                {family.family_name}
                                            </h3>
                                            {family.saantha_amount > 0 && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[10px] font-bold border border-emerald-200">
                                                    ₹{family.saantha_amount}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 mt-1">
                                            <p className="text-xs text-gray-500 font-mono">
                                                {family.family_code || '---'}
                                            </p>
                                            <span className="text-gray-300">|</span>
                                            <p className="text-xs text-gray-500 font-medium">
                                                {(() => {
                                                    const head = (family.members || []).find(m => m.family_role === 'Head') || (family.members || [])[0];
                                                    return head ? `Head: ${head.first_name} ${head.last_name || ''}` : 'No members';
                                                })()}
                                            </p>
                                            <span className="text-gray-300">|</span>
                                            <p className="text-[11px] font-semibold text-primary/70 uppercase tracking-tight">
                                                {(family.members || []).length} Members
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2 pr-4 border-r border-gray-200">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 px-3 text-xs bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 transition-all gap-1.5"
                                            onClick={(e) => { e.stopPropagation(); handleExportExcel(family); }}
                                        >
                                            <FileSpreadsheet className="h-3.5 w-3.5" />
                                            Excel
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 px-3 text-xs bg-white text-primary border-primary/20 hover:bg-primary/5 gap-1.5"
                                            onClick={(e) => { e.stopPropagation(); handleExportFamily(family); }}
                                        >
                                            <Download className="h-3.5 w-3.5" />
                                            Details
                                        </Button>
                                    </div>
                                    <div className="text-gray-400">
                                        {expandedFamily === family._id ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                                    </div>
                                </div>
                            </div>

                            {/* ── Members Table — Expandable ── */}
                            {expandedFamily === family._id && (
                                <div className="bg-white animate-fadeIn">
                                    {(family.members || []).length === 0 ? (
                                        <div className="px-5 py-8 text-center text-sm text-gray-400 italic">
                                            No members recorded in this family.
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full">
                                                <thead>
                                                    <tr className="bg-gray-50/50 border-b border-gray-100">
                                                        <th className="pl-5 pr-3 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest w-7">S.NO</th>
                                                        <th className="px-3 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest">Member Info</th>
                                                        <th className="px-3 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest">Relation</th>
                                                        <th className="px-3 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest">Gender</th>
                                                        <th className="px-3 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest">Contact</th>
                                                        <th className="px-3 py-3 text-left text-[11px] font-bold text-gray-400 uppercase tracking-widest">Birthday</th>
                                                        <th className="pr-5 pl-3 py-3 text-right text-[11px] font-bold text-gray-400 uppercase tracking-widest">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-50">
                                                    {(family.members || [])
                                                        .filter(m => m && (m.first_name || m.last_name || m._id))
                                                        .map((member, idx) => {
                                                        const isHead = member.family_role === 'Head';
                                                        const memberKey = member._id || `temp-${family._id}-${idx}`;
                                                        return (
                                                            <tr
                                                                key={memberKey}
                                                                className={`hover:bg-primary/5 transition-colors ${
                                                                    isHead ? 'bg-amber-50/30' : 'bg-white'
                                                                }`}
                                                            >
                                                                <td className="pl-5 pr-3 py-4 text-xs text-gray-300 font-mono italic">{idx + 1}</td>
                                                                <td className="px-3 py-4">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="h-8 w-8 rounded-lg overflow-hidden flex-shrink-0 shadow-sm border border-gray-100">
                                                                            {member.profile_image ? (
                                                                                <img src={member.profile_image} alt="" className="w-full h-full object-cover" />
                                                                            ) : (
                                                                                <div className={`w-full h-full flex items-center justify-center text-[10px] font-bold ${
                                                                                    isHead
                                                                                        ? 'bg-amber-100 text-amber-700'
                                                                                        : 'bg-gray-100 text-gray-500'
                                                                                }`}>
                                                                                    {(member.first_name || '?')[0].toUpperCase()}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-sm font-bold text-gray-800 leading-none">
                                                                                {member.first_name || 'No Name'} {member.last_name || ''}
                                                                            </p>
                                                                            {member.member_code && (
                                                                                <p className="text-[10px] text-gray-400 font-mono mt-1 opacity-70">{member.member_code}</p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-3 py-4">
                                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight ${
                                                                        isHead
                                                                            ? 'bg-amber-100 text-amber-700'
                                                                            : member.family_role === 'Spouse'
                                                                            ? 'bg-rose-50 text-rose-600'
                                                                            : 'bg-sky-50 text-sky-600'
                                                                    }`}>
                                                                        {member.family_role || 'Member'}
                                                                    </span>
                                                                </td>
                                                                <td className="px-3 py-4 text-xs text-gray-500 capitalize font-medium">
                                                                    {member.gender || '-'}
                                                                </td>
                                                                <td className="px-3 py-4">
                                                                    {member.phone ? (
                                                                        <div className="flex flex-col gap-1">
                                                                            <span className="flex items-center gap-1.5 text-xs text-gray-700 font-medium">
                                                                                <Phone className="h-3 w-3 text-gray-400" />
                                                                                {member.phone}
                                                                            </span>
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-xs text-gray-300 italic">No contact</span>
                                                                    )}
                                                                </td>
                                                                <td className="px-3 py-4 text-xs text-gray-500 font-medium">
                                                                    {member.dob
                                                                        ? new Date(member.dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'numeric', year: 'numeric' })
                                                                        : '—'}
                                                                </td>
                                                                <td className="pr-5 pl-3 py-4 text-right">
                                                                    <button
                                                                        className="px-3 py-1 text-[11px] font-bold text-primary bg-primary/5 rounded-md hover:bg-primary hover:text-white transition-all shadow-sm"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            navigate(`/dashboard/member/${member._id}`);
                                                                        }}
                                                                    >
                                                                        View Profile
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default ChurchFamilyView;
