import { ApiError } from './client';

export interface PublicImageUpload { key: string; url: string; uploadUrl: string; expiresAt: string; method: 'PUT'; headers: Record<string, string>; }

export async function putPublicImage(upload: PublicImageUpload, file: File, kind: 'thumbnail' | 'banner' | 'avatar'): Promise<void> {
  let response: Response;
  try {
    response = await fetch(upload.uploadUrl, { method: upload.method, headers: upload.headers, body: file, credentials: 'omit' });
  } catch (error) {
    if (error instanceof TypeError) throw new ApiError(0, `${kind.toUpperCase()}_CORS_ERROR`, `Could not reach R2 from the browser. Check that the public R2 bucket CORS policy allows this frontend origin and PUT requests for the ${kind}.`);
    throw error;
  }
  if (!response.ok) throw new ApiError(response.status, `${kind.toUpperCase()}_UPLOAD_FAILED`, response.status === 403 ? `R2 refused the ${kind} upload (403). Check the public bucket CORS policy and R2 object-write permissions.` : `${kind === 'banner' ? 'Banner' : kind === 'avatar' ? 'Avatar' : 'Thumbnail'} upload failed (${response.status}). Please try again.`);
}
