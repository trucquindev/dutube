'use client';

import React, { useState } from 'react';
import { useSummary, useTranscript, useAskVideo, useSendAiMessage } from '@/lib/api/hooks';
import { Loader, MessageCircle, BookOpen, Zap } from 'lucide-react';

interface AiAssistantProps {
  videoId: string;
  onSeek?: (time: number) => void;
  token?: string;
}

type TabType = 'summary' | 'transcript' | 'ask';

export function AiAssistant({ videoId, onSeek, token }: AiAssistantProps) {
  const [activeTab, setActiveTab] = useState<TabType>('summary');
  const [sessionId, setSessionId] = useState<string>('');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    citations?: Array<{ startTime: number; endTime: number; text: string }>;
  }>>([]);

  // AI hooks
  const { data: summaryData, isLoading: summaryLoading } = useSummary(videoId, { token });
  const { data: transcriptData, isLoading: transcriptLoading } = useTranscript(videoId, { token });
  const askVideoMutation = useAskVideo();
  const sendMessageMutation = useSendAiMessage();

  // Initialize session on first ask
  const handleAskQuestion = async () => {
    if (!question.trim()) return;

    try {
      const result = await askVideoMutation.mutateAsync({
        videoId,
        question,
        sessionId: sessionId || undefined,
        token,
      });

      // Set session ID if returned
      if (result.sessionId && !sessionId) {
        setSessionId(result.sessionId);
      }

      // Add user message
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'user',
          content: question,
        },
      ]);

      // Add assistant message
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: result.answer,
          citations: result.citations,
        },
      ]);

      setQuestion('');
    } catch (error) {
      console.error('Error asking question:', error);
    }
  };

  // Handle send message
  const handleSendMessage = async () => {
    if (!question.trim() || !sessionId) return;

    try {
      const result = await sendMessageMutation.mutateAsync({
        sessionId,
        content: question,
        token,
      });

      // Add messages
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'user',
          content: question,
        },
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: result.answer,
          citations: result.citations,
        },
      ]);

      setQuestion('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleCitationClick = (startTime: number) => {
    onSeek?.(startTime);
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex items-center gap-2 flex-1 px-4 py-3 font-semibold text-center transition-colors ${
            activeTab === 'summary'
              ? 'text-red-600 border-b-2 border-red-600 dark:text-red-400 dark:border-red-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span className="hidden sm:inline">AI Summary</span>
        </button>

        <button
          onClick={() => setActiveTab('transcript')}
          className={`flex items-center gap-2 flex-1 px-4 py-3 font-semibold text-center transition-colors ${
            activeTab === 'transcript'
              ? 'text-red-600 border-b-2 border-red-600 dark:text-red-400 dark:border-red-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="hidden sm:inline">Transcript</span>
        </button>

        <button
          onClick={() => setActiveTab('ask')}
          className={`flex items-center gap-2 flex-1 px-4 py-3 font-semibold text-center transition-colors ${
            activeTab === 'ask'
              ? 'text-red-600 border-b-2 border-red-600 dark:text-red-400 dark:border-red-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </div>

      {/* Content */}
      <div className="max-h-96 overflow-y-auto">
        {/* Summary Tab */}
        {activeTab === 'summary' && (
          <div className="p-4 space-y-4">
            {summaryLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : summaryData?.summary ? (
              <div className="space-y-4">
                {/* Overview */}
                {summaryData.summary.overview && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Tổng quan
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      {summaryData.summary.overview}
                    </p>
                  </div>
                )}

                {/* Main Points */}
                {summaryData.summary.mainPoints && summaryData.summary.mainPoints.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Điểm chính
                    </h3>
                    <ul className="space-y-1">
                      {summaryData.summary.mainPoints.map((point, idx) => (
                        <li key={idx} className="text-gray-700 dark:text-gray-300 text-sm flex gap-2">
                          <span className="text-red-500 font-bold">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Important Topics */}
                {summaryData.summary.importantTopics && summaryData.summary.importantTopics.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Chủ đề quan trọng
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {summaryData.summary.importantTopics.map((topic, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200 rounded-full text-sm"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Conclusion */}
                {summaryData.summary.conclusion && (
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      Kết luận
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      {summaryData.summary.conclusion}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>Không có summary</p>
              </div>
            )}
          </div>
        )}

        {/* Transcript Tab */}
        {activeTab === 'transcript' && (
          <div className="p-4 space-y-3">
            {transcriptLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : transcriptData?.segments && transcriptData.segments.length > 0 ? (
              <div className="space-y-3">
                {transcriptData.segments.map((segment) => {
                  // segment có: id, sequence, startTime, endTime, content
                  return (
                    <div
                      key={segment.id}
                      className="p-3 bg-gray-50 dark:bg-gray-800 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                      onClick={() => handleCitationClick(segment.startTime)}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xs font-mono text-red-600 dark:text-red-400 whitespace-nowrap pt-1">
                          {Math.floor(segment.startTime / 60)}:
                          {String(Math.floor(segment.startTime % 60)).padStart(2, '0')}
                        </span>
                        <p className="text-gray-900 dark:text-gray-100 text-sm flex-1">
                          {segment.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <p>Không có transcript</p>
              </div>
            )}
          </div>
        )}

        {/* Ask AI Tab */}
        {activeTab === 'ask' && (
          <div className="p-4 h-80 flex flex-col">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-3 mb-4">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Hỏi AI về nội dung video</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                        msg.role === 'user'
                          ? 'bg-red-600 text-white rounded-br-none'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-none'
                      }`}
                    >
                      <p>{msg.content}</p>
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="mt-2 space-y-1 text-xs opacity-80">
                          {msg.citations.map((citation, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleCitationClick(citation.startTime)}
                              className={`block w-full text-left hover:underline ${
                                msg.role === 'user' ? 'hover:text-gray-100' : ''
                              }`}
                            >
                              📍 {citation.text.substring(0, 50)}...
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (sessionId) {
                      handleSendMessage();
                    } else {
                      handleAskQuestion();
                    }
                  }
                }}
                placeholder="Hỏi AI..."
                className="flex-1 px-3 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <button
                onClick={sessionId ? handleSendMessage : handleAskQuestion}
                disabled={
                  !question.trim() ||
                  askVideoMutation.isPending ||
                  sendMessageMutation.isPending
                }
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded font-semibold text-sm transition-colors"
              >
                {askVideoMutation.isPending || sendMessageMutation.isPending ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  'Gửi'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
