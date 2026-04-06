import React, { useState } from 'react';
import { Save, Bell, MapPin, Clock, Sliders } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';

const ALL_REGIONS = ['Mumbai', 'Bangalore', 'Delhi', 'Chennai', 'Kolkata', 'Pune', 'Noida', 'Hyderabad'];

export default function SettingsPage() {
    const [settings, setSettings] = useState({
        highThreshold: 70, mediumThreshold: 30, leadTimeWeeks: 4,
        selectedRegions: ['Mumbai', 'Bangalore', 'Delhi', 'Chennai'],
        emailAlerts: true, smsAlerts: false, dashboardRefresh: 15,
    });
    const [saved, setSaved] = useState(false);

    const update = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setSaved(false);
    };

    const toggleRegion = (region) => {
        setSettings(prev => ({
            ...prev, selectedRegions: prev.selectedRegions.includes(region)
                ? prev.selectedRegions.filter(r => r !== region)
                : [...prev.selectedRegions, region],
        }));
        setSaved(false);
    };

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="max-w-[1600px] mx-auto min-h-screen">
            <PageHeader
                title="Settings"
                subtitle="System configuration and preferences"
                actions={
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-lg shadow-sm transition-all active:scale-95 flex items-center gap-2"
                    >
                        <Save size={16} /> {saved ? 'Changes Saved' : 'Save Changes'}
                    </button>
                }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl">
                {/* Thresholds */}
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg">
                        <Sliders size={20} className="text-violet-600" /> Risk Thresholds
                    </h3>
                    <div className="space-y-8">
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-semibold text-slate-700">High Risk Threshold</label>
                                <span className="text-sm font-bold text-red-600">{settings.highThreshold}%</span>
                            </div>
                            <input
                                type="range" min={50} max={90}
                                value={settings.highThreshold}
                                onChange={e => update('highThreshold', Number(e.target.value))}
                                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-600"
                            />
                        </div>
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-semibold text-slate-700">Medium Risk Threshold</label>
                                <span className="text-sm font-bold text-amber-600">{settings.mediumThreshold}%</span>
                            </div>
                            <input
                                type="range" min={10} max={50}
                                value={settings.mediumThreshold}
                                onChange={e => update('mediumThreshold', Number(e.target.value))}
                                className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-600"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Default Forecast Lead Time</label>
                            <select
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                value={settings.leadTimeWeeks}
                                onChange={e => update('leadTimeWeeks', Number(e.target.value))}
                            >
                                <option value={2}>2 weeks ahead</option>
                                <option value={4}>4 weeks ahead</option>
                                <option value={6}>6 weeks ahead</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Regions */}
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg">
                        <MapPin size={20} className="text-violet-600" /> Monitored Regions
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        {ALL_REGIONS.map(region => (
                            <label
                                key={region}
                                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${settings.selectedRegions.includes(region)
                                        ? 'bg-violet-50 border-violet-200 text-violet-700'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-violet-200'
                                    }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={settings.selectedRegions.includes(region)}
                                    onChange={() => toggleRegion(region)}
                                    className="w-4 h-4 text-violet-600 rounded focus:ring-violet-500 accent-violet-600"
                                />
                                <span className="text-sm font-medium">{region}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Notifications */}
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2 text-lg">
                        <Bell size={20} className="text-violet-600" /> Notification Channels
                    </h3>
                    <div className="space-y-4">
                        <label className="flex items-center justify-between p-4 rounded-lg bg-slate-50 border border-slate-100">
                            <span className="text-sm font-medium text-slate-700">Email Alerts</span>
                            <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out">
                                <input
                                    type="checkbox"
                                    checked={settings.emailAlerts}
                                    onChange={e => update('emailAlerts', e.target.checked)}
                                    className="absolute opacity-0 w-0 h-0"
                                />
                                <span className={`block w-full h-full rounded-full shadow-inner transition-colors duration-200 ${settings.emailAlerts ? 'bg-violet-600' : 'bg-slate-300'}`}></span>
                                <span className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${settings.emailAlerts ? 'transform translate-x-6' : ''}`}></span>
                            </div>
                        </label>
                        <label className="flex items-center justify-between p-4 rounded-lg bg-slate-50 border border-slate-100">
                            <span className="text-sm font-medium text-slate-700">SMS Alerts</span>
                            <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out">
                                <input
                                    type="checkbox"
                                    checked={settings.smsAlerts}
                                    onChange={e => update('smsAlerts', e.target.checked)}
                                    className="absolute opacity-0 w-0 h-0"
                                />
                                <span className={`block w-full h-full rounded-full shadow-inner transition-colors duration-200 ${settings.smsAlerts ? 'bg-violet-600' : 'bg-slate-300'}`}></span>
                                <span className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${settings.smsAlerts ? 'transform translate-x-6' : ''}`}></span>
                            </div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
