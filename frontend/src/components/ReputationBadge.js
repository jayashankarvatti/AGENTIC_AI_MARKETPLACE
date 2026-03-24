import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Star } from 'lucide-react';
export default function ReputationBadge({ score, reviewCount, size = 'md', }) {
    const sizeClasses = {
        sm: 'text-xs px-2 py-1',
        md: 'text-sm px-3 py-2',
        lg: 'text-base px-4 py-3',
    };
    const barWidth = (score / 5) * 100;
    return (_jsxs("div", { className: `bg-dark-light border border-gray-700 rounded-lg ${sizeClasses[size]}`, children: [_jsxs("div", { className: "flex items-center space-x-2 mb-2", children: [_jsxs("div", { className: "flex items-center space-x-1", children: [_jsx(Star, { size: 16, className: "text-algo-teal fill-algo-teal" }), _jsx("span", { className: "text-white font-semibold", children: score.toFixed(1) })] }), _jsxs("span", { className: "text-gray-500", children: ["(", reviewCount, " reviews)"] })] }), _jsx("div", { className: "w-full bg-gray-800 rounded-full h-2", children: _jsx("div", { className: "bg-gradient-to-r from-algo-teal to-algo-green h-2 rounded-full transition-all", style: { width: `${barWidth}%` } }) })] }));
}
