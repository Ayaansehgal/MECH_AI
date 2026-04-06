import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto min-w-0">
                <div className="px-8 py-8 md:px-12 md:py-10">
                    {children || <Outlet />}
                </div>
            </main>
        </div>
    );
}
