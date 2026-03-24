import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useEffect } from 'react';

export default function TxToast() {
  const notifications = useStore((state) => state.notifications);
  const removeNotification = useStore((state) => state.removeNotification);

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 pointer-events-none">
      {notifications.map((notification) => {
        const icons = {
          success: <CheckCircle size={20} className="text-green-400" />,
          error: <AlertCircle size={20} className="text-red-400" />,
          info: <Info size={20} className="text-blue-400" />,
          warning: <AlertCircle size={20} className="text-yellow-400" />,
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

        return (
          <div
            key={notification.id}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg border ${bgClasses[notification.type]} pointer-events-auto animate-in slide-in-from-right`}
          >
            {icons[notification.type]}
            <p className={`text-sm font-medium ${textClasses[notification.type]}`}>
              {notification.message}
            </p>
            <button
              onClick={() => removeNotification(notification.id)}
              className={`ml-auto ${textClasses[notification.type]} hover:opacity-70 transition-opacity`}
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
