import { io } from "socket.io-client";
import { API_BASE_URL, getAccessToken } from "./api";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || API_BASE_URL.replace(/\/api\/?$/, "");

let socketInstance = null;

export function connectSocket(token = getAccessToken()) {
  if (!token) return null;

  if (socketInstance) {
    // If token changed (e.g. after 15m refresh), reconnect with fresh JWT handshake
    if (socketInstance.auth?.token === token && socketInstance.connected) {
      return socketInstance;
    }
    socketInstance.disconnect();
    socketInstance = null;
  }

  socketInstance = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1500,
  });

  return socketInstance;
}

export function getSocket() {
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }
}
