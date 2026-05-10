import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { User, Submission } from '../types';
import { api } from '../services/api';

interface Comment {
  id: string;
  quote: string;
  text: string;
  authorId: number;
  authorName: string;
  createdAt: string;
  replies: Reply[];
}

interface Reply {
  id: string;
  text: string;
  authorId: number;
  authorName: string;
  createdAt: string;
}

interface AnnotatableSubmissionProps {
  submission: Submission;
  user: User;
  onUpdate: () => void;
}

export function AnnotatableSubmission({ submission, user, onUpdate }: AnnotatableSubmissionProps) {
  const getInitialComments = () => {
    if (typeof submission.comments === 'string') {
      try {
        return JSON.parse(submission.comments);
      } catch (e) {
        return [];
      }
    }
    return submission.comments || [];
  };

  const [comments, setComments] = useState<Comment[]>(getInitialComments());
  const [selectedText, setSelectedText] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setComments(getInitialComments());
  }, [submission.comments]);

  const handleMouseUp = () => {
    if (user.role !== 'Mentor' && user.role !== 'SOI Staff') return;
    
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      const text = selection.toString().trim();
      setSelectedText(text);
      setShowCommentForm(true);
    }
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim() || !selectedText) return;

    const newComment: Comment = {
      id: Math.random().toString(36).substring(2, 9),
      quote: selectedText,
      text: newCommentText,
      authorId: user.id,
      authorName: user.name,
      createdAt: new Date().toISOString(),
      replies: []
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    setShowCommentForm(false);
    setNewCommentText('');
    setSelectedText('');
    window.getSelection()?.removeAllRanges();

    try {
      await api.patch(`/api/submissions/${submission.id}`, { comments: updatedComments });
      onUpdate();
    } catch (error) {
      console.error('Failed to save comment', error);
    }
  };

  const handleAddReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    const newReply: Reply = {
      id: Math.random().toString(36).substring(2, 9),
      text: replyText,
      authorId: user.id,
      authorName: user.name,
      createdAt: new Date().toISOString()
    };

    const updatedComments = comments.map(c => {
      if (c.id === commentId) {
        return { ...c, replies: [...(c.replies || []), newReply] };
      }
      return c;
    });

    setComments(updatedComments);
    setReplyText('');

    try {
      await api.patch(`/api/submissions/${submission.id}`, { comments: updatedComments });
      onUpdate();
    } catch (error) {
      console.error('Failed to save reply', error);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (user.role !== 'Mentor' && user.role !== 'SOI Staff') return;
    
    const updatedComments = comments.filter(c => c.id !== commentId);
    setComments(updatedComments);
    
    try {
      await api.patch(`/api/submissions/${submission.id}`, { comments: updatedComments });
      onUpdate();
    } catch (error) {
      console.error('Failed to delete comment', error);
    }
  };

  const handleDeleteReply = async (commentId: string, replyId: string) => {
    if (user.role !== 'Mentor' && user.role !== 'SOI Staff') return;

    const updatedComments = comments.map(c => {
      if (c.id === commentId) {
        return { ...c, replies: (c.replies || []).filter(r => r.id !== replyId) };
      }
      return c;
    });

    setComments(updatedComments);

    try {
      await api.patch(`/api/submissions/${submission.id}`, { comments: updatedComments });
      onUpdate();
    } catch (error) {
      console.error('Failed to delete reply', error);
    }
  };

  const renderContentWithHighlights = () => {
    if (!submission.content) return null;
    
    let html = submission.content;
    
    // Simple highlight replacement (Note: this is a basic implementation that might break if quotes span HTML tags)
    comments.forEach(comment => {
      if (comment.quote) {
        // Escape regex special characters
        const escapedQuote = comment.quote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedQuote})`, 'g');
        html = html.replace(regex, `<mark class="bg-yellow-200 dark:bg-yellow-900/50 cursor-pointer rounded px-1" data-comment-id="${comment.id}">$1</mark>`);
      }
    });

    return (
      <div 
        ref={contentRef}
        className="prose prose-slate dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
        onMouseUp={handleMouseUp}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          if (target.tagName === 'MARK') {
            const commentId = target.getAttribute('data-comment-id');
            if (commentId) {
              setActiveCommentId(commentId);
            }
          } else {
            setActiveCommentId(null);
          }
        }}
      />
    );
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 relative">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Text Submission</p>
        
        {renderContentWithHighlights()}

        {showCommentForm && (
          <div className="absolute top-4 right-4 w-72 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-4 z-10">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase">New Comment</span>
              <button onClick={() => setShowCommentForm(false)} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
            </div>
            <div className="mb-3 p-2 bg-amber-50 dark:bg-amber-900/20 rounded border border-amber-100 dark:border-amber-900/30 text-xs text-amber-800 dark:text-amber-200 italic line-clamp-3">
              "{selectedText}"
            </div>
            <textarea
              className="w-full text-sm p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 mb-2 focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              placeholder="Add your comment..."
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              rows={3}
            />
            <button
              onClick={handleAddComment}
              className="w-full py-2 bg-brand-primary text-slate-900 text-sm font-bold rounded-lg hover:bg-brand-primary/90 transition-colors"
            >
              Save Comment
            </button>
          </div>
        )}
      </div>

      {comments.length > 0 && (
        <div className="w-full lg:w-80 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare size={16} />
            Comments ({comments.length})
          </h4>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {comments.map(comment => (
              <div 
                key={comment.id} 
                className={cn(
                  "bg-white dark:bg-slate-800 rounded-xl p-4 border transition-all",
                  activeCommentId === comment.id 
                    ? "border-brand-primary shadow-md ring-1 ring-brand-primary/20" 
                    : "border-slate-200 dark:border-slate-700"
                )}
                onClick={() => setActiveCommentId(comment.id)}
              >
                <div className="mb-2 p-2 bg-amber-50 dark:bg-amber-900/20 rounded border border-amber-100 dark:border-amber-900/30 text-xs text-amber-800 dark:text-amber-200 italic">
                  "{comment.quote}"
                </div>
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{comment.authorName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                    {(user.role === 'Mentor' || user.role === 'SOI Staff') && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteComment(comment.id); }}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">{comment.text}</p>
                
                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="space-y-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                    {comment.replies.map(reply => (
                      <div key={reply.id} className="pl-3 border-l-2 border-slate-200 dark:border-slate-600">
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{reply.authorName}</span>
                          {(user.role === 'Mentor' || user.role === 'SOI Staff') && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDeleteReply(comment.id, reply.id); }}
                              className="text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={10} />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{reply.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Input */}
                {activeCommentId === comment.id && (
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      className="flex-1 text-xs p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-primary"
                      placeholder="Reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddReply(comment.id);
                      }}
                    />
                    <button 
                      onClick={() => handleAddReply(comment.id)}
                      className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
