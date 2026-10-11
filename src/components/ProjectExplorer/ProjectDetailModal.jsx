'use client';
import { useEffect } from 'react';
import { ArrowRight, Banknote, Calendar, Landmark, MapPin, Tag, Wallet, X } from 'lucide-react';
import { formatMoney } from '@/lib/formatMoney';
import { REGION_BY_KEY } from '@/lib/africaRegions';
import { sectorLabel } from './ProjectFilters';

/* Everything known about one project, opened from the project list */
export default function ProjectDetailModal({ project, countryCount, onShowCountry, onClose }) {
    // Close on Escape and stop the page behind from scrolling
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    const region = REGION_BY_KEY[project.region];
    const ongoing = project.status === 'Ongoing';
    const facts = [
        { icon: Banknote, label: 'Amount', value: project.amount > 0 ? formatMoney(project.amount) : 'Not stated' },
        { icon: Calendar, label: 'Period', value: project.period ?? 'Not stated' },
        { icon: Landmark, label: project.funders.length > 1 ? 'Funders' : 'Funder', value: project.funders.join(', ') || 'Not stated' },
        { icon: Wallet, label: 'Instrument', value: project.instrument ?? 'Not stated' },
    ];

    return (
        <div
            className="fixed inset-0 z-[1100] bg-gray-900/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-6"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
        >
            <div
                className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-5 sm:px-7 pt-5 sm:pt-6">
                    <div className="flex items-start justify-between gap-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            <Tag className="w-3 h-3" /> {sectorLabel(project.sector)}
                        </span>
                        <button onClick={onClose} className="p-2 -mr-2 -mt-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100" aria-label="Close">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <h3 className="mt-3 text-xl font-bold text-gray-900 leading-snug">{project.title}</h3>
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="font-semibold text-gray-900">{project.countryLabel}</span>
                        </span>
                        {region && (
                            <span className="inline-flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: region.dot }} />
                                {region.key}
                            </span>
                        )}
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${ongoing ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${ongoing ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                            {ongoing ? 'Under implementation' : 'Approved'}
                        </span>
                    </p>
                </div>

                <dl className="grid grid-cols-2 gap-3 px-5 sm:px-7 py-5">
                    {facts.map(({ icon: Icon, label, value }) => (
                        <div key={label} className="rounded-xl bg-gray-50 px-4 py-3">
                            <dt className="flex items-center gap-1.5 text-xs text-gray-500"><Icon className="w-3.5 h-3.5" />{label}</dt>
                            <dd className="mt-1 text-sm font-semibold text-gray-900 leading-snug">{value}</dd>
                        </div>
                    ))}
                </dl>

                {onShowCountry && countryCount > 1 && (
                    <div className="px-5 sm:px-7 py-4 border-t border-gray-100 bg-gray-50/60 sm:rounded-b-2xl">
                        <button
                            onClick={onShowCountry}
                            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#0d9c5a] hover:text-emerald-800"
                        >
                            See all {countryCount} projects in {project.countryLabel}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
