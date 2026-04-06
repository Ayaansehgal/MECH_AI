import React, { useState, useEffect } from 'react';
import {
    BedDouble, Users, Heart, CheckCircle, Package,
    MapPin, Pencil, ArrowRight, Stethoscope, Syringe,
    Droplets, ShieldAlert, AlertTriangle, TrendingUp, Award
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';

const STORAGE_KEY = 'hospital_readiness_profile';

// ── Recommendation Engine ──────────────────────────────────────
function generateRecommendations(profile) {
    const recs = [];
    const doctors = Number(profile.doctors) || 0;
    const nurses = Number(profile.nurses) || 0;
    const beds = Number(profile.beds) || 0;
    const icu = Number(profile.icuBeds) || 0;

    if (doctors + nurses < 10) recs.push({ priority: 'high', icon: Users, title: 'Critical Staff Shortage', text: 'Consider emergency recruitment or inter-hospital staff sharing agreements before peak season.' });
    if (nurses / (doctors || 1) < 3) recs.push({ priority: 'high', icon: Users, title: 'Low Nurse-to-Doctor Ratio', text: 'WHO recommends ≥3 nurses per doctor. Plan surge nursing capacity for monsoon season (Jun–Oct).' });
    if (icu / (beds || 1) < 0.05) recs.push({ priority: 'high', icon: Heart, title: 'Insufficient ICU Capacity', text: `ICU beds (${icu}) are below 5% of total. Dengue/Malaria patients often need ICU care — convert 10% of general wards.` });
    if (beds < 50) recs.push({ priority: 'medium', icon: BedDouble, title: 'Limited Bed Capacity', text: 'During a High outbreak, arrange overflow agreements with nearby hospitals in advance.' });
    if (Number(profile.ivFluids) < 200) recs.push({ priority: 'high', icon: Droplets, title: 'IV Fluid Stock Critical', text: `Only ${profile.ivFluids || 0} units in stock. Dengue requires aggressive fluid resuscitation — maintain ≥500 units.` });
    if (Number(profile.oralRehydration) < 100) recs.push({ priority: 'medium', icon: Droplets, title: 'ORS Below Threshold', text: `${profile.oralRehydration || 0} packets on hand. Target 200+ for Cholera outbreak response.` });
    if (Number(profile.mosquitoNets) < 50) recs.push({ priority: 'medium', icon: ShieldAlert, title: 'Ward Mosquito Nets Low', text: `Aedes mosquitoes spread Dengue within wards. Net all beds — current stock: ${profile.mosquitoNets || 0}.` });
    if (Number(profile.antibiotics) < 50) recs.push({ priority: 'medium', icon: Syringe, title: 'Antibiotic Reserve Low', text: `Maintain 100+ courses for Typhoid/Cholera surge. Current: ${profile.antibiotics || 0}.` });
    if (Number(profile.bloodTests) < 200) recs.push({ priority: 'low', icon: Stethoscope, title: 'Increase Diagnostic Kits', text: `Target 500+ rapid test kits for peak season testing surge. Current: ${profile.bloodTests || 0}.` });
    recs.push({ priority: 'low', icon: Award, title: 'Pre-Monsoon Readiness Drill', text: 'Run a full outbreak simulation drill before June. Review isolation protocols for all 4 diseases.' });
    recs.push({ priority: 'low', icon: CheckCircle, title: 'Staff Training', text: 'Train all staff on WHO dengue triage: abdominal pain, persistent vomiting, rapid breathing as warning signs.' });
    return recs;
}

function computeScore(p) {
    const checks = [
        Number(p.doctors) >= 5,
        Number(p.nurses) >= 15,
        Number(p.beds) >= 50,
        Number(p.icuBeds) >= 5,
        Number(p.ivFluids) >= 200,
        Number(p.oralRehydration) >= 100,
        Number(p.mosquitoNets) >= 50,
        Number(p.antibiotics) >= 50,
        Number(p.bloodTests) >= 200,
    ];
    const pct = Math.round((checks.filter(Boolean).length / checks.length) * 100);
    return { score: pct, level: pct >= 75 ? 'High' : pct >= 50 ? 'Medium' : 'Low', checks };
}

// ── Setup Form ─────────────────────────────────────────────────
function SetupForm({ onSave, initial }) {
    const [step, setStep] = useState(1);
    const [form, setForm] = useState(initial || {
        hospitalName: '', location: '',
        doctors: '', nurses: '', beds: '', icuBeds: '',
        ivFluids: '', oralRehydration: '', mosquitoNets: '', antibiotics: '', bloodTests: ''
    });

    const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

    const inp = "w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm transition-all";
    const lbl = "block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2";

    const STEPS = ['Hospital Info', 'Staff & Beds', 'Supplies'];

    return (
        <div className="max-w-xl mx-auto">
            {/* Step progress */}
            <div className="flex items-center gap-2 mb-8">
                {STEPS.map((s, i) => (
                    <React.Fragment key={s}>
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-violet-600 text-white' : 'bg-slate-800 border border-slate-700 text-slate-500'}`}>
                                {step > i + 1 ? <CheckCircle size={14} /> : i + 1}
                            </div>
                            <span className={`text-xs font-semibold hidden md:block ${step === i + 1 ? 'text-white' : 'text-slate-500'}`}>{s}</span>
                        </div>
                        {i < 2 && <div className={`flex-1 h-0.5 rounded ${step > i + 1 ? 'bg-emerald-500' : 'bg-slate-800'}`} />}
                    </React.Fragment>
                ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {/* Card header */}
                <div className="px-7 pt-7 pb-5 border-b border-slate-800">
                    <h2 className="text-xl font-bold text-white">{STEPS[step - 1]}</h2>
                    <p className="text-sm text-slate-400 mt-1">
                        {step === 1 ? 'Basic information about your facility.' : step === 2 ? 'Current staffing and bed numbers.' : 'Disease outbreak supply stock levels.'}
                    </p>
                </div>

                <div className="p-7 space-y-5">
                    {step === 1 && <>
                        <div>
                            <label className={lbl}>Hospital Name</label>
                            <input className={inp} placeholder="e.g. City General Hospital" value={form.hospitalName} onChange={set('hospitalName')} />
                        </div>
                        <div>
                            <label className={lbl}>Location</label>
                            <div className="relative">
                                <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input className={inp + ' pl-9'} placeholder="e.g. Mumbai, Maharashtra" value={form.location} onChange={set('location')} />
                            </div>
                        </div>
                    </>}

                    {step === 2 && <div className="grid grid-cols-2 gap-4">
                        {[['doctors', 'Doctors', 'e.g. 20'], ['nurses', 'Nurses', 'e.g. 60'], ['beds', 'General Beds', 'e.g. 150'], ['icuBeds', 'ICU Beds', 'e.g. 12']].map(([k, l, p]) => (
                            <div key={k}>
                                <label className={lbl}>{l}</label>
                                <input type="number" min="0" className={inp} placeholder={p} value={form[k]} onChange={set(k)} />
                            </div>
                        ))}
                    </div>}

                    {step === 3 && <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            {[['ivFluids', 'IV Fluid Bags', 'e.g. 300'], ['oralRehydration', 'ORS Packets', 'e.g. 150'], ['mosquitoNets', 'Ward Mosquito Nets', 'e.g. 80'], ['antibiotics', 'Antibiotic Courses', 'e.g. 60']].map(([k, l, p]) => (
                                <div key={k}>
                                    <label className={lbl}>{l}</label>
                                    <input type="number" min="0" className={inp} placeholder={p} value={form[k]} onChange={set(k)} />
                                </div>
                            ))}
                        </div>
                        <div>
                            <label className={lbl}>Rapid Diagnostic Test Kits</label>
                            <input type="number" min="0" className={inp} placeholder="e.g. 250" value={form.bloodTests} onChange={set('bloodTests')} />
                        </div>
                    </div>}

                    <div className="flex gap-3 pt-2">
                        {step > 1 && <button onClick={() => setStep(s => s - 1)} className="flex-1 py-3 bg-slate-800 border border-slate-700 text-slate-300 font-bold rounded-xl hover:bg-slate-700 transition-all">Back</button>}
                        {step < 3
                            ? <button onClick={() => setStep(s => s + 1)} disabled={step === 1 && (!form.hospitalName || !form.location)}
                                className="flex-1 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2">
                                Continue <ArrowRight size={16} />
                            </button>
                            : <button onClick={() => onSave(form)} className="flex-1 py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2">
                                <TrendingUp size={16} /> Generate Readiness Report
                            </button>
                        }
                    </div>
                </div>
            </div>
        </div>
    );
}

// ── Radial Score Ring ──────────────────────────────────────────
function ScoreRing({ score, level }) {
    const r = 54;
    const circ = 2 * Math.PI * r;
    const dash = (score / 100) * circ;
    const color = level === 'High' ? '#22c55e' : level === 'Medium' ? '#f59e0b' : '#ef4444';
    return (
        <div className="relative w-36 h-36 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                <circle cx="64" cy="64" r={r} fill="none" stroke="#1e293b" strokeWidth="12" />
                <circle cx="64" cy="64" r={r} fill="none" stroke={color} strokeWidth="12"
                    strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease' }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-white">{score}%</span>
                <span className="text-xs font-semibold mt-0.5" style={{ color }}>{level}</span>
            </div>
        </div>
    );
}

// ── Metric Bar ──────────────────────────────────────────────────
function MetricBar({ label, value, target, icon: Icon, unit }) {
    const pct = Math.min(100, Math.round((Number(value) / target) * 100));
    const ok = pct >= 100;
    const warn = pct >= 60;
    const color = ok ? '#22c55e' : warn ? '#f59e0b' : '#ef4444';
    return (
        <div className="flex items-center gap-4 py-3 border-b border-slate-800 last:border-0">
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                <Icon size={15} style={{ color }} />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm font-medium text-slate-300">{label}</span>
                    <span className="text-xs font-bold" style={{ color }}>
                        {value || 0} <span className="text-slate-600 font-normal">/ {target} {unit}</span>
                    </span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
                </div>
            </div>
            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${ok ? 'bg-emerald-900/50' : 'bg-slate-800'}`}>
                {ok ? <CheckCircle size={12} className="text-emerald-400" /> : <AlertTriangle size={12} className="text-slate-600" />}
            </div>
        </div>
    );
}

// ── Dashboard View ─────────────────────────────────────────────
function Dashboard({ profile, onEdit }) {
    const recs = generateRecommendations(profile);
    const { score, level } = computeScore(profile);
    const highRecs = recs.filter(r => r.priority === 'high');
    const medRecs = recs.filter(r => r.priority === 'medium');
    const lowRecs = recs.filter(r => r.priority === 'low');

    const levelBg = level === 'High' ? 'from-emerald-900/40 to-emerald-900/10 border-emerald-700/30' : level === 'Medium' ? 'from-amber-900/40 to-amber-900/10 border-amber-700/30' : 'from-red-900/40 to-red-900/10 border-red-700/30';
    const levelText = level === 'High' ? 'text-emerald-300' : level === 'Medium' ? 'text-amber-300' : 'text-red-300';

    const staffMetrics = [
        { label: 'Doctors', value: profile.doctors, target: 5, unit: 'staff', icon: Stethoscope },
        { label: 'Nurses', value: profile.nurses, target: 15, unit: 'staff', icon: Users },
        { label: 'General Beds', value: profile.beds, target: 50, unit: 'beds', icon: BedDouble },
        { label: 'ICU Beds', value: profile.icuBeds, target: 5, unit: 'beds', icon: Heart },
    ];
    const supplyMetrics = [
        { label: 'IV Fluid Bags', value: profile.ivFluids, target: 200, unit: 'units', icon: Droplets },
        { label: 'ORS Packets', value: profile.oralRehydration, target: 100, unit: 'pkts', icon: Droplets },
        { label: 'Mosquito Nets', value: profile.mosquitoNets, target: 50, unit: 'nets', icon: ShieldAlert },
        { label: 'Antibiotics', value: profile.antibiotics, target: 50, unit: 'courses', icon: Syringe },
        { label: 'Rapid Test Kits', value: profile.bloodTests, target: 200, unit: 'kits', icon: Package },
    ];

    const RecCard = ({ rec }) => {
        const styles = {
            high: { wrap: 'border-red-700/40 bg-red-900/20', badge: 'bg-red-900/60 text-red-300', dot: 'bg-red-500', label: 'High Priority' },
            medium: { wrap: 'border-amber-700/40 bg-amber-900/20', badge: 'bg-amber-900/60 text-amber-300', dot: 'bg-amber-500', label: 'Medium Priority' },
            low: { wrap: 'border-slate-700/50 bg-slate-800/40', badge: 'bg-slate-700/60 text-slate-400', dot: 'bg-slate-500', label: 'Advisory' },
        }[rec.priority];
        return (
            <div className={`border rounded-xl p-4 flex items-start gap-3 ${styles.wrap}`}>
                <div className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${styles.dot}`} />
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${styles.badge}`}>{styles.label}</span>
                        <span className="text-sm font-semibold text-white">{rec.title}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{rec.text}</p>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Hero score card */}
            <div className={`bg-gradient-to-r ${levelBg} border rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-center md:items-start`}>
                <ScoreRing score={score} level={level} />
                <div className="flex-1 text-center md:text-left">
                    <div className="flex items-center gap-2 justify-center md:justify-start mb-1">
                        <h2 className="text-2xl font-extrabold text-white">{profile.hospitalName}</h2>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-slate-400 justify-center md:justify-start mb-4">
                        <MapPin size={13} /> {profile.location}
                    </div>
                    <p className={`text-sm font-semibold ${levelText} mb-4`}>
                        {level === 'High' ? '✅ Your hospital is well-prepared for disease outbreaks.' : level === 'Medium' ? '⚠️ Moderate readiness — address priority gaps before monsoon season.' : '🚨 Critical gaps found — immediate action required.'}
                    </p>
                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                        <div className="bg-black/20 px-4 py-2 rounded-xl text-center">
                            <div className="text-lg font-bold text-white">{highRecs.length}</div>
                            <div className="text-xs text-red-400">High Priority</div>
                        </div>
                        <div className="bg-black/20 px-4 py-2 rounded-xl text-center">
                            <div className="text-lg font-bold text-white">{medRecs.length}</div>
                            <div className="text-xs text-amber-400">Medium Priority</div>
                        </div>
                        <div className="bg-black/20 px-4 py-2 rounded-xl text-center">
                            <div className="text-lg font-bold text-white">{lowRecs.length}</div>
                            <div className="text-xs text-slate-400">Advisories</div>
                        </div>
                        <button onClick={onEdit} className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-sm font-semibold transition-all ml-auto">
                            <Pencil size={13} /> Edit Profile
                        </button>
                    </div>
                </div>
            </div>

            {/* Metrics + recommendations row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Staff & beds */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
                        <Users size={15} className="text-violet-400" />
                        <h3 className="font-bold text-white text-sm">Staff & Bed Capacity</h3>
                    </div>
                    <div className="px-5 py-2">
                        {staffMetrics.map(m => <MetricBar key={m.label} {...m} />)}
                    </div>
                </div>

                {/* Supplies */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
                        <Package size={15} className="text-violet-400" />
                        <h3 className="font-bold text-white text-sm">Disease-Specific Supplies</h3>
                    </div>
                    <div className="px-5 py-2">
                        {supplyMetrics.map(m => <MetricBar key={m.label} {...m} />)}
                    </div>
                </div>
            </div>

            {/* Recommendations */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <TrendingUp size={15} className="text-violet-400" />
                        <h3 className="font-bold text-white text-sm">Personalised Recommendations</h3>
                    </div>
                    <span className="text-xs text-slate-500">{recs.length} actions</span>
                </div>
                <div className="p-5 space-y-3">
                    {highRecs.length > 0 && <>{highRecs.map((r, i) => <RecCard key={`h-${i}`} rec={r} />)}</>}
                    {medRecs.length > 0 && <>{medRecs.map((r, i) => <RecCard key={`m-${i}`} rec={r} />)}</>}
                    {lowRecs.length > 0 && <>{lowRecs.map((r, i) => <RecCard key={`l-${i}`} rec={r} />)}</>}
                </div>
            </div>
        </div>
    );
}

// ── Main Component ─────────────────────────────────────────────
export default function HospitalReadinessPage() {
    const [profile, setProfile] = useState(null);
    const [editing, setEditing] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) { try { setProfile(JSON.parse(saved)); } catch { localStorage.removeItem(STORAGE_KEY); } }
    }, []);

    const handleSave = (data) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        setProfile(data);
        setEditing(false);
    };

    const showForm = !profile || editing;

    return (
        <div className="max-w-[1600px] mx-auto space-y-6">
            <PageHeader
                title="Hospital Readiness"
                subtitle="Capacity assessment and outbreak preparedness recommendations"
            />
            {showForm ? (
                <div className="py-4">
                    {!editing && (
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-violet-900/40 border border-violet-700/40 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🏥</div>
                            <h2 className="text-xl font-bold text-white mb-2">Set Up Your Hospital Profile</h2>
                            <p className="text-slate-400 text-sm max-w-sm mx-auto">Enter current staff, beds, and supply levels to receive a personalised outbreak preparedness report.</p>
                        </div>
                    )}
                    <SetupForm onSave={handleSave} initial={editing ? profile : null} />
                </div>
            ) : (
                <Dashboard profile={profile} onEdit={() => setEditing(true)} />
            )}
        </div>
    );
}
