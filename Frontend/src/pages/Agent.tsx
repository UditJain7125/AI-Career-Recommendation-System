import {
  useEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import UserAvatar from "../components/UserAvatar";
import { SparklesIcon, SendIcon, ArrowRightIcon } from "../components/Icons";
import { API_BASE_URL } from "./config";

interface Message {
  role: "user" | "assistant";
  content: string;
}

function Agent() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your AI Career Intelligence Assistant. Ask me anything about your career compatibility results, required skills, interview prep, or educational roadmaps.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Reference to the bottom of the chat
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Automatically scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (question?: string) => {
    const message = (question ?? input).trim();

    if (!message || loading) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    const userMessage: Message = {
      role: "user",
      content: message,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/agent/chat`,
        {
          message: message,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const assistantMessage: Message = {
        role: "assistant",
        content: response.data.message,
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      console.error("Agent error:", error);

      const errorMessage: Message = {
        role: "assistant",
        content:
          "I encountered an issue processing your query right now. Please ensure your backend connection is active and try again.",
      };

      setMessages((previous) => [...previous, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  };

  const suggestedQuestions = [
    "What are my highest matching careers and why?",
    "What technical skills should I prioritize improving first?",
    "Generate a 6-month roadmap for my top recommended role.",
    "How does my academic background align with the market?",
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Area */}
      <div className="dashboard-main">
        {/* Topbar */}
        <Topbar />

        {/* Main Content */}
        <main className="dashboard-content">
          {/* Agent Header */}
          <section className="agent-header">
            <div>
              <div className="agent-label">
                <span className="live-status-dot" />
                <span>AI CAREER COPILOT</span>
              </div>

              <h1>Career Guidance Assistant</h1>

              <p>
                Inquire about your assessment outcomes, skill gaps, industry requirements,
                and personalized learning milestones.
              </p>
            </div>
          </section>

          {/* Suggested Questions */}
          <section className="agent-suggestions">
            <p className="agent-suggestions-title">RECOMMENDED PROMPTS</p>

            <div className="agent-suggestion-list">
              {suggestedQuestions.map((question) => (
                <button
                  key={question}
                  className="agent-suggestion-button"
                  onClick={() => sendMessage(question)}
                  disabled={loading}
                >
                  <span>{question}</span>
                  <ArrowRightIcon size={14} className="suggestion-arrow" />
                </button>
              ))}
            </div>
          </section>

          {/* Chat Container */}
          <section className="agent-chat-container">
            {/* Messages */}
            <div className="agent-messages">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`agent-message ${
                    message.role === "user"
                      ? "agent-user-message"
                      : "agent-assistant-message"
                  }`}
                >
                  <div className="agent-message-header">
                    {message.role === "assistant" ? (
                      <div className="agent-bot-icon">
                        <SparklesIcon size={15} />
                      </div>
                    ) : (
                      <UserAvatar name="You" size="sm" className="agent-user-avatar" />
                    )}
                    <span className="agent-message-author">
                      {message.role === "user" ? "You" : "Career Copilot"}
                    </span>
                  </div>

                  <div className="agent-message-content">
                    {message.content}
                  </div>
                </div>
              ))}

              {/* Loading Indicator */}
              {loading && (
                <div className="agent-message agent-assistant-message">
                  <div className="agent-message-header">
                    <div className="agent-bot-icon">
                      <SparklesIcon size={15} />
                    </div>
                    <span className="agent-message-author">Career Copilot</span>
                  </div>
                  <div className="agent-message-content agent-typing-pulse">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                </div>
              )}

              {/* Scroll Target */}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="agent-input-container">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about careers, skill roadmaps, or assessment results..."
                disabled={loading}
              />

              <button
                className="agent-send-button"
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                aria-label="Send query"
              >
                <SendIcon size={16} />
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Agent;
