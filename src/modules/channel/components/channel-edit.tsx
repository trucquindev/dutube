/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ImagePlus, X } from 'lucide-react';
import { completeChannelBanner, initChannelBanner, putChannelBanner, updateChannel, type Channel } from '@/lib/api';
import { channelBannerMime, channelBannerValid, channelEditFields, channelEditPayload, validateChannelBanner, validateChannelEdit, type ChannelEditFields } from '../channel-data';

const field = 'mt-2 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-blue-500';

interface ChannelEditProps { channel: Channel; token: string; onClose?: () => void; onSaved: (channel: Channel) => void; onBannerSaved: (channel: Channel) => void; autoFocus?: boolean; onPendingChange?: (pending: boolean) => void; }

export function ChannelEdit({ channel, token, onClose, onSaved, onBannerSaved }: ChannelEditProps) {
  const [pending, setPending] = useState(false);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={event => { if (event.target === event.currentTarget && !pending) onClose?.(); }}><section role="dialog" aria-modal="true" aria-labelledby="edit-channel-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border bg-card p-6 shadow-xl"><div className="flex items-center justify-between"><h2 id="edit-channel-title" className="text-xl font-semibold">Edit channel</h2><button aria-label="Close edit channel" onClick={onClose} disabled={pending} className="rounded-full p-2 hover:bg-muted disabled:opacity-40"><X className="h-5 w-5" /></button></div><p className="mt-1 text-sm text-muted-foreground">Update how your channel appears to viewers.</p><ChannelEditForm channel={channel} token={token} onClose={onClose} onSaved={onSaved} onBannerSaved={onBannerSaved} onPendingChange={setPending} autoFocus /></section></div>;
}

export function ChannelEditForm({ channel, token, onClose, onSaved, onBannerSaved, autoFocus = false, onPendingChange }: ChannelEditProps) {
  const [fields, setFields] = useState<ChannelEditFields>(() => channelEditFields(channel));
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>();
  const first = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!file) { setFilePreview(undefined); return; } const url = URL.createObjectURL(file); setFilePreview(url); return () => URL.revokeObjectURL(url); }, [file]);
  const save = useMutation({ mutationFn: async () => {
    const validation = validateChannelEdit(file ? { ...fields, bannerUrl: '' } : fields);
    if (validation) throw new Error(validation);
    const payload = channelEditPayload(fields, channelEditFields(channel));
    if (file) {
      const upload = await initChannelBanner(channel.id, file.type, file.size, token);
      await putChannelBanner(upload, file);
      const updated = await completeChannelBanner(channel.id, upload.key, file.type, file.size, token);
      onBannerSaved(updated);
      setFile(null);
      setFields(current => ({ ...current, bannerUrl: updated.banner_url ?? '' }));
      delete payload.bannerUrl;
      if (!Object.keys(payload).length) return updated;
      return updateChannel(channel.id, payload, token);
    }
    if (!Object.keys(payload).length) throw new Error('No changes to save.');
    return updateChannel(channel.id, payload, token);
  }, onSuccess: updated => { setError(null); setFields(channelEditFields(updated)); setFile(null); onSaved(updated); }, onError: (failure: Error) => setError(failure.message) });
  useEffect(() => { if (autoFocus) first.current?.focus(); }, [autoFocus]);
  useEffect(() => { onPendingChange?.(save.isPending); }, [onPendingChange, save.isPending]);
  useEffect(() => { if (!onClose) return; const close = (event: KeyboardEvent) => { if (event.key === 'Escape' && !save.isPending) onClose(); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, [onClose, save.isPending]);
  const change = (key: keyof ChannelEditFields, value: string) => { setFields(current => ({ ...current, [key]: value })); setError(null); if (key === 'bannerUrl') { setPreview(true); setFile(null); } };
  const chooseFile = (selected?: File) => { if (!selected) return; const validation = validateChannelBanner(selected); if (validation) { setError(validation); return; } const mime = channelBannerMime(selected)!; setFile(selected.type === mime ? selected : new File([selected], selected.name, { type: mime })); setError(null); };
  const dirty = Boolean(file) || Object.keys(channelEditPayload(fields, channelEditFields(channel))).length > 0;
  const reset = () => { setFields(channelEditFields(channel)); setFile(null); setError(null); onClose?.(); };
  return <>
    <form onSubmit={event => { event.preventDefault(); save.mutate(); }} className="mt-5 space-y-4"><label className="block text-sm font-medium">Channel name<input ref={first} value={fields.name} onChange={event => change('name', event.target.value)} maxLength={120} className={field} /><span className="mt-1 block text-right text-xs text-muted-foreground">{fields.name.length}/120</span></label><label className="block text-sm font-medium">Handle (slug)<input value={fields.slug} onChange={event => change('slug', event.target.value)} maxLength={160} className={field} /><span className="mt-1 block text-xs text-muted-foreground">Lowercase letters, numbers and single hyphens.</span></label><label className="block text-sm font-medium">Description<textarea value={fields.description} onChange={event => change('description', event.target.value)} maxLength={5000} rows={4} className={`${field} resize-y`} /><span className="mt-1 block text-right text-xs text-muted-foreground">{fields.description.length}/5000</span></label><div><label className="block text-sm font-medium">Banner URL<input type="url" value={fields.bannerUrl} onChange={event => change('bannerUrl', event.target.value)} maxLength={2048} placeholder="https://example.com/banner.jpg" className={field} /><span className="mt-1 block text-xs text-muted-foreground">Paste an image URL or upload a file. Leave blank to remove the banner.</span></label><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={event => { chooseFile(event.target.files?.[0]); event.target.value = ''; }} /><button type="button" onClick={() => fileInput.current?.click()} disabled={save.isPending} className="mt-3 flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"><ImagePlus className="h-4 w-4" />Upload banner</button><p className="mt-1 text-xs text-muted-foreground">JPEG, PNG, WebP or GIF · up to 10 MiB.</p>{file && <button type="button" onClick={() => setFile(null)} className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500"><X className="h-3 w-3" />Remove {file.name}</button>}</div>{(filePreview || channelBannerValid(fields.bannerUrl)) && <div className="flex aspect-[6/1] items-center justify-center overflow-hidden rounded-lg bg-muted">{filePreview || preview ? <img src={filePreview ?? fields.bannerUrl.trim()} alt="Banner preview" onError={() => setPreview(false)} className="h-full w-full object-cover" /> : <span className="flex items-center gap-2 text-xs text-muted-foreground"><ImagePlus className="h-4 w-4" />Could not preview this image.</span>}</div>}
      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}<div className="flex justify-end gap-3"><button type="button" onClick={reset} disabled={save.isPending} className="rounded-full px-4 py-2 text-sm hover:bg-muted">Cancel</button><button disabled={!dirty || save.isPending} className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{save.isPending ? 'Saving…' : 'Save changes'}</button></div></form>
  </>;
}
