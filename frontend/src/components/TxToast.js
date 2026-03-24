import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
export default function TxToast() {
    const notifications = useStore((state) => state.notifications);
    const removeNotification = useStore((state) => state.removeNotification);
    return (_jsx("div", { className: "fixed bottom-4 right-4 z-50 space-y-2 pointer-events-none", children: notifications.map((notification) => {
            const icons = {
                success: _jsx(CheckCircle, { size: 20, className: "text-green-400" }),
                error: _jsx(AlertCircle, { size: 20, className: "text-red-400" }),
                info: _jsx(Info, { size: 20, className: "text-blue-400" }),
                warning: _jsx(AlertCircle, { size: 20, className: "text-yellow-400" }),
            };
            const bgClasses = {
                success: 'bg-green-900/20 border-green-700',
                error: 'bg-red-900/20 border-red-700',
                info: 'bg-blue-900/20 border-blue-700',
                warning: 'bg-yellow-900/20 border-yellow-700',
            };
            const textClasses = {
                success: 'text-green-400',
                error: 'text-red-400',
                info: 'text-blue-400',
                warning: 'text-yellow-400',
            };
            return (_jsxs("div", { className: `flex items-center space-x-3 px-4 py-3 rounded-lg border ${bgClasses[notification.type]} pointer-events-auto animate-in slide-in-from-right`, children: [icons[notification.type], _jsx("p", { className: `text-sm font-medium ${textClasses[notification.type]}`, children: notification.message }), _jsx("button", { onClick: () => removeNotification(notification.id), className: `ml-auto ${textClasses[notification.type]} hover:opacity-70 transition-opacity`, children: _jsx(X, { size: 16 }) })] }, notification.id));
        }) }));
}
