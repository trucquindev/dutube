/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Film, Globe2, ImagePlus, LockKeyhole, Upload, X } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { completeVideoUpload, getMyChannels, getVideoProcessingStatus, initVideoUpload, putVideoFile, putVideoThumbnail, type VideoUpload } from '@/lib/api';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { defaultVideoTitle, imageMime, uploadProgress, validateUpload, videoMime } from '../upload-data';
import { validateThumbnail } from '../edit-data';

const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-blue-500';
const card = 'rounded-xl border bg-card p-5';

export function UploadVideoPage() {
  const { token } = useAuthToken();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'public'>('private');
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState<VideoUpload | null>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [thumbnailProgress, setThumbnailProgress] = useState<number>();
  const [completed, setCompleted] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const channels = useQuery({ queryKey: ['studio-channels', token], queryFn: () => getMyChannels(token!), enabled: Boolean(token), retry: false });
  const channel = channels.data?.find(item => item.id === selectedChannel) ?? channels.data?.[0];
  const status = useQuery({ queryKey: ['studio-upload-status', completed, token], queryFn: () => getVideoProcessingStatus(completed!, token!), enabled: Boolean(completed && token), retry: false, refetchInterval: current => current.state.data?.processing_status === 'processing' || current.state.data?.processing_status === 'pending' ? 5000 : false });
  useEffect(() => { if (!thumbnail) { setPreview(undefined); return; } const url = URL.createObjectURL(thumbnail); setPreview(url); return () => URL.revokeObjectURL(url); }, [thumbnail]);
  const chooseVideo = (selected?: File) => {
    if (!selected) return;
    const validation = validateUpload(selected, 'Video', '');
    if (validation) { setError(validation); return; }
    setFile(selected); setTitle(defaultVideoTitle(selected.name)); setError(null);
  };
  const chooseThumbnail = (selected?: File) => {
    if (!selected) return;
    const mime = imageMime(selected);
    if (!mime) { setError('Choose a JPEG, PNG, WebP or GIF image.'); return; }
    const normalized = selected.type === mime ? selected : new File([selected], selected.name, { type: mime });
    const validation = validateThumbnail(normalized);
    if (validation) { setError(validation); return; }
    setThumbnail(normalized); setError(null);
  };
  const upload = useMutation({ mutationFn: async () => {
    const validation = validateUpload(file, title, description);
    if (validation) throw new Error(validation);
    if (!channel) throw new Error('Create a channel before uploading.');
    if (!file || !token) throw new Error('Choose a video and sign in again.');
    const mime = videoMime(file);
    if (!mime) throw new Error('Unsupported video type.');
    let upload = initialized;
    if (!upload || Date.parse(upload.expiresAt) <= Date.now() || (upload.thumbnail && Date.parse(upload.thumbnail.expiresAt) <= Date.now())) {
      upload = await initVideoUpload({ channelId: channel.id, title: title.trim(), description: description.trim() || undefined, visibility, filename: file.name, mimeType: mime, fileSize: file.size, ...(thumbnail ? { thumbnail: { mimeType: thumbnail.type, fileSize: thumbnail.size } } : {}) }, token);
      setInitialized(upload);
    }
    if (thumbnail && !upload.thumbnail) throw new Error('The upload did not return a thumbnail URL. Please start again.');
    const videoPut = putVideoFile(upload, file, setVideoProgress);
    const thumbPut = thumbnail && upload.thumbnail ? putVideoThumbnail({ ...upload.thumbnail, thumbnailUrl: upload.thumbnail.url }, thumbnail) : undefined;
    if (thumbPut) setThumbnailProgress(0);
    await Promise.all([videoPut, thumbPut?.then(() => setThumbnailProgress(1))]);
    setVideoProgress(1);
    const result = await completeVideoUpload(upload.videoId, token);
    setCompleted(result.videoId);
    void queryClient.invalidateQueries({ queryKey: ['studio-content'] });
    void queryClient.invalidateQueries({ queryKey: ['studio-videos'] });
  }, onError: (failure: Error) => setError(failure.message), onSuccess: () => setError(null) });
  useEffect(() => { if (!upload.isPending) return; const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); }; window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [upload.isPending]);

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><Upload className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Upload videos</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to upload a video to your channel.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  return <div className="mx-auto max-w-[1050px] px-4 py-7 sm:px-7 lg:px-9">
    <Link href="/studio/videos" className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Channel content</Link>
    <h1 className="text-2xl font-semibold">Upload videos</h1><p className="mb-6 mt-1 text-sm text-muted-foreground">Upload a video and manage its details in Studio.</p>
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
    {channels.isError && <div role="alert" className="mb-4 text-sm text-red-500">{channels.error.message} <button className="underline" onClick={() => void channels.refetch()}>Retry</button></div>}
    {channels.isPending ? <div className="h-64 animate-pulse rounded-xl bg-muted" aria-label="Loading channels" /> : !channels.data?.length ? <div className={`${card} text-center`}><h2 className="text-lg font-semibold">Create a channel first</h2><p className="mt-2 text-sm text-muted-foreground">You need a channel to upload a video.</p><Link href="/studio" className="mt-4 inline-block text-sm text-blue-600 hover:underline">Go to dashboard</Link></div> : completed ? <section className={`${card} text-center`}><CheckCircle2 className="mx-auto h-14 w-14 text-green-600" /><h2 className="mt-4 text-xl font-semibold">Upload complete</h2><p className="mt-2 text-sm text-muted-foreground">Your video is being processed. You can edit its details while it processes.</p><div className="mt-5"><p className="text-sm">{status.data?.status === 'published' ? 'Published' : status.data?.processing_status === 'failed' ? 'Processing failed' : status.data?.moderation_status === 'rejected' ? 'Review required' : 'Processing or awaiting review'}</p>{status.isError && <p role="alert" className="mt-2 text-xs text-red-500">{status.error.message}</p>}</div><div className="mt-6 flex justify-center gap-4"><Link href={`/studio/videos/${completed}/edit`} className="rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700">Video details</Link><Link href="/studio/videos" className="rounded-full border px-5 py-2 text-sm hover:bg-muted">Channel content</Link></div></section> : <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,1fr)]"><div className="space-y-5">
      <section className={card}><h2 className="mb-4 text-lg font-semibold">Video file</h2><input ref={fileInput} type="file" accept=".mp4,.m4v,.mov,.mkv,.webm,.avi,video/*" className="hidden" onChange={event => { chooseVideo(event.target.files?.[0]); event.target.value = ''; }} disabled={upload.isPending || Boolean(initialized)} /><button disabled={upload.isPending || Boolean(initialized)} onClick={() => fileInput.current?.click()} onDragOver={event => { event.preventDefault(); if (!upload.isPending && !initialized) setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); if (!upload.isPending && !initialized) chooseVideo(event.dataTransfer.files[0]); }} className={`flex min-h-48 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center ${dragging ? 'border-blue-500 bg-blue-500/10' : 'border-border hover:bg-muted/40'} disabled:opacity-60`}><div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted"><Upload className="h-6 w-6" /></div><span className="text-sm font-medium">{file ? file.name : 'Drag and drop a video here'}</span><span className="mt-2 text-xs text-muted-foreground">MP4, M4V, MOV, MKV, WebM or AVI · up to 5 GiB</span><span className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white">{file ? 'Choose another file' : 'Select file'}</span></button>{initialized && <p className="mt-3 text-xs text-muted-foreground">This video has already been initialized. Retry to resume uploading it.</p>}</section>
      <section className={card}><h2 className="mb-4 text-lg font-semibold">Details</h2><label className="block text-sm font-medium">Title<input value={title} onChange={event => setTitle(event.target.value)} maxLength={200} disabled={upload.isPending || Boolean(initialized)} className={`${field} mt-2`} /><span className="mt-1 block text-right text-xs text-muted-foreground">{title.length}/200</span></label><label className="mt-3 block text-sm font-medium">Description<textarea value={description} onChange={event => setDescription(event.target.value)} maxLength={10000} rows={4} disabled={upload.isPending || Boolean(initialized)} className={`${field} mt-2 resize-y`} /></label></section>
      <section className={card}><h2 className="mb-1 text-lg font-semibold">Thumbnail</h2><p className="mb-4 text-xs text-muted-foreground">Optional. JPEG, PNG, WebP or GIF · up to 10 MiB.</p><input ref={imageInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" disabled={upload.isPending || Boolean(initialized)} onChange={event => { chooseThumbnail(event.target.files?.[0]); event.target.value = ''; }} /><div className="flex items-center gap-4">{preview ? <img src={preview} alt="Selected thumbnail" className="h-20 w-32 rounded-lg object-cover" /> : <div className="flex h-20 w-32 items-center justify-center rounded-lg bg-muted"><Film className="h-7 w-7 text-muted-foreground" /></div>}<div><button onClick={() => imageInput.current?.click()} disabled={upload.isPending || Boolean(initialized)} className="flex items-center gap-2 rounded-full border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"><ImagePlus className="h-4 w-4" />Choose image</button>{thumbnail && <button onClick={() => setThumbnail(null)} disabled={upload.isPending || Boolean(initialized)} className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500"><X className="h-3 w-3" />Remove</button>}</div></div></section>
    </div><div className="space-y-5"><section className={card}><h2 className="mb-4 text-lg font-semibold">Channel & visibility</h2>{channels.data.length > 1 && <label className="mb-4 block text-sm">Channel<select value={channel?.id ?? ''} onChange={event => setSelectedChannel(event.target.value)} disabled={upload.isPending || Boolean(initialized)} className={`${field} mt-2`}>{channels.data.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}<label className="mb-3 flex cursor-pointer items-start gap-3"><input type="radio" name="visibility" checked={visibility === 'private'} onChange={() => setVisibility('private')} disabled={upload.isPending || Boolean(initialized)} className="mt-1" /><LockKeyhole className="mt-0.5 h-4 w-4 text-muted-foreground" /><span><span className="block text-sm font-medium">Private</span><span className="text-xs text-muted-foreground">Only you can watch.</span></span></label><label className="flex cursor-pointer items-start gap-3"><input type="radio" name="visibility" checked={visibility === 'public'} onChange={() => setVisibility('public')} disabled={upload.isPending || Boolean(initialized)} className="mt-1" /><Globe2 className="mt-0.5 h-4 w-4 text-muted-foreground" /><span><span className="block text-sm font-medium">Public</span><span className="text-xs text-muted-foreground">Published after processing and approval.</span></span></label></section><section className={card}><button onClick={() => upload.mutate()} disabled={!file || !channel || upload.isPending} className="w-full rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{upload.isPending ? 'Uploading…' : initialized ? 'Retry upload' : 'Upload video'}</button>{upload.isPending && <div className="mt-4"><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-blue-600" style={{ width: `${uploadProgress(videoProgress, thumbnail ? thumbnailProgress : undefined)}%` }} /></div><p className="mt-2 text-center text-xs text-muted-foreground">{uploadProgress(videoProgress, thumbnail ? thumbnailProgress : undefined)}%</p></div>}<p className="mt-3 text-xs text-muted-foreground">The video and thumbnail are uploaded directly to their R2 buckets.</p></section></div></div>}
  </div>;
}
