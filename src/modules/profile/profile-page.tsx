/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, UserCircle } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { ErrorState } from '@/components/common/error-state';
import { completeAvatar, getMe, initAvatar, putAvatar, updateProfile, type User } from '@/lib/api/auth';
import { updateStoredUser } from '@/lib/api/session';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { avatarMime, profileFields, profilePayload, validateAvatar, validateProfile, type ProfileFields } from './profile-data';

const field = 'mt-2 w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-blue-500';

export function ProfilePage() {
  const { token } = useAuthToken();
  const [authOpen, setAuthOpen] = useState(false);
  const profile = useQuery({ queryKey: ['profile', token], queryFn: () => getMe(token!), enabled: Boolean(token), retry: false });
  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><UserCircle className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Profile & settings</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to manage your account.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;
  if (profile.isPending) return <div aria-label="Loading profile" className="mx-auto max-w-3xl px-5 py-10"><div className="h-64 animate-pulse rounded-xl bg-muted" /></div>;
  if (profile.isError) return <ErrorState title="Could not load profile" description={profile.error.message} action={{ label: 'Try again', onClick: () => void profile.refetch() }} />;
  return <ProfileForm user={profile.data.user} token={token} />;
}

function ProfileForm({ user, token }: { user: User; token: string }) {
  const client = useQueryClient();
  const [fields, setFields] = useState<ProfileFields>(() => profileFields(user));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!file) { setPreview(undefined); return; } const url = URL.createObjectURL(file); setPreview(url); return () => URL.revokeObjectURL(url); }, [file]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 4000); return () => window.clearTimeout(timer); }, [notice]);
  const sync = (updated: User) => { client.setQueryData(['profile', token], { user: updated }); updateStoredUser(updated); };
  const save = useMutation({ mutationFn: async () => {
    const validation = validateProfile(file ? { ...fields, avatarUrl: '' } : fields);
    if (validation) throw new Error(validation);
    const payload = profilePayload(fields, profileFields(user));
    if (file) {
      const upload = await initAvatar(file.type, file.size, token);
      await putAvatar(upload, file);
      const updated = (await completeAvatar(upload.key, file.type, file.size, token)).user;
      sync(updated); setFile(null); setFields(current => ({ ...current, avatarUrl: updated.avatar_url ?? '' })); delete payload.avatar_url;
      if (!Object.keys(payload).length) return updated;
    }
    if (!Object.keys(payload).length) throw new Error('No changes to save.');
    return (await updateProfile(payload, token)).user;
  }, onSuccess: updated => { sync(updated); setFields(profileFields(updated)); setError(''); setNotice('Profile updated'); }, onError: (failure: Error) => setError(failure.message) });
  const choose = (selected?: File) => { if (!selected) return; const validation = validateAvatar(selected); if (validation) { setError(validation); return; } const mime = avatarMime(selected)!; setFile(selected.type === mime ? selected : new File([selected], selected.name, { type: mime })); setError(''); };
  const change = (key: keyof ProfileFields, value: string) => { setFields(current => ({ ...current, [key]: value })); setError(''); if (key === 'avatarUrl') setFile(null); };
  const dirty = Boolean(file) || Object.keys(profilePayload(fields, profileFields(user))).length > 0;

  return <div className="mx-auto max-w-3xl px-4 pb-12 pt-6 sm:px-7"><h1 className="text-2xl font-semibold">Profile & settings</h1><p className="mt-1 text-sm text-muted-foreground">Manage how your account appears on VideoMind.</p>{notice && <p role="status" className="mt-4 text-sm text-green-600">{notice}</p>}{error && <p role="alert" className="mt-4 text-sm text-red-500">{error}</p>}
    <form onSubmit={event => { event.preventDefault(); save.mutate(); }} className="mt-6 space-y-5 rounded-xl border bg-card p-5 sm:p-7"><div className="flex items-center gap-4"><div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-600 text-2xl font-semibold text-white">{preview || fields.avatarUrl ? <img src={preview ?? fields.avatarUrl} alt="Avatar preview" className="h-full w-full object-cover" /> : (fields.fullName || fields.username).slice(0, 1).toUpperCase()}</div><div><input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={event => { choose(event.target.files?.[0]); event.target.value = ''; }} /><button type="button" onClick={() => input.current?.click()} className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted"><ImagePlus className="h-4 w-4" />Upload avatar</button><p className="mt-2 text-xs text-muted-foreground">JPEG, PNG, WebP or GIF · up to 10 MiB.</p>{file && <button type="button" onClick={() => setFile(null)} className="mt-1 text-xs text-muted-foreground hover:underline">Remove selected file</button>}</div></div>
      <label className="block text-sm font-medium">Email<input value={user.email} readOnly className={`${field} text-muted-foreground`} /></label><label className="block text-sm font-medium">Username<input value={fields.username} onChange={event => change('username', event.target.value)} minLength={3} className={field} /></label><label className="block text-sm font-medium">Full name<input value={fields.fullName} onChange={event => change('fullName', event.target.value)} maxLength={120} className={field} /></label><label className="block text-sm font-medium">Bio<textarea value={fields.bio} onChange={event => change('bio', event.target.value)} maxLength={5000} rows={4} className={`${field} resize-y`} /></label><label className="block text-sm font-medium">Avatar URL<input type="url" value={fields.avatarUrl} onChange={event => change('avatarUrl', event.target.value)} placeholder="https://example.com/avatar.png" className={field} /><span className="mt-1 block text-xs text-muted-foreground">Paste an HTTPS URL or upload an image. Leave blank to remove.</span></label><div className="flex justify-end"><button disabled={!dirty || save.isPending} className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{save.isPending ? 'Saving…' : 'Save changes'}</button></div>
    </form>
  </div>;
}
