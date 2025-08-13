import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { marked } from "marked";
import "./App.css";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

export default function App() {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "ai", text: "Hi! **Ask me anything.**" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // Connect once on mount
  useEffect(() => {
    socketRef.current = io(BACKEND, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
    });

    socketRef.current.on("connect", () => {
      setConnected(true);
      setError(null);
      console.log("Socket connected:", socketRef.current.id);
    });

    socketRef.current.on("disconnect", (reason) => {
      setConnected(false);
      console.log("Socket disconnected:", reason);
    });

    socketRef.current.on("connect_error", (err) => {
      setError("Connection error: " + err.message);
      console.error("Socket connect_error", err);
    });

    socketRef.current.on("ai-message-response", (payload) => {
      const text =
        typeof payload === "string"
          ? payload
          : payload?.res ?? payload?.text ?? JSON.stringify(payload);

      setMessages((prev) => [...prev, { sender: "ai", text }]);
      setIsTyping(false);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  // Auto-scroll when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const sendMessage = () => {
    const trimmed = input.trim();
    if (!trimmed || !socketRef.current) return;

    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);
    setInput("");
    setIsTyping(true);
    socketRef.current.emit("ai-message", trimmed);
  };

  const renderMarkdown = (text) => {
    return { __html: marked.parse(text) };
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        AI ChatBot{" "}
        {connected ? (
          <span className="status online">• online</span>
        ) : (
          <span className="status offline">• offline</span>
        )}
      </header>

      <div className="chat-messages" aria-live="polite">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`chat-bubble ${
              m.sender === "user" ? "user-bubble" : "ai-bubble"
            }`}
            dangerouslySetInnerHTML={renderMarkdown(m.text)}
          />
        ))}

        {isTyping && (
          <div className="chat-bubble ai-bubble">
            <i>AI is typing...</i>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={input}
          placeholder={
            connected
              ? "Type your message..."
              : "Waiting for connection..."
          }
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={!connected}
        />
        <button onClick={sendMessage} disabled={!connected || !input.trim()}>
          Send
        </button>
      </div>

      {error && <div className="error">{error}</div>}
    </div>
  );
}
