import { NavLink } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../utils/format';

export default function CategoryNav() {
    return (
        <nav className="bg-white border-b border-slate-200 shadow-2xs">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-2.5">
                    <NavLink
                        to="/shop"
                        className={({ isActive }) =>
                            `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                                isActive
                                    ? 'bg-navy-900 text-white'
                                    : 'bg-navy-50 text-navy-800 hover:bg-navy-100'
                            }`
                        }
                    >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        <span>All Shop</span>
                    </NavLink>

                    {PRODUCT_CATEGORIES.map((cat) => (
                        <NavLink
                            key={cat}
                            to={`/category/${encodeURIComponent(cat)}`}
                            className={({ isActive }) =>
                                `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                                    isActive
                                        ? 'bg-navy-800 text-white shadow-xs'
                                        : 'text-slate-700 hover:bg-navy-50 hover:text-navy-800'
                                }`
                            }
                        >
                            {cat}
                        </NavLink>
                    ))}
                </div>
            </div>
        </nav>
    );
}
