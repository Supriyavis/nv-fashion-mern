import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'success') => {
        const id = Date.now() + Math.random();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3500);
    }, []);

    const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none no-print">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
                            t.type === 'error'
                                ? 'bg-white border-danger text-danger'
                                : t.type === 'info'
                                ? 'bg-navy border-navy text-white'
                                : 'bg-white border-success text-charcoal'
                        }`}
                    >
                        {t.type === 'error' ? (
                            <AlertCircle className="w-4 h-4 shrink-0 text-danger" />
                        ) : t.type === 'info' ? (
                            <Info className="w-4 h-4 shrink-0 text-gold" />
                        ) : (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-success" />
                        )}
                        <span className="flex-1 text-xs sm:text-sm">{t.message}</span>
                        <button
                            onClick={() => removeToast(t.id)}
                            className="p-1 opacity-60 hover:opacity-100"
                            aria-label="Close notification"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
}
