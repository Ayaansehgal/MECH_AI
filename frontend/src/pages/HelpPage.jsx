import React from 'react';
import { HelpCircle, BookOpen, Activity, Bell, Shield, ChevronRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';

const faqs = [
    { q: 'How are outbreak predictions generated?', a: 'Our system uses a pre-trained machine learning model that analyzes climate variables (rainfall, temperature, humidity), vegetation indices, population density, and historical case data to estimate outbreak risk for each region.' },
    { q: 'What does the risk score mean?', a: 'The risk score is a percentage (0-100%) indicating the likelihood of a dengue outbreak in the selected region within the configured lead-time window. Scores above 70% are classified as High Risk.' },
    { q: 'How far in advance can the system predict?', a: 'The system can generate forecasts 2, 4, or 6 weeks ahead. Predictions closer in time generally have higher confidence.' },
    { q: 'Who should I contact for support?', a: 'Please contact your regional IT administrator or the public health data support team at support@outbreakiq.health.' },
];

export default function HelpPage() {
    return (
        <div className="max-w-[1600px] mx-auto min-h-screen">
            <PageHeader
                title="Help & Documentation"
                subtitle="Guides and support for the OutbreakIQ system"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center">
                    <div className="w-14 h-14 mx-auto bg-violet-50 rounded-full flex items-center justify-center text-violet-600 mb-4">
                        <Activity size={24} />
                    </div>
                    <h3 className="font-bold text-slate-800 mb-2">Data Collection</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">How climate and case data is gathered and processed.</p>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center">
                    <div className="w-14 h-14 mx-auto bg-amber-50 rounded-full flex items-center justify-center text-amber-600 mb-4">
                        <Shield size={24} />
                    </div>
                    <h3 className="font-bold text-slate-800 mb-2">Risk Models</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">Understanding the AI models and confidence scores.</p>
                </div>
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 text-center">
                    <div className="w-14 h-14 mx-auto bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-4">
                        <Bell size={24} />
                    </div>
                    <h3 className="font-bold text-slate-800 mb-2">Response Protocols</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">Recommended actions for different alert levels.</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden max-w-4xl mx-auto">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <HelpCircle size={20} className="text-violet-600" /> Frequently Asked Questions
                    </h3>
                </div>
                <div className="divide-y divide-slate-100">
                    {faqs.map((faq, idx) => (
                        <details key={idx} className="group p-6">
                            <summary className="flex justify-between items-center font-semibold text-slate-700 cursor-pointer list-none">
                                {faq.q}
                                <ChevronRight size={16} className="text-slate-400 group-open:rotate-90 transition-transform" />
                            </summary>
                            <p className="mt-4 text-sm text-slate-500 leading-relaxed pl-4 border-l-2 border-violet-100">
                                {faq.a}
                            </p>
                        </details>
                    ))}
                </div>
            </div>
        </div>
    );
}
