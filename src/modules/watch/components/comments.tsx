'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, MessageSquare, Pencil, ThumbsUp, Trash2 } from 'lucide-react';
import { createComment, deleteComment, getCommentReaction, getComments, getReplies, likeComment, unlikeComment, updateComment, type Comment } from '@/lib/api/interactions';
import { useAuthToken } from './watch-auth';

export function Comments({ videoId }: { videoId: string }) {
  const { token, user } = useAuthToken();
  const [content, setContent] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('DESC');
  const queryClient = useQueryClient();
  const comments = useQuery({ queryKey: ['comments', videoId, page, sort], queryFn: () => getComments(videoId, page, 20, sort) });
  const add = useMutation({ mutationFn: () => createComment(videoId, content.trim(), token!), onSuccess: () => { setContent(''); setPage(1); void queryClient.invalidateQueries({ queryKey: ['comments', videoId] }); void queryClient.invalidateQueries({ queryKey: ['watch-counters', videoId] }); } });

  return <section className="mt-7">
    <div className="mb-5 flex items-center gap-6"><h2 className="text-xl font-bold">{comments.data?.total ?? 0} Comments</h2><select aria-label="Sort comments" value={sort} onChange={event => { setSort(event.target.value); setPage(1); }} className="bg-transparent text-sm font-medium"><option value="DESC">Newest first</option><option value="ASC">Oldest first</option></select></div>
    {token ? <form onSubmit={event => { event.preventDefault(); if (content.trim()) add.mutate(); }} className="mb-7 flex gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">{(user?.username ?? 'Y').slice(0,1).toUpperCase()}</div>
      <div className="min-w-0 flex-1"><input value={content} maxLength={5000} onChange={event => setContent(event.target.value)} placeholder="Add a comment..." className="w-full border-b border-border bg-transparent py-2 text-sm outline-none focus:border-foreground" /><div className="mt-2 flex justify-end gap-2"><button type="button" onClick={() => setContent('')} className="rounded-full px-3 py-1.5 text-sm hover:bg-muted">Cancel</button><button disabled={!content.trim() || add.isPending} className="rounded-full bg-blue-600 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50">Comment</button></div></div>
    </form> : <p className="mb-6 text-sm text-muted-foreground">Sign in to add a comment.</p>}
    {add.isError && <p className="mb-3 text-sm text-red-500">{add.error.message}</p>}
    {comments.isLoading && <p className="text-sm text-muted-foreground">Loading comments...</p>}
    {comments.isError && <p className="text-sm text-red-500">{comments.error.message || 'Could not load comments.'}</p>}
    {comments.data?.items.length === 0 && <div className="flex items-center gap-2 text-sm text-muted-foreground"><MessageSquare className="h-5 w-5" /> No comments yet. Be the first to comment.</div>}
    <div className="space-y-5">{comments.data?.items.map(comment => <CommentItem key={comment.id} comment={comment} videoId={videoId} />)}</div>
    {!!comments.data && comments.data.totalPages > 1 && <div className="mt-6 flex items-center gap-3"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-full bg-muted px-3 py-1.5 text-sm disabled:opacity-50">Previous</button><span className="text-sm">{page} / {comments.data.totalPages}</span><button disabled={page === comments.data.totalPages} onClick={() => setPage(page + 1)} className="rounded-full bg-muted px-3 py-1.5 text-sm disabled:opacity-50">Next</button></div>}
  </section>;
}

function CommentItem({ comment, videoId, reply = false }: { comment: Comment; videoId: string; reply?: boolean }) {
  const { token, user } = useAuthToken();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content ?? '');
  const own = user?.id === comment.userId;
  const reaction = useQuery({ queryKey: ['comment-reaction', comment.id, token], queryFn: () => getCommentReaction(comment.id, token!), enabled: Boolean(token) && comment.status === 'VISIBLE', retry: false });
  const replies = useQuery({ queryKey: ['replies', comment.id], queryFn: () => getReplies(comment.id), enabled: expanded && !reply });
  const like = useMutation({ mutationFn: (): Promise<unknown> => reaction.data?.reaction ? unlikeComment(comment.id, token!) : likeComment(comment.id, token!), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['comment-reaction', comment.id] }); void queryClient.invalidateQueries({ queryKey: ['comments', videoId] }); void queryClient.invalidateQueries({ queryKey: ['replies'] }); } });
  const addReply = useMutation({ mutationFn: () => createComment(videoId, text.trim(), token!, comment.id), onSuccess: () => { setText(''); setReplying(false); setExpanded(true); void queryClient.invalidateQueries({ queryKey: ['replies', comment.id] }); void queryClient.invalidateQueries({ queryKey: ['watch-counters', videoId] }); } });
  const edit = useMutation({ mutationFn: () => updateComment(comment.id, editText.trim(), token!), onSuccess: () => { setEditing(false); void queryClient.invalidateQueries({ queryKey: ['comments', videoId] }); void queryClient.invalidateQueries({ queryKey: ['replies'] }); } });
  const remove = useMutation({ mutationFn: () => deleteComment(comment.id, token!), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['comments', videoId] }); void queryClient.invalidateQueries({ queryKey: ['replies'] }); void queryClient.invalidateQueries({ queryKey: ['watch-counters', videoId] }); } });
  return <article className="flex gap-3">
    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-semibold">{comment.user?.avatarUrl ? <Image src={comment.user.avatarUrl} alt="" fill sizes="36px" className="object-cover" /> : (comment.user?.username ?? 'U').slice(0,1).toUpperCase()}</div>
    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold">{comment.user?.username ?? 'User'}</span><span className="text-xs text-muted-foreground">{new Date(comment.createdAt).toLocaleDateString()}</span></div>
      {editing ? <form onSubmit={event => { event.preventDefault(); if (editText.trim()) edit.mutate(); }} className="mt-2 flex gap-2"><input value={editText} onChange={event => setEditText(event.target.value)} className="min-w-0 flex-1 border-b border-border bg-transparent text-sm outline-none" /><button disabled={!editText.trim() || edit.isPending} className="text-sm text-blue-600">Save</button><button type="button" onClick={() => setEditing(false)} className="text-sm">Cancel</button></form> : <p className="mt-1 whitespace-pre-wrap break-words text-sm">{comment.status === 'DELETED' ? 'This comment was deleted.' : comment.content}</p>}
      {comment.status === 'VISIBLE' && <div className="mt-2 flex flex-wrap items-center gap-3"><button disabled={!token || like.isPending} onClick={() => like.mutate()} aria-label="Like comment" className={`flex items-center gap-1 text-xs ${reaction.data?.reaction ? 'text-blue-600' : 'text-muted-foreground'} disabled:opacity-50`}><ThumbsUp className="h-4 w-4" />{comment.likeCount}</button>{!reply && token && <button className="text-xs font-medium" onClick={() => setReplying(!replying)}>Reply</button>}{own && <><button className="text-xs text-muted-foreground" onClick={() => setEditing(true)} aria-label="Edit comment"><Pencil className="h-4 w-4" /></button><button className="text-xs text-muted-foreground" onClick={() => { if (window.confirm('Delete this comment?')) remove.mutate(); }} aria-label="Delete comment"><Trash2 className="h-4 w-4" /></button></>}</div>}
      {(like.isError || addReply.isError || edit.isError || remove.isError) && <p className="mt-2 text-xs text-red-500">{like.error?.message || addReply.error?.message || edit.error?.message || remove.error?.message || 'Could not update this comment. Please retry.'}</p>}
      {replying && <form className="mt-3 flex gap-2" onSubmit={event => { event.preventDefault(); if (text.trim()) addReply.mutate(); }}><input value={text} onChange={event => setText(event.target.value)} placeholder="Add a reply..." className="min-w-0 flex-1 border-b border-border bg-transparent text-sm outline-none" /><button disabled={!text.trim() || addReply.isPending} className="text-sm text-blue-600">Reply</button></form>}
      {!reply && <button onClick={() => setExpanded(!expanded)} className="mt-3 flex items-center gap-1 text-sm font-medium text-blue-600">{expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}Replies</button>}
      {expanded && !reply && <div className="mt-3 space-y-4 border-l border-border pl-3">{replies.data?.items.map(item => <CommentItem key={item.id} comment={item} videoId={videoId} reply />)}{replies.data?.items.length === 0 && <p className="text-xs text-muted-foreground">No replies yet.</p>}</div>}
    </div>
  </article>;
}
