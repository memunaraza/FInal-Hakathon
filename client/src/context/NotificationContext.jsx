import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import api from "../lib/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const NotificationContext = createContext(null);
export const useNotifications = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);

  const reload = useCallback(async () => {
    try {
      const { data } = await api.get("/notifications", { params: { limit: 10 } });
      setItems(data.data);
      setUnread(data.unreadCount);
    } catch (error) {
      console.error("Could not load notifications:", error);
    }
  }, []);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      setItems([]);
      return undefined;
    }

    reload();
    const timer = window.setInterval(reload, 30000);
    return () => {
      window.clearInterval(timer);
    };
  }, [user?.id, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  const markRead = async (id) => {
    try {
      const { data } = await api.patch(`/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
      setUnread(data.unreadCount);
      toastRef.current.success("Notification marked as read");
    } catch (error) {
      toastRef.current.error(error?.response?.data?.message || "Could not mark notification as read");
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnread(0);
      toastRef.current.success("All notifications marked as read");
    } catch (error) {
      toastRef.current.error(error?.response?.data?.message || "Could not mark notifications as read");
    }
  };

  return (
    <NotificationContext.Provider value={{ unread, items, markRead, markAllRead, reload }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function usePollingRefresh(handler, interval = 20000) {
  const ref = useRef(handler);
  ref.current = handler;

  useEffect(() => {
    const timer = window.setInterval(() => ref.current(), interval);
    return () => window.clearInterval(timer);
  }, [interval]);
}
