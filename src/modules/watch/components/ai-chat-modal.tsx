'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, AlertCircle } from 'lucide-react';
import { askVideo, sendAiMessage } from '@/lib/api/ai';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Array<{
    segmentId: string;
    startTime: number;
    endTime: number;
    text: string;
  }>;
}

interface AiChatModalProps {
  isOpen: boolean;
  videoId: string;
  onClose: () => void;
  onSeek?: (time: number) => void;
  token?: string;
}

export function AiChatModal({
  isOpen,
  videoId,
  onClose,
  onSeek,
  token,
}: AiChatModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [guestSessionToken, setGuestSessionToken] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load messages from localStorage on mount
  useEffect(() => {
    if (isOpen) {
      const storageKey = `ai-chat-${videoId}`;
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          setMessages(data.messages || []);
          setSessionId(data.sessionId || '');
          setGuestSessionToken(data.guestSessionToken || '');
        } catch (err) {
          console.error('Failed to load chat history:', err);
        }
      }
    }
  }, [isOpen, videoId]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (isOpen && messages.length > 0) {
      const storageKey = `ai-chat-${videoId}`;
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          messages,
          sessionId,
          guestSessionToken,
        })
      );
    }
  }, [messages, sessionId, guestSessionToken, videoId, isOpen]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);

    // Add user message immediately
    const userMessageId = `user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: userMessageId,
        role: 'user',
        content: userMessage,
      },
    ]);

    try {
      setIsLoading(true);

      let result;

      // First message: use askVideo to create session
      if (!sessionId) {
        result = await askVideo(
          videoId,
          {
            question: userMessage,
            sessionId: null,
          },
          token,
          guestSessionToken
        );

        // Store session and guest token from first response
        if (result.sessionId) {
          setSessionId(result.sessionId);
        }
        if (result.guestSessionToken) {
          setGuestSessionToken(result.guestSessionToken);
        }
      } else {
        // Follow-up messages: use sendAiMessage with session
        result = await sendAiMessage(
          sessionId,
          {
            content: userMessage,
          },
          token,
          guestSessionToken // Send guest token in header
        );
      }

      // Add AI response
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: result.answer,
          citations: result.citations,
        },
      ]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Lỗi khi gửi tin nhắn';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-2xl h-[80vh] sm:h-[600px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Hỏi AI về video này
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X size={24} />
          </button>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <p>Hãy đặt câu hỏi về nội dung video...</p>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-red-500 text-white rounded-br-none'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                
                {/* Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-300 dark:border-gray-600 space-y-1">
                    {msg.citations.map((citation, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSeek?.(citation.startTime)}
                        className={`block text-sm underline ${
                          msg.role === 'user'
                            ? 'text-gray-100 hover:text-white'
                            : 'text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300'
                        }`}
                      >
                        📌 {Math.floor(citation.startTime / 60)}:{String(citation.startTime % 60).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-lg rounded-bl-none px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-100"></div>
                  <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="flex items-gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-400 text-sm">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 dark:border-gray-800 p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Nhập câu hỏi..."
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded-lg flex items-center gap-2 transition-colors"
            >
              <Send size={18} />
              <span className="hidden sm:inline">Gửi</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
