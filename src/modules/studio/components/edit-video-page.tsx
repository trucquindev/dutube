/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, ExternalLink, Film, Globe2, ImagePlus, Link2, LockKeyhole, Play, RefreshCw, Save, X } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { completeVideoThumbnail, getMyVideo, getMyVideoPlayback, getVideoProcessingStatus, initVideoThumbnail, putVideoThumbnail, updateVideo, type Video } from '@/lib/api';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { dashboardPublicVideo } from '../dashboard-data';
import { contentState } from '../content-data';
import { editFields, editPayload, validateEdit, validateThumbnail, type EditFields } from '../edit-data';

const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-blue-500';
const card = 'rounded-xl border bg-card p-5';

function EditForm({ video, token }: { video: Video; token: string }) {
  const queryClient = useQueryClient();
  const [fields, setFields] = useState<EditFields>(() => editFields(video));
  const [saved, setSaved] = useState<EditFields>(() => editFields(video));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState({ status: video.status, moderation_status: video.moderation_status, processing_status: video.processing_status });
  const state = contentState({ ...video, ...processing });
  const publicVideo = dashboardPublicVideo({ ...video, ...processing });
  const playback = useQuery({ queryKey: ['studio-preview', video.id, token], queryFn: () => getMyVideoPlayback(video.id, token), enabled: showPreview, retry: false });
  const polling = useQuery({ queryKey: ['studio-processing', video.id, token], queryFn: () => getVideoProcessingStatus(video.id, token), enabled: Boolean(token), retry: false, refetchInterval: current => current.state.data?.processing_status === 'processing' || current.state.data?.processing_status === 'pending' ? 5000 : false });
  useEffect(() => { if (polling.data) setProcessing(polling.data); }, [polling.data]);
  useEffect(() => { if (!file) { setPreview(undefined); return; } const url = URL.createObjectURL(file); setPreview(url); return () => URL.revokeObjectURL(url); }, [file]);
  useEffect(() => { if (!notice) return; const timeout = window.setTimeout(() => setNotice(''), 4000); return () => window.clearTimeout(timeout); }, [notice]);

  const syncVideo = (updated: Video) => {
    queryClient.setQueryData(['studio-edit', video.id, token], updated);
    void queryClient.invalidateQueries({ queryKey: ['studio-content'] });
    void queryClient.invalidateQueries({ queryKey: ['studio-videos'] });
    void queryClient.invalidateQueries({ queryKey: ['studio-processing', video.id] });
    setProcessing({ status: updated.status, moderation_status: updated.moderation_status, processing_status: updated.processing_status });
  };
  const save = useMutation({ mutationFn: async () => {
    const validation = validateEdit(file ? { ...fields, thumbnailUrl: null } : fields);
    if (validation) throw new Error(validation);
    let baseline = saved;
    if (file) {
      const upload = await initVideoThumbnail(video.id, file.type, file.size, token);
      await putVideoThumbnail(upload, file);
      const updated = await completeVideoThumbnail(video.id, upload.key, file.type, file.size, token);
      const next = editFields(updated);
      baseline = { ...baseline, thumbnailUrl: next.thumbnailUrl };
      setSaved(baseline); setFile(null); syncVideo(updated);
      setFields(current => ({ ...current, thumbnailUrl: next.thumbnailUrl }));
    }
    const payload = editPayload(fields, baseline);
    if (file) delete payload.thumbnailUrl;
    if (Object.keys(payload).length) {
      const updated = await updateVideo(video.id, payload, token);
      setSaved(editFields(updated)); setFields(editFields(updated)); syncVideo(updated);
    }
  }, onSuccess: () => { setError(null); setNotice('Changes saved'); }, onError: (failure: Error) => setError(failure.message) });
  const dirty = Boolean(file) || Object.keys(editPayload(fields, saved)).length > 0;
  const chooseFile = (selected?: File) => {
    if (!selected) return;
    const validation = validateThumbnail(selected);
    if (validation) { setError(validation); return; }
    setError(null); setNotice(''); setFile(selected);
  };
  const change = (key: keyof EditFields, value: string) => { setFields(current => ({ ...current, [key]: value })); setNotice(''); };

  return <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-7 lg:px-9">
    <Link href="/studio/videos" className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Channel content</Link>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">Video details</h1><p className="mt-1 max-w-2xl break-words text-sm text-muted-foreground">{video.title}</p></div><button onClick={() => save.mutate()} disabled={!dirty || save.isPending} className="flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"><Save className="h-4 w-4" />{save.isPending ? 'Saving…' : 'Save changes'}</button></div>
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
    {notice && <p role="status" className="mb-4 flex items-center gap-2 text-sm text-green-600"><Check className="h-4 w-4" />{notice}</p>}
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
      <div className="space-y-5">
        <section className={card}><h2 className="mb-4 text-lg font-semibold">Details</h2><label className="block text-sm font-medium">Title<input value={fields.title} onChange={event => change('title', event.target.value)} maxLength={200} className={`${field} mt-2`} /><span className="mt-1 block text-right text-xs text-muted-foreground">{fields.title.length}/200</span></label><label className="mt-4 block text-sm font-medium">Description<textarea value={fields.description} onChange={event => change('description', event.target.value)} maxLength={10000} rows={6} className={`${field} mt-2 resize-y`} /><span className="mt-1 block text-right text-xs text-muted-foreground">{fields.description.length}/10000</span></label></section>
        <section className={card}><h2 className="mb-1 text-lg font-semibold">Thumbnail</h2><p className="mb-4 text-xs text-muted-foreground">JPEG, PNG, WebP or GIF. Maximum 10 MiB.</p><div className="flex flex-wrap items-start gap-4"><div className="relative flex aspect-video w-full max-w-xs items-center justify-center overflow-hidden rounded-lg border bg-muted">{preview || fields.thumbnailUrl ? <img src={preview ?? fields.thumbnailUrl ?? ''} alt="Video thumbnail" className="h-full w-full object-cover" /> : <Film className="h-10 w-10 text-muted-foreground" />}</div><div className="space-y-3"><input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={event => { chooseFile(event.target.files?.[0]); event.target.value = ''; }} /><button type="button" onClick={() => input.current?.click()} className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted"><ImagePlus className="h-4 w-4" />Upload thumbnail</button>{(file || fields.thumbnailUrl) && <button type="button" onClick={() => { setFile(null); setFields(current => ({ ...current, thumbnailUrl: null })); setNotice(''); }} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-red-500"><X className="h-4 w-4" />Remove thumbnail</button>}{file && <p className="max-w-48 truncate text-xs text-muted-foreground">{file.name}</p>}</div></div><label className="mt-4 block text-sm font-medium">Or use an image URL<input type="url" value={fields.thumbnailUrl ?? ''} placeholder="https://example.com/thumbnail.png" onChange={event => { setFile(null); setFields(current => ({ ...current, thumbnailUrl: event.target.value || null })); }} className={`${field} mt-2`} /></label></section>
      </div>
      <div className="space-y-5"><section className={card}><h2 className="mb-4 text-lg font-semibold">Visibility</h2><div className="space-y-3">{([{ value: 'private', label: 'Private', description: 'Only you can watch.', icon: LockKeyhole }, { value: 'unlisted', label: 'Unlisted', description: 'Anyone with the link can watch when published.', icon: Link2 }, { value: 'public', label: 'Public', description: 'Anyone can discover and watch when published.', icon: Globe2 }] as const).map(option => <label key={option.value} className="flex cursor-pointer items-start gap-3"><input type="radio" name="visibility" value={option.value} checked={fields.visibility === option.value} onChange={() => change('visibility', option.value)} className="mt-1" /><option.icon className="mt-0.5 h-4 w-4 text-muted-foreground" /><span><span className="block text-sm font-medium">{option.label}</span><span className="text-xs text-muted-foreground">{option.description}</span></span></label>)}</div></section>
      <section className={card}><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Video status</h2><button title="Refresh status" aria-label="Refresh status" onClick={() => void polling.refetch()} className="rounded-full p-1 hover:bg-muted"><RefreshCw className="h-4 w-4" /></button></div><p className="text-sm font-medium">{state.label}</p><p className="mt-2 text-xs text-muted-foreground">Moderation: {processing.moderation_status} · Processing: {processing.processing_status}</p>{polling.isError && <p role="alert" className="mt-2 text-xs text-red-500">{polling.error.message}</p>}<p className="mt-3 text-xs text-muted-foreground">Editing title, description, thumbnail or visibility does not rerun AI.</p></section>
      <section className={card}><h2 className="mb-3 text-lg font-semibold">Preview</h2>{publicVideo ? <Link href={`/watch/${video.id}`} className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"><ExternalLink className="h-4 w-4" />Watch video</Link> : <button onClick={() => setShowPreview(!showPreview)} className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"><Play className="h-4 w-4" />{showPreview ? 'Hide preview' : 'Preview video'}</button>}{showPreview && (playback.isPending ? <p className="mt-3 text-xs text-muted-foreground">Loading preview…</p> : playback.isError ? <p role="alert" className="mt-3 text-xs text-red-500">{playback.error.message}</p> : playback.data ? <video controls src={playback.data.playbackUrl} className="mt-3 w-full rounded-lg" /> : null)}</section></div>
    </div>
  </div>;
}

export function EditVideoPage({ videoId }: { videoId: string }) {
  const { token } = useAuthToken();
  const [authOpen, setAuthOpen] = useState(false);
  const video = useQuery({ queryKey: ['studio-edit', videoId, token], queryFn: () => getMyVideo(videoId, token!), enabled: Boolean(token), retry: false });
  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><Film className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Video details</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to edit your video.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;
  if (video.isPending) return <div className="mx-auto max-w-5xl space-y-4 px-5 py-10" aria-label="Loading video"><div className="h-8 w-60 animate-pulse rounded bg-muted" /><div className="h-72 animate-pulse rounded-xl bg-muted" /></div>;
  if (video.isError) return <div className="mx-auto max-w-xl px-5 py-12 text-center"><h1 className="text-2xl font-semibold">Could not load video</h1><p role="alert" className="mt-3 text-sm text-red-500">{video.error.message}</p><button onClick={() => void video.refetch()} className="mt-4 text-sm text-blue-600 hover:underline">Retry</button><Link href="/studio/videos" className="mt-4 block text-sm text-muted-foreground hover:underline">Back to content</Link></div>;
  return <EditForm key={videoId} video={video.data} token={token} />;
}
