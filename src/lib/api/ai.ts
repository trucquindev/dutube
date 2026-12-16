/**
 * AI Chat API endpoints
 * Support guest (via guestSessionToken) và authenticated users (via bearer token)
 */

import { get, post, del, buildQueryString } from './client';

export interface TranscriptSegment {
  id: string;
  sequence: number;
  startTime: number;
  endTime: number;
  content: string;
}

export interface TranscriptResponse {
  id: string;
  videoId: string;
  language: string;
  modelName: string;
  status: string;
  segments: TranscriptSegment[];
  createdAt: string;
  updatedAt: string;
}

export interface SummaryContent {
  overview: string;
  mainPoints: string[];
  importantTopics: string[];
  conclusion: string;
}

export interface SummaryResponse {
  id: string;
  videoId: string;
  language: string;
  modelName: string;
  modelVersion: string;
  summary: SummaryContent;
  createdAt: string;
  updatedAt: string;
}

export interface Citation {
  segmentId: string;
  startTime: number;
  endTime: number;
  text: string;
}

export interface AskResponse {
  answer: string;
  citations: Citation[];
  sessionId: string;
  guestSessionToken?: string;
}

export interface AiChatSession {
  sessionId: string;
  videoId: string;
  userId?: string;
  title?: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  guestSessionToken?: string;
}

export interface AiMessage {
  messageId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  citations?: Array<{
    segmentId: string;
    relevanceScore?: number;
  }>;
}

export interface AiSessionMessagesResponse {
  sessionId: string;
  messages: AiMessage[];
}

/**
 * Lấy transcript video
 * GET /ai/videos/:videoId/transcript
 */
export async function getTranscript(
  videoId: string,
  language?: string,
  token?: string,
  guestSessionToken?: string
): Promise<TranscriptResponse> {
  const qs = buildQueryString({
    language,
  });

  return get<TranscriptResponse>(
    `/ai/videos/${videoId}/transcript${qs}`,
    token,
    guestSessionToken
  );
}

/**
 * Lấy transcript segments
 * GET /ai/videos/:videoId/transcript/segments
 */
export async function getTranscriptSegments(
  videoId: string,
  language?: string,
  token?: string,
  guestSessionToken?: string
): Promise<TranscriptSegment[]> {
  const qs = buildQueryString({
    language,
  });

  return get<TranscriptSegment[]>(
    `/ai/videos/${videoId}/transcript/segments${qs}`,
    token,
    guestSessionToken
  );
}

/**
 * Lấy summary video
 * GET /ai/videos/:videoId/summary
 */
export async function getSummary(
  videoId: string,
  language?: string,
  token?: string,
  guestSessionToken?: string
): Promise<SummaryResponse> {
  const qs = buildQueryString({
    language,
  });

  return get<SummaryResponse>(
    `/ai/videos/${videoId}/summary${qs}`,
    token,
    guestSessionToken
  );
}

/**
 * Hỏi AI về video (tạo session mới hoặc tiếp tục cũ)
 * POST /ai/videos/:videoId/ask
 */
export async function askVideo(
  videoId: string,
  payload: {
    question: string;
    sessionId?: string | null;
  },
  token?: string,
  guestSessionToken?: string
): Promise<AskResponse> {
  return post<AskResponse>(
    `/ai/videos/${videoId}/ask`,
    payload,
    token,
    guestSessionToken
  );
}

/**
 * Tạo AI chat session mới
 * POST /ai/videos/:videoId/chat/sessions
 */
export async function createAiChatSession(
  videoId: string,
  token?: string,
  guestSessionToken?: string
): Promise<AiChatSession> {
  return post<AiChatSession>(
    `/ai/videos/${videoId}/chat/sessions`,
    undefined,
    token,
    guestSessionToken
  );
}

/**
 * Lấy chi tiết AI session
 * GET /ai/chat/sessions/:sessionId
 */
export async function getAiChatSession(
  sessionId: string,
  token?: string,
  guestSessionToken?: string
): Promise<AiChatSession> {
  return get<AiChatSession>(
    `/ai/chat/sessions/${sessionId}`,
    token,
    guestSessionToken
  );
}

/**
 * Lấy lịch sử tin nhắn trong session
 * GET /ai/chat/sessions/:sessionId/messages
 */
export async function getAiSessionMessages(
  sessionId: string,
  token?: string,
  guestSessionToken?: string
): Promise<AiSessionMessagesResponse> {
  return get<AiSessionMessagesResponse>(
    `/ai/chat/sessions/${sessionId}/messages`,
    token,
    guestSessionToken
  );
}

/**
 * Gửi tin nhắn tiếp theo trong session
 * POST /ai/chat/sessions/:sessionId/messages
 */
export async function sendAiMessage(
  sessionId: string,
  payload: {
    content: string;
  },
  token?: string,
  guestSessionToken?: string
): Promise<AskResponse> {
  return post<AskResponse>(
    `/ai/chat/sessions/${sessionId}/messages`,
    payload,
    token,
    guestSessionToken
  );
}

/**
 * Xóa AI session
 * DELETE /ai/chat/sessions/:sessionId
 */
export async function deleteAiChatSession(
  sessionId: string,
  token?: string
): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(
    `/ai/chat/sessions/${sessionId}`,
    token
  );
}
