import { useEffect, useRef, useCallback, useState } from "react";
import { io, Socket } from "socket.io-client";

interface ChatMessage {
  sender: "customer" | "agent" | "support";
  senderName: string;
  text: string;
  createdAt: string | Date;
}

interface UseSocketOptions {
  sessionId: string;
  role: "agent" | "customer";
  onMessage?: (sessionId: string, message: ChatMessage) => void;
  onNewMessageForAgent?: (sessionId: string, message: ChatMessage, unreadCount: number) => void;
  onTyping?: (sessionId: string, sender: string) => void;
  onRead?: (sessionId: string) => void;
}

export function useSocket(options: UseSocketOptions) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  const {
    sessionId,
    role,
    onMessage,
    onNewMessageForAgent,
    onTyping,
    onRead,
  } = options;

  useEffect(() => {
    const socket = io(window.location.origin, {
      path: "/api/socket.io",
      query: { sessionId, role },
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("chat:message", (data: { sessionId: string; message: ChatMessage }) => {
      onMessage?.(data.sessionId, data.message);
    });

    socket.on("chat:new_message", (data: {
      sessionId: string;
      message: ChatMessage;
      unreadCount: number;
    }) => {
      onNewMessageForAgent?.(data.sessionId, data.message, data.unreadCount);
    });

    socket.on("chat:typing", (data: { sessionId: string; sender: string }) => {
      onTyping?.(data.sessionId, data.sender);
    });

    socket.on("chat:read", (data: { sessionId: string }) => {
      onRead?.(data.sessionId);
    });

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, role]);

  const sendMessage = useCallback(
    (text: string, senderName?: string) => {
      if (!socketRef.current?.connected) return;
      socketRef.current.emit("chat:message", {
        sessionId,
        text,
        sender: role === "agent" ? "agent" : "customer",
        senderName,
      });
    },
    [sessionId, role]
  );

  const sendTyping = useCallback(
    (sender: string) => {
      socketRef.current?.emit("chat:typing", { sessionId, sender });
    },
    [sessionId]
  );

  const markRead = useCallback(() => {
    socketRef.current?.emit("chat:read", { sessionId });
  }, [sessionId]);

  return { connected, sendMessage, sendTyping, markRead };
}
