import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, BookOpen, Database, Code, FileText, Download, ChevronRight } from 'lucide-react';

const datasets = [
    { name: 'NVBDCP Dengue Dataset', file: 'nvbdcp_dengue_india_2014_2023.csv', rows: '2,500', features: 17, source: 'NVBDCP Annual Reports 2014-2023', disease: 'Dengue', color: 'violet' },
    { name: 'NVBDCP Malaria Dataset', file: 'nvbdcp_malaria_india_2014_2023.csv', rows: '2,500', features: 18, source: 'NVBDCP + ICMR + NFHS-5', disease: 'Malaria', color: 'red' },
    { name: 'IDSP Cholera Dataset', file: 'idsp_cholera_india_2014_2023.csv', rows: '2,500', features: 18, source: 'IDSP Weekly Alerts + NFHS-5', disease: 'Cholera', color: 'sky' },
    { name: 'IDSP Typhoid Dataset', file: 'idsp_typhoid_india_2014_2023.csv', rows: '2,500', features: 16, source: 'IDSP + ICMR-AMR + FSSAI', disease: 'Typhoid', color: 'amber' },
];

const notebooks = [
    { num: '01', title: 'Dengue Model Training', desc: 'EDA, preprocessing, Logistic Regression, Random Forest, XGBoost with GridSearchCV', tag: 'Training' },
    { num: '02', title: 'Malaria Model Training', desc: 'Vector biology features, LLIN coverage, tribal area indicators, 3 models', tag: 'Training' },
    { num: '03', title: 'Cholera Model Training', desc: 'WASH sanitation metrics, Vibrio detection, flood index, 3 models', tag: 'Training' },
    { num: '04', title: 'Typhoid Model Training', desc: 'E.coli counts, AMR rates, vaccination coverage, FSSAI food safety, 3 models', tag: 'Training' },
    { num: '05', title: 'All Models -- Testing & Evaluation', desc: 'Unified testing: 12 models, confusion matrices, ROC/PR curves, SHAP, master comparison table', tag: 'Testing' },
];

const methodology = [
    { step: '1', title: 'Dataset Compilation', desc: 'State-wise epidemiological data collected from NVBDCP, IDSP, ICMR, IMD, NFHS-5, and Census 2011 for 20 major Indian states (2014-2023).' },
    { step: '2', title: 'Feature Engineering', desc: 'Multi-domain features: Climate (rainfall, temperature, NDVI), Vector Biology (larval index, elevation), Healthcare (bed coverage, vaccination), and Socioeconomic (poverty index, WASH scores).' },
    { step: '3', title: 'Preprocessing Pipeline', desc: 'Median imputation for missing values (field surveillance gaps), IQR-based outlier clipping, SMOTE for class imbalance, cyclical encoding for month, StandardScaler normalization.' },
    { step: '4', title: 'Model Training', desc: '3 models per disease (Logistic Regression, Random Forest, XGBoost) with 5-fold GridSearchCV. Evaluated on: Accuracy, Precision, Recall, F1, AUC-ROC.' },
    { step: '5', title: 'Explainability', desc: 'SHAP (SHapley Additive exPlanations) values computed for XGBoost models to identify the most influential features per disease.' },
];

const colorMap = {
    violet: 'bg-violet-900/40 border-violet-700/50 text-violet-300',
    red: 'bg-red-900/40 border-red-700/50 text-red-300',
    sky: 'bg-sky-900/40 border-sky-700/50 text-sky-300',
    amber: 'bg-amber-900/40 border-amber-700/50 text-amber-300',
};

