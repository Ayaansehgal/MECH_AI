import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Shield, BarChart3, ArrowRight, Database, BookOpen, Cpu, TrendingUp } from 'lucide-react';

const diseases = [
    { name: 'Dengue', icon: '🦟', color: 'from-violet-500 to-purple-600', risk: 'Vector-borne', features: '17 features', models: 'RF, XGBoost, LR', region: 'Delhi, Maharashtra, Tamil Nadu' },
    { name: 'Malaria', icon: '🦟', color: 'from-red-500 to-rose-600', risk: 'Vector-borne', features: '18 features', models: 'RF, XGBoost, LR', region: 'Odisha, Jharkhand, Assam' },
    { name: 'Cholera', icon: '💧', color: 'from-sky-500 to-blue-600', risk: 'Waterborne', features: '18 features', models: 'RF, XGBoost, LR', region: 'West Bengal, Bihar, Odisha' },
    { name: 'Typhoid', icon: '🌡️', color: 'from-amber-500 to-orange-600', risk: 'Foodborne', features: '16 features', models: 'RF, XGBoost, LR', region: 'UP, Bihar, Delhi' },
];

const stats = [
    { value: '10,000+', label: 'Records Processed', icon: Database },
    { value: '12', label: 'ML Models Trained', icon: Cpu },
    { value: '4', label: 'Diseases Tracked', icon: Activity },
    { value: '20+', label: 'Indian States', icon: Shield },
];

