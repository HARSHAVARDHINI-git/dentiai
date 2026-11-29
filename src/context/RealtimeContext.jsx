import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';

const RealtimeContext = createContext();

export const RealtimeProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastSlotUpdate, setLastSlotUpdate] = useState(null);
  const [dashboardSignal, setDashboardSignal] = useState(0);
  const [activeToasts, setActiveToasts] = useState([]);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Play gentle notification sound
  const playAlertSound = useCallback(() => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {
      // AudioContext may be restricted by browser policy before user interaction
    }
  }, []);

  // Show a toast banner
  const triggerToast = useCallback((toast) => {
    const id = Date.now() + Math.random();
    const newToast = { id, ...toast };
    setActiveToasts(prev => [newToast, ...prev].slice(0, 4));
    playAlertSound();

    setTimeout(() => {
      setActiveToasts(prev => prev.filter(t => t.id !== id));
    }, 6000);
  }, [playAlertSound]);

  const dismissToast = (id) => {
    setActiveToasts(prev => prev.filter(t => t.id !== id));
  };

  // Initial fetch of unread notifications from API
  const fetchNotifications = useCallback(async () => {
    if (!token || token === 'demo-local-token') return;
    try {
      const res = await fetch('/api/notifications/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unread_count || 0);
        }
      }
    } catch (e) {
      // API fallback
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchNotifications();
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [token, fetchNotifications]);

  // Connect WebSocket
  useEffect(() => {
    // Only connect if user is authenticated or wants live appointment updates
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Use the same origin; Vite/reverse proxies forward /ws to the ASGI server.
    const host = window.location.host;
    let wsUrl = `${protocol}//${host}/ws/notifications/`;
    if (token && token !== 'demo-local-token') {
      wsUrl += `?token=${token}`;
    }

    let socket;
    let isCancelled = false;

    const connect = () => {
      try {
        socket = new WebSocket(wsUrl);
        wsRef.current = socket;

        socket.onopen = () => {
          if (!isCancelled) {
            setIsConnected(true);
          }
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.type === 'user_notification' || data.type === 'notification') {
              const notif = data.notification || data;
              setNotifications(prev => [notif, ...prev]);
              setUnreadCount(prev => prev + 1);
              triggerToast({
                title: notif.title || 'Platform Notification',
                message: notif.message,
                type: notif.notification_type || 'info',
                link: notif.link
              });
            }

            if (data.type === 'slot_update') {
              setLastSlotUpdate({
                doctor_id: data.doctor_id,
                date: data.date,
                time_slot: data.time_slot || data.slot,
                is_available: data.is_available,
                timestamp: Date.now()
              });
            }

            if (data.type === 'dashboard_update') {
              setDashboardSignal(prev => prev + 1);
              const eventName = data.event || data.event_type;
              const eventData = data.booking || data.data || {};
              if (eventName === 'new_appointment') {
                triggerToast({
                  title: 'New Appointment Booked',
                  message: `Consultation booked by ${eventData.patient_name || 'Patient'}`,
                  type: 'appointment',
                  link: '/dashboard/doctor'
                });
              } else if (eventName === 'doctor_verified') {
                triggerToast({
                  title: 'Account Verified!',
                  message: 'Your doctor profile has been approved by administration.',
                  type: 'success',
                  link: '/dashboard/doctor'
                });
              }
            }

            if (data.type === 'new_doctor_registration') {
              setDashboardSignal(prev => prev + 1);
              triggerToast({
                title: 'New Doctor Application',
                message: `${data.name} (${data.specialization}) requested verification.`,
                type: 'admin',
                link: '/admin'
              });
            }
          } catch (err) {
            console.error('[Realtime WS JSON Parse Error]', err);
          }
        };

        socket.onclose = () => {
          if (!isCancelled) {
            setIsConnected(false);
            // Reconnect after 4s
            reconnectTimeoutRef.current = setTimeout(connect, 4000);
          }
        };

        socket.onerror = () => {
          if (!isCancelled) {
            setIsConnected(false);
          }
        };
      } catch (err) {
        setIsConnected(false);
      }
    };

    connect();

    return () => {
      isCancelled = true;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [token, triggerToast]);

  const markAllAsRead = async () => {
    setUnreadCount(0);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    if (token && token !== 'demo-local-token') {
      try {
        await fetch('/api/notifications/mark-read/', {
          method: 'POST',
          headers: {
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (e) {
        /* ignore */
      }
    }
  };

  return (
    <RealtimeContext.Provider
      value={{
        isConnected,
        notifications,
        unreadCount,
        lastSlotUpdate,
        dashboardSignal,
        markAllAsRead,
        triggerToast,
        fetchNotifications
      }}
    >
      {children}

      {/* Real-time In-App Notification Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        {activeToasts.map(toast => (
          <div
            key={toast.id}
            className="pointer-events-auto bg-slate-900/95 backdrop-blur-md border border-teal-500/40 text-white rounded-2xl p-4 shadow-2xl shadow-teal-900/20 flex items-start gap-3 transform transition-all duration-300 animate-slide-up"
          >
            <div className="text-2xl flex-shrink-0">
              {toast.type === 'success' ? '✅' :
               toast.type === 'appointment' ? '🗓️' :
               toast.type === 'prescription' ? '💊' :
               toast.type === 'alert' ? '⚠️' :
               toast.type === 'admin' ? '🛡️' : '🔔'}
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="font-semibold text-sm text-teal-300 truncate">{toast.title}</h5>
              <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">{toast.message}</p>
              {toast.link && (
                <a
                  href={toast.link}
                  className="inline-block mt-2 text-xs font-medium text-teal-400 hover:text-teal-200 underline"
                >
                  View Details &rarr;
                </a>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white text-xs p-1 rounded-lg"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (!context) {
    return {
      isConnected: false,
      notifications: [],
      unreadCount: 0,
      lastSlotUpdate: null,
      dashboardSignal: 0,
      markAllAsRead: () => {},
      triggerToast: () => {},
      fetchNotifications: () => {}
    };
  }
  return context;
};