const ResearchPage = () => {
    return (
        <div className="min-h-screen bg-slate-950 text-white">
            {/* Header */}
            <div className="border-b border-slate-800 bg-slate-900/50">
                <div className="max-w-5xl mx-auto px-6 py-16 text-center">
                    <div className="inline-flex items-center gap-2 bg-violet-950/60 border border-violet-700/40 text-violet-300 px-3 py-1 rounded-full text-xs font-medium mb-6">
                        <BookOpen className="w-3 h-3" />
                        Research Paper
                    </div>
                    <h1 className="text-4xl font-extrabold text-white mb-4">
                        AI-Based Early Warning System for<br />
                        <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                            Disease Outbreaks in India
                        </span>
                    </h1>
                    <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
                        A comparative study of machine learning models for predicting Dengue, Malaria, Cholera, and Typhoid
                        outbreaks across Indian states using multi-domain epidemiological data.
                    </p>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-6 py-16 space-y-20">

                {/* Abstract */}
                <section>
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-violet-400" /> Abstract
                    </h2>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-300 leading-relaxed space-y-3 text-sm">
                        <p>
                            Vector-borne and waterborne diseases continue to pose a significant public health burden in India,
                            with Dengue, Malaria, Cholera, and Typhoid accounting for millions of cases annually. Traditional
                            surveillance systems often lack the predictive capability needed for timely intervention.
                        </p>
                        <p>
                            This study proposes an AI-powered multi-disease early warning system that trains 12 machine learning
                            models (3 per disease) using multi-domain epidemiological datasets compiled from official Indian
                            government sources: NVBDCP, IDSP, ICMR, IMD, NFHS-5, and Census 2011. Each model incorporates
                            climate, vector biology, healthcare infrastructure, and socioeconomic features.
                        </p>
                        <p>
                            Results demonstrate that ensemble methods (Random Forest, XGBoost) consistently outperform
                            Logistic Regression across all four diseases, achieving AUC-ROC scores above 0.85. SHAP analysis
                            reveals that vector/pathogen-specific features are the strongest predictors, followed by
                            socioeconomic indicators -- emphasizing that weather features alone are insufficient for accurate
                            outbreak prediction.
                        </p>
                    </div>
                </section>

                {/* Methodology */}
                <section>
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Code className="w-5 h-5 text-violet-400" /> Methodology
                    </h2>
                    <div className="space-y-4">
                        {methodology.map((m, i) => (
                            <div key={i} className="flex gap-5 bg-slate-900 border border-slate-800 rounded-xl p-5">
                                <div className="w-8 h-8 rounded-full bg-violet-900/60 border border-violet-700/50 text-violet-300 font-bold text-sm flex items-center justify-center flex-shrink-0">
                                    {m.step}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white mb-1">{m.title}</h3>
                                    <p className="text-sm text-slate-400">{m.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Datasets */}
                <section>
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Database className="w-5 h-5 text-violet-400" /> Datasets
                    </h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        {datasets.map((ds, i) => (
                            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                                <div className={`inline-block border text-xs font-medium px-2.5 py-1 rounded-lg mb-3 ${colorMap[ds.color]}`}>
                                    {ds.disease}
                                </div>
                                <h3 className="font-semibold text-white mb-1">{ds.name}</h3>
                                <p className="text-xs text-slate-500 mb-3">{ds.source}</p>
                                <div className="flex gap-4 text-xs text-slate-400">
                                    <span> {ds.rows} records</span>
                                    <span> {ds.features} features</span>
                                </div>
                                <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-500 font-mono">{ds.file}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Colab Notebooks */}
                <section>
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Code className="w-5 h-5 text-violet-400" /> Colab Notebooks
                    </h2>
                    <div className="space-y-3">
                        {notebooks.map((nb, i) => (
                            <div key={i} className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-600 transition-colors group">
                                <div className="text-2xl font-extrabold text-slate-700 w-8 flex-shrink-0">{nb.num}</div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="font-medium text-white text-sm">{nb.title}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${nb.tag === 'Training' ? 'bg-violet-900/40 border-violet-700/50 text-violet-300' : 'bg-emerald-900/40 border-emerald-700/50 text-emerald-300'}`}>
                                            {nb.tag}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500">{nb.desc}</p>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors flex-shrink-0" />
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 p-4 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-400">
                         <strong className="text-slate-300">To run:</strong> Upload any notebook to{' '}
                        <a href="https://colab.research.google.com" target="_blank" rel="noreferrer" className="text-violet-400 hover:underline">
                            Google Colab
                        </a>{' '}
                        -> Runtime -> Run all. No setup needed -- all dependencies install automatically.
                    </div>
                </section>

                {/* References */}
                <section>
                    <h2 className="text-2xl font-bold text-white mb-6">References & Data Sources</h2>
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3 text-sm text-slate-400">
                        {[
                            'NVBDCP (2023). Annual Report on Vector Borne Diseases. Ministry of Health & Family Welfare, India.',
                            'IDSP (2023). Integrated Disease Surveillance Programme -- Weekly Outbreak Reports. MoHFW, India.',
                            'ICMR (2022). AMR Surveillance Network Report -- Antibiotic Resistance in S. Typhi. New Delhi.',
                            'NFHS-5 (2021). National Family Health Survey 2019-21. International Institute for Population Sciences.',
                            'IMD (2023). India Monsoon Rainfall & Temperature Datasets. India Meteorological Department.',
                            'Census of India (2011). Population Density & Urban-Rural Classification. Office of the Registrar General.',
                            'FSSAI (2022). Food Safety Compliance Index -- Annual Report. Food Safety & Standards Authority of India.',
                        ].map((ref, i) => (
                            <div key={i} className="flex gap-3">
                                <span className="text-violet-500 flex-shrink-0">[{i + 1}]</span>
                                <span>{ref}</span>
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </div>
    );
};

export default ResearchPage;
