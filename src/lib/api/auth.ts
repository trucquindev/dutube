/**
 * Auth API endpoints
 * Note: Frontend sử dụng Clerk cho auth management
 * Các endpoint này chỉ cho refresh token và lấy current user info từ backend
 */

import { post, get, patch, buildQueryString } from './client';
import { saveSession } from './session';
import { putPublicImage, type PublicImageUpload } from './public-image';

export interface User {
  id: string;
  email: string;
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  role: 'user' | 'admin';
  status: 'active' | 'suspended' | 'deleted';
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface MeResponse {
  user: User;
}

export interface UsersListResponse {
  items: User[];
  page: number;
  limit: number;
  total: number;
}

/**
 * Đăng ký tài khoản
 * POST /auth/register
 */
export async function register(payload: {
  email: string;
  username: string;
  password: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
}): Promise<AuthResponse> {
  const session = await post<AuthResponse>(`/auth/register`, payload);
  saveSession(session);
  return session;
}

/**
 * Đăng nhập
 * POST /auth/login
 */
export async function login(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const session = await post<AuthResponse>(`/auth/login`, payload);
  saveSession(session);
  return session;
}

/**
 * Làm mới token
 * POST /auth/refresh
 */
export async function refreshToken(refreshToken: string): Promise<AuthResponse> {
  return post<AuthResponse>(`/auth/refresh`, { refresh_token: refreshToken });
}

/**
 * Lấy thông tin user hiện tại
 * GET /auth/me
 */
export async function getMe(token: string): Promise<MeResponse> {
  return get<MeResponse>(`/auth/me`, token);
}

export interface ProfilePayload { username?: string; full_name?: string | null; bio?: string | null; avatar_url?: string | null; }
export interface AvatarUpload extends PublicImageUpload { avatarUrl: string; }
export const updateProfile = (payload: ProfilePayload, token: string) => patch<MeResponse>('/users/user/me', payload, token);
export const initAvatar = (mimeType: string, fileSize: number, token: string) => post<AvatarUpload>('/users/me/avatar/upload', { mimeType, fileSize }, token);
export const completeAvatar = (key: string, mimeType: string, fileSize: number, token: string) => post<MeResponse>('/users/me/avatar/complete', { key, mimeType, fileSize }, token);
export const putAvatar = (upload: AvatarUpload, file: File) => putPublicImage(upload, file, 'avatar');

/**
 * Lấy thông tin user theo ID
 * GET /users/:id
 */
export async function getUser(userId: string, token?: string): Promise<User> {
  return get<User>(`/users/${userId}`, token);
}

/**
 * Lấy danh sách users
 * GET /users
 */
export async function getUsers(
  token: string,
  options?: {
    page?: number;
    limit?: number;
    search?: string;
  }
): Promise<UsersListResponse> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
    search: options?.search,
  });

  return get<UsersListResponse>(`/users${qs}`, token);
}
