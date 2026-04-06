import React, { useState } from 'react';

export default function CalendarWidget() {
    const today = new Date();
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // High-risk days (simulated outbreak windows)
    const highRiskDays = [18, 19, 20, 21, 22, 25, 26];

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfWeek = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Monday=0

    const prevMonth = () => {
        if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
        else setCurrentMonth(m => m - 1);
    };
    const nextMonth = () => {
        if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
        else setCurrentMonth(m => m + 1);
    };

    const days = [];
    // Previous month padding
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        days.push({ day: prevMonthDays - i, muted: true });
    }
    // Current month
    for (let i = 1; i <= daysInMonth; i++) {
        const isToday = i === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
        const isHighRisk = highRiskDays.includes(i);
        days.push({ day: i, today: isToday, highRisk: isHighRisk });
    }
    // Next month padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
        days.push({ day: i, muted: true });
    }

    return (
        <div style={{ marginBottom: '24px' }}>
            <div className="calendar-header">
                <h3>{monthNames[currentMonth]} {currentYear}</h3>
                <div className="calendar-nav">
                    <button onClick={prevMonth}>‹</button>
                    <button onClick={nextMonth}>›</button>
                </div>
            </div>

            <div className="calendar-grid">
                {dayLabels.map(d => (
                    <div className="calendar-day-label" key={d}>{d}</div>
                ))}
                {days.map((d, idx) => {
                    let cls = 'calendar-day';
                    if (d.muted) cls += ' muted';
                    if (d.today) cls += ' today';
                    if (d.highRisk && !d.muted) cls += ' high-risk';
                    return <div className={cls} key={idx}>{d.day}</div>;
                })}
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '12px', fontSize: '11px', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }}></span>
                    Today
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fee2e2' }}></span>
                    High Risk Window
                </span>
            </div>
        </div>
    );
}
