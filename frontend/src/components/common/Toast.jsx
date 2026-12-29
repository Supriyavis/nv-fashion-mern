import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2 } from 'lucide-react';
import { clearToast } from '../../store/slices/uiSlice';

export default function Toast() {
    const dispatch = useDispatch();
    const message = useSelector((s) => s.ui.toastMessage);

    useEffect(() => {
        if (!message) return;
        const t = setTimeout(() => dispatch(clearToast()), 2600);
        return () => clearTimeout(t);
    }, [message, dispatch]);

    if (!message) return null;

    return (
        <div className="fixed bottom-5 right-5 z-50">
            <div className="bg-navy-900 text-white px-4 py-3 rounded-xl shadow-xl border border-navy-700 flex items-center gap-2.5 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 text-coral-400 shrink-0" />
                <span>{message}</span>
            </div>
        </div>
    );
}