const dataSources = [
    { name: 'NVBDCP', full: 'National Vector Borne Disease Control Programme', diseases: 'Dengue, Malaria' },
    { name: 'IDSP', full: 'Integrated Disease Surveillance Programme', diseases: 'Cholera, Typhoid' },
    { name: 'ICMR', full: 'Indian Council of Medical Research', diseases: 'Vector & AMR data' },
    { name: 'NFHS-5', full: 'National Family Health Survey 2019–21', diseases: 'WASH indicators' },
    { name: 'IMD', full: 'India Meteorological Department', diseases: 'Climate data' },
    { name: 'Census 2011', full: 'Office of the Registrar General of India', diseases: 'Socioeconomic' },
];

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">

            {/* Navbar */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-2.5">
                            <div className="bg-violet-600 p-1.5 rounded-lg">
                                <Activity className="h-5 w-5 text-white" />
                            </div>
                            <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                                Outbreak Sentinel
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link to="/research" className="text-slate-400 hover:text-white text-sm font-medium px-3 py-2 transition-colors">
                                Research
                            </Link>
                            <Link to="/login" className="text-slate-400 hover:text-white text-sm font-medium px-3 py-2 transition-colors">
                                Sign In
                            </Link>
                            <Link to="/register" className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors shadow-lg shadow-violet-900/30">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <div className="relative pt-32 pb-24 overflow-hidden">
                {/* Glow background */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-24 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
                    <div className="absolute top-32 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl" />
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="inline-flex items-center gap-2 bg-violet-950/60 border border-violet-700/50 text-violet-300 px-4 py-1.5 rounded-full text-sm font-medium mb-8">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-500"></span>
                        </span>
                        Research Paper — Indian Disease Outbreak Prediction Using AI
                    </div>

                    <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
                        AI-Powered Early Warning
                        <br />
                        <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                            for Indian Disease Outbreaks
                        </span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-lg text-slate-400 mb-10 leading-relaxed">
                        Multi-model machine learning system predicting outbreak risk for Dengue, Malaria, Cholera, and Typhoid
                        across 20+ Indian states using real epidemiological data from NVBDCP, IDSP, ICMR, and NFHS-5.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link to="/register" className="w-full sm:w-auto px-8 py-4 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-500 transition-all flex items-center justify-center gap-2 shadow-xl shadow-violet-900/30 hover:-translate-y-1">
                            Access Dashboard
                            <ArrowRight className="h-5 w-5" />
                        </Link>
                        <Link to="/research" className="w-full sm:w-auto px-8 py-4 bg-slate-800 text-slate-200 border border-slate-700 rounded-xl font-bold hover:bg-slate-700 transition-all flex items-center justify-center gap-2">
                            <BookOpen className="h-5 w-5" />
                            View Research
                        </Link>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="border-y border-slate-800 bg-slate-900/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="text-center">
                                <div className="text-3xl font-extrabold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent mb-1">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-slate-400">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Disease Cards */}
            <div className="py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-extrabold text-white mb-3">Four Disease Models</h2>
                        <p className="text-slate-400 max-w-xl mx-auto">
                            Each disease has 3 trained ML models with domain-specific features — climate, vector biology, healthcare, and socioeconomic indicators.
                        </p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {diseases.map((d, i) => (
                            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-600 transition-all hover:-translate-y-1 group">
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${d.color} flex items-center justify-center text-2xl mb-4 shadow-lg`}>
                                    {d.icon}
                                </div>
                                <h3 className="text-lg font-bold text-white mb-1">{d.name}</h3>
                                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3 block">{d.risk}</span>
                                <div className="space-y-2 text-xs text-slate-400">
                                    <div className="flex justify-between"><span>Features</span><span className="text-slate-300 font-medium">{d.features}</span></div>
                                    <div className="flex justify-between"><span>Models</span><span className="text-slate-300 font-medium">{d.models}</span></div>
                                    <div className="border-t border-slate-800 pt-2 mt-2">
                                        <span className="text-slate-500">High-burden: </span>
                                        <span className="text-slate-400">{d.region}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Data Sources */}
            <div className="py-20 bg-slate-900/50 border-y border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-extrabold text-white mb-3">Official Indian Data Sources</h2>
                        <p className="text-slate-400">Government and research institution datasets used in model training</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-4">
                        {dataSources.map((src, i) => (
                            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-600 transition-colors">
                                <div className="flex items-start gap-3">
                                    <div className="bg-violet-900/50 text-violet-400 font-bold text-xs px-2.5 py-1.5 rounded-lg border border-violet-800/50 flex-shrink-0">
                                        {src.name}
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-slate-300">{src.full}</div>
                                        <div className="text-xs text-slate-500 mt-0.5">{src.diseases}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* How It Works */}
            <div className="py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-extrabold text-white mb-3">How It Works</h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: Database, step: '01', title: 'Data Collection', desc: 'Multi-domain data compiled from NVBDCP, IDSP, ICMR, IMD, and Census — covering climate, vector biology, sanitation, healthcare, and socioeconomic features.' },
                            { icon: Cpu, step: '02', title: 'Model Training', desc: '3 models trained per disease (Logistic Regression, Random Forest, XGBoost) with GridSearchCV hyperparameter tuning and SMOTE to handle class imbalance.' },
                            { icon: TrendingUp, step: '03', title: 'Outbreak Prediction', desc: 'Real-time risk scoring with probability estimates, SHAP explainability, and 4-week advance warning for public health authorities.' },
                        ].map((item, i) => (
                            <div key={i} className="relative bg-slate-900 border border-slate-800 rounded-2xl p-8">
                                <div className="text-5xl font-extrabold text-slate-800 absolute top-6 right-6">{item.step}</div>
                                <div className="w-11 h-11 bg-violet-900/50 border border-violet-800/50 rounded-xl flex items-center justify-center text-violet-400 mb-5">
                                    <item.icon className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CTA */}
            <div className="py-20 border-t border-slate-800">
                <div className="max-w-3xl mx-auto px-4 text-center">
                    <h2 className="text-3xl font-extrabold text-white mb-4">Ready to Explore the Models?</h2>
                    <p className="text-slate-400 mb-8">Access the full dashboard to run predictions, view regional risk maps, and download reports.</p>
                    <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold transition-all shadow-xl shadow-violet-900/30 hover:-translate-y-1">
                        Register Now <ArrowRight className="h-5 w-5" />
                    </Link>
                </div>
            </div>

        </div>
    );
};

export default LandingPage;
