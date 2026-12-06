import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "./AuthContext";
import { getAccessToken, onAccessTokenChange } from "../services/api";
import { connectSocket, disconnectSocket } from "../services/socket";
import { notificationsAPI } from "../services/endpoints";

const RealtimeContext = createContext(null);
export const useRealtime = () => useContext(RealtimeContext);

export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [lastBookingEvent, setLastBookingEvent] = useState(null);
  const [lastJobEvent, setLastJobEvent] = useState(null);
  const [lastApplicationEvent, setLastApplicationEvent] = useState(null);
  const socketRef = useRef(null);

  const pushToast = useCallback((toast) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await notificationsAPI.list({ limit: 20 });
      setNotifications(data.data || []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // silent fallback
    }
  }, [user]);

  const markRead = useCallback(async (id) => {
    const { data } = await notificationsAPI.markRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
    setUnreadCount(data.unreadCount ?? 0);
  }, []);

  const markAllRead = useCallback(async () => {
    await notificationsAPI.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, []);

  useEffect(() => {
    if (!user) {
      disconnectSocket();
      setConnected(false);
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    fetchNotifications();

    const setupSocket = (token) => {
      if (!token) return;
      const socket = connectSocket(token);
      if (!socket) return;
      socketRef.current = socket;

      socket.off("connect");
      socket.off("disconnect");
      socket.off("notification:new");
      socket.off("notification:unread");
      socket.off("booking:updated");
      socket.off("job:new");
      socket.off("provider:application");

      socket.on("connect", () => setConnected(true));
      socket.on("disconnect", () => {
        setConnected(false);
        // REST fallback sync on disconnect/reconnect
        fetchNotifications();
      });

      socket.on("notification:new", ({ notification, unreadCount: count }) => {
        setNotifications((prev) => {
          if (prev.some((n) => n._id === notification._id)) return prev;
          return [notification, ...prev].slice(0, 30);
        });
        if (typeof count === "number") setUnreadCount(count);
        pushToast({
          title: notification.title,
          message: notification.message,
          type: notification.type,
        });
      });

      socket.on("notification:unread", ({ unreadCount: count }) => {
        if (typeof count === "number") setUnreadCount(count);
      });

      socket.on("booking:updated", (payload) => {
        setLastBookingEvent({ ...payload, _ts: Date.now() });
      });

      socket.on("job:new", (payload) => {
        setLastJobEvent({ ...payload, _ts: Date.now() });
      });

      socket.on("provider:application", (payload) => {
        setLastApplicationEvent({ ...payload, _ts: Date.now() });
      });
    };

    setupSocket(getAccessToken());
    const unsubToken = onAccessTokenChange((newToken) => {
      if (newToken) setupSocket(newToken);
    });

    return () => {
      unsubToken();
      disconnectSocket();
    };
  }, [user, fetchNotifications, pushToast]);

  return (
    <RealtimeContext.Provider
      value={{
        connected,
        notifications,
        unreadCount,
        toasts,
        lastBookingEvent,
        lastJobEvent,
        lastApplicationEvent,
        fetchNotifications,
        markRead,
        markAllRead,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}
