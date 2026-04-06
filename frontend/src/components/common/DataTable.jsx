import React from 'react';

export default function DataTable({ columns, data, keyField = 'id', onRowClick, emptyMessage = "No data available" }) {
    if (!data || data.length === 0) {
        return (
            <div className="p-8 text-center text-slate-500 text-sm bg-white rounded-xl border border-slate-200">
                {emptyMessage}
            </div>
        );
    }

    return (
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
            <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-xs tracking-wider">
                    <tr>
                        {columns.map((col, idx) => (
                            <th key={idx} className={`px-6 py-3 whitespace-nowrap ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {data.map((row, rowIdx) => (
                        <tr
                            key={row[keyField] || rowIdx}
                            className={`hover:bg-slate-50 transition-colors ${onRowClick ? 'cursor-pointer' : ''} ${rowIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`} // Zebra striping
                            onClick={() => onRowClick && onRowClick(row)}
                        >
                            {columns.map((col, colIdx) => (
                                <td key={colIdx} className={`px-6 py-4 whitespace-nowrap text-slate-700 ${col.align === 'right' ? 'text-right' : 'text-left'} ${col.className || ''}`}>
                                    {col.render ? col.render(row) : row[col.field]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
