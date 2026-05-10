import React, { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'sonner';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { FontFamily } from '@tiptap/extension-font-family';
import { FontSize } from './extensions/FontSize';
import { GoogleGenAI } from "@google/genai";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  LayoutDashboard, 
  Users, 
  User as UserIcon,
  MessageSquare, 
  GraduationCap, 
  Building2,
  Briefcase, 
  Scale, 
  Rocket, 
  Wrench, 
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Plus,
  Heart,
  MessageCircle,
  Share2,
  Calendar,
  Globe,
  Filter,
  ExternalLink,
  CheckCircle,
  XCircle,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Play,
  PlayCircle,
  BookOpen,
  Flame,
  Star,
  ShieldCheck,
  FileUp,
  Video,
  Music,
  Clock,
  Image as ImageIcon,
  Link as LinkIcon,
  MoreHorizontal,
  Phone,
  Smile,
  Send,
  Headphones,
  Lock as LockIcon,
  AlertCircle,
  Edit2,
  FileText,
  ArrowRight,
  ArrowLeft,
  Shield,
  Download,
  TrendingUp,
  LayoutGrid,
  Inbox,
  Camera,
  Sparkles,
  Save,
  Layout,
  RefreshCw,
  CreditCard,
  ArrowUpRight,
  Hash,
  Trash2,
  ArrowDownLeft,
  History,
  Wallet as WalletIcon,
  DollarSign,
  Bold,
  Italic,
  List,
  ListOrdered,
  Table as TableIcon,
  Check,
  Zap,
  Target,
  Book,
  Flag,
  UserPlus,
  UserCheck,
  UserMinus,
  MapPin,
  Presentation,
  Info,
  Sun,
  Moon,
  Lock,
  Type,
  Paperclip,
  AtSign,
  Columns,
  CheckSquare,
  BarChart3,
  PieChart as PieChartIcon,
  Package,
  Edit3,
  Bookmark,
  Award,
  Wand2,
  Lightbulb,
  Handshake,
  PartyPopper,
  ChevronDown,
  Activity,
  Trophy,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import Markdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import Joyride, { CallBackProps, STATUS } from 'react-joyride';
import { COUNTRIES } from './constants';
import { User, Post, Course, Submission, Opportunity, LegalItem, Mentor, Investor, Service, Company, Group, Module, ServiceRequest, GroupMember, Project, Task, Wallet, Transaction, Notification, Event, EventRegistration, ToolboxDocument, MCQQuestion, BrandKit, InvestorLead, SalesLead, Product, ProviderService, ConciergeRequest, StrideSprint, StrideMilestone, StrideCircle, StridePlaybook, StrideOfficeHour } from './types';
import { cn, parseDate } from './lib/utils';
import { formatDistanceToNow, format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { useAbly } from './hooks/useAbly';
import { Whiteboard } from './components/Whiteboard';
import { SOrecruitView } from './components/SOrecruitView';
import { AnnotatableSubmission } from './components/AnnotatableSubmission';
import { api } from './services/api';
import { Button, Card, Input, Select, UserBadgeIcon } from './components/UI';

// --- API Helper ---

// --- Components ---

const RichTextEditor = ({ value, onChange, placeholder }: { value: string, onChange: (val: string) => void, placeholder?: string }) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TextStyle,
      Color,
      FontFamily,
      FontSize,
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-base dark:prose-invert max-w-none focus:outline-none min-h-[300px] p-8 leading-relaxed',
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  if (!editor) return null;

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-[2rem] overflow-hidden bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 shadow-sm focus-within:ring-2 focus-within:ring-brand-primary/20 transition-all">
      <div className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 p-3 flex flex-wrap gap-1.5 items-center">
        <div className="flex items-center gap-1 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-1 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
          <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={cn("p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors", editor.isActive('heading', { level: 1 }) && "bg-brand-primary/10 text-brand-primary")} title="Heading 1"><span className="text-xs font-black">H1</span></button>
          <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={cn("p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors", editor.isActive('heading', { level: 2 }) && "bg-brand-primary/10 text-brand-primary")} title="Heading 2"><span className="text-xs font-black">H2</span></button>
          <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={cn("p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors", editor.isActive('heading', { level: 3 }) && "bg-brand-primary/10 text-brand-primary")} title="Heading 3"><span className="text-xs font-black">H3</span></button>
        </div>

        <div className="flex items-center gap-1 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-1 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
          <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={cn("p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors", editor.isActive('bold') && "bg-brand-primary/10 text-brand-primary")}><Bold size={16} /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={cn("p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors", editor.isActive('italic') && "bg-brand-primary/10 text-brand-primary")}><Italic size={16} /></button>
        </div>

        <div className="flex items-center gap-1 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-1 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
          <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={cn("p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors", editor.isActive('bulletList') && "bg-brand-primary/10 text-brand-primary")}><List size={16} /></button>
          <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={cn("p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors", editor.isActive('orderedList') && "bg-brand-primary/10 text-brand-primary")}><ListOrdered size={16} /></button>
        </div>

        <div className="flex items-center gap-1 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-1 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
          <button type="button" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Insert Table"><TableIcon size={16} /></button>
          <button type="button" onClick={() => editor.chain().focus().deleteTable().run()} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-rose-500" title="Delete Table"><Trash2 size={16} /></button>
        </div>

        <div className="flex items-center gap-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-1 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 px-3">
          <select 
            onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
            className="bg-transparent text-[10px] font-bold outline-none cursor-pointer"
            value={editor.getAttributes('textStyle').fontFamily || 'Inter'}
          >
            <option value="Inter">Inter</option>
            <option value="serif">Serif</option>
            <option value="monospace">Mono</option>
          </select>
          <div className="w-px h-4 bg-slate-100 dark:bg-slate-800" />
          <select 
            onChange={(e) => editor.chain().focus().setFontSize(e.target.value).run()}
            className="bg-transparent text-[10px] font-bold outline-none cursor-pointer"
            value={editor.getAttributes('textStyle').fontSize || '16px'}
          >
            {['12px', '14px', '16px', '18px', '20px', '24px', '30px'].map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
          <div className="w-px h-4 bg-slate-100 dark:bg-slate-800" />
          <input 
            type="color" 
            onInput={(e: any) => editor.chain().focus().setColor(e.target.value).run()}
            className="w-5 h-5 p-0 border-none bg-transparent cursor-pointer rounded-full overflow-hidden"
            value={editor.getAttributes('textStyle').color || '#000000'}
          />
        </div>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};

const Logo = ({ className, forceInvert }: { className?: string, forceInvert?: boolean }) => (
  <div className={cn("relative flex items-center justify-center overflow-hidden", className)}>
    <img 
      src="https://startup-olympus.com/wp-content/uploads/2025/05/LOGO-02-2-scaled.png" 
      alt="Startup Olympus Logo" 
      className={cn("w-full h-full object-contain", (forceInvert) ? "brightness-0 invert" : "dark:brightness-0 dark:invert")}
      referrerPolicy="no-referrer"
    />
  </div>
);

const REACTION_TYPES = [
  { type: 'like', label: 'Like', icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/30' },
  { type: 'love', label: 'Love', icon: Heart, color: 'text-pink-500', bg: 'bg-pink-50 dark:bg-pink-950/30' },
  { type: 'insightful', label: 'Insightful', icon: Lightbulb, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  { type: 'support', label: 'Support', icon: Handshake, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { type: 'celebrate', label: 'Celebrate', icon: PartyPopper, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/30' },
];

function PostCard({ post, user, onLike, onDelete, onUpdate }: { post: Post, user: User, onLike: (type?: string) => void, onDelete: () => void, onUpdate: () => void }) {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editMediaUrl, setEditMediaUrl] = useState(post.mediaUrl || '');
  const [editHashtags, setEditHashtags] = useState(post.hashtags || '');
  const [isUploading, setIsUploading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const reactionTimer = useRef<any>(null);

  const fetchComments = async () => {
    const data = await api.get(`/api/posts/${post.id}/comments`);
    setComments(data);
  };

  useEffect(() => {
    if (showComments) fetchComments();
  }, [showComments]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    await api.post(`/api/posts/${post.id}/comments`, { content: newComment });
    setNewComment('');
    fetchComments();
  };

  const handleUpdate = async () => {
    if (!editContent.trim()) return;
    await api.put(`/api/posts/${post.id}`, {
      content: editContent,
      mediaUrl: editMediaUrl || undefined,
      mediaType: editMediaUrl ? 'image' : undefined,
      hashtags: editHashtags || undefined
    });
    setIsEditing(false);
    onUpdate();
  };

  const handleReactionClick = (type: string) => {
    onLike(type);
    setShowReactions(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      toast.error('Only PNG and JPEG images are allowed.');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      const data = await response.json();
      if (data.url) {
        setEditMediaUrl(data.url);
      }
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative"
    >
      <Card className="p-0 glass hover:shadow-2xl transition-all duration-500 rounded-[2rem] overflow-hidden border border-slate-100 dark:border-slate-800 hover:border-brand-primary/30">
        <div className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-2 border-white dark:border-slate-800 shadow-sm overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold text-sm sm:text-base shrink-0">
                  {post.userAvatar ? (
                    <img src={post.userAvatar} alt={post.userName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    post.userName ? post.userName[0] : '?'
                  )}
                </div>
                {post.isVerified === 1 && (
                  <div className="absolute -bottom-1 -right-1 bg-slate-900 text-brand-primary p-0.5 rounded-md shadow-sm border-2 border-white dark:border-slate-900">
                    <ShieldCheck size={8} className="sm:w-2.5 sm:h-2.5" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-tight group-hover:text-brand-primary transition-colors cursor-pointer flex items-center gap-1.5">
                  {post.userName}
                  <UserBadgeIcon badge={post.userBadge} />
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.1em] text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded">
                    {post.userRole}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">
                    • {formatDistanceToNow(parseDate(post.createdAt))} ago
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1 self-end sm:self-auto relative">
              {(user.id === post.userId || user.role === 'SOI Staff') && (
                <button onClick={onDelete} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-all opacity-0 sm:group-hover:opacity-100">
                  <Trash2 size={16} />
                </button>
              )}
              <div className="relative">
                <button 
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-2 text-slate-300 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all"
                >
                  <MoreHorizontal size={18} />
                </button>
                {showMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in duration-200">
                    {(user.id === post.userId || user.role === 'SOI Staff') && (
                      <button 
                        onClick={() => {
                          setIsEditing(true);
                          setShowMenu(false);
                        }}
                        className="w-full px-4 py-2 text-left text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-3"
                      >
                        <Edit3 size={14} className="text-brand-primary" />
                        Edit Post
                      </button>
                    )}
                    <button className="w-full px-4 py-2 text-left text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-3">
                      <Bookmark size={14} />
                      Save Post
                    </button>
                    <button className="w-full px-4 py-2 text-left text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-3">
                      <Flag size={14} />
                      Report
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="relative">
            {isEditing ? (
              <div className="space-y-3 mb-6">
                <textarea 
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl p-3 outline-none resize-none h-24 text-sm text-slate-700 dark:text-slate-200 font-medium"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                />
                <div className="flex gap-3">
                  <input 
                    type="text"
                    placeholder="Hashtags..."
                    className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg outline-none text-xs"
                    value={editHashtags}
                    onChange={(e) => setEditHashtags(e.target.value)}
                  />
                  <div className="relative">
                    <input 
                      type="file"
                      id={`edit-file-${post.id}`}
                      className="hidden"
                      accept="image/png, image/jpeg"
                      onChange={handleFileUpload}
                    />
                    <label 
                      htmlFor={`edit-file-${post.id}`}
                      className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-all flex items-center gap-1.5"
                    >
                      <ImageIcon size={14} />
                      {isUploading ? 'Uploading...' : 'Change Image'}
                    </label>
                  </div>
                </div>
                {editMediaUrl && (
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden group">
                    <img src={editMediaUrl} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setEditMediaUrl('')}
                      className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={10} />
                    </button>
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setIsEditing(false)} className="px-4 py-1.5 rounded-lg text-xs">Cancel</Button>
                  <Button onClick={handleUpdate} className="px-4 py-1.5 rounded-lg text-xs">Save</Button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-slate-700 dark:text-slate-200 text-[15px] leading-relaxed font-medium mb-3 whitespace-pre-wrap">
                  {post.content}
                </p>
                {post.hashtags && (
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {post.hashtags.split(' ').map((tag, i) => (
                      <span key={i} className="text-brand-primary font-bold text-xs hover:underline cursor-pointer">
                        {tag.startsWith('#') ? tag : `#${tag}`}
                      </span>
                    ))}
                  </div>
                )}
                {post.mediaUrl && (
                  <div className="mb-5 rounded-[1.5rem] overflow-hidden bg-slate-50 dark:bg-slate-900 border border-none">
                    {post.mediaType === 'video' ? (
                      <video src={post.mediaUrl} controls className="w-full max-h-[400px] object-cover bg-black" />
                    ) : (
                      <img src={post.mediaUrl} alt="Post media" className="w-full max-h-[400px] object-cover" referrerPolicy="no-referrer" />
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800/50">
            <div className="flex items-center gap-1.5">
              <div 
                className="relative"
                onMouseEnter={() => {
                  reactionTimer.current = setTimeout(() => setShowReactions(true), 500);
                }}
                onMouseLeave={() => {
                  if (reactionTimer.current) clearTimeout(reactionTimer.current);
                  setShowReactions(false);
                }}
              >
                <button 
                  onClick={() => onLike(post.userReaction || 'like')}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all", 
                    post.userReaction 
                      ? REACTION_TYPES.find(r => r.type === post.userReaction)?.bg || "bg-rose-50 text-rose-500 dark:bg-rose-950/30" 
                      : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                  )}
                >
                  {(() => {
                    const reaction = REACTION_TYPES.find(r => r.type === post.userReaction);
                    const Icon = reaction?.icon || Heart;
                    return <Icon size={16} fill={post.userReaction ? "currentColor" : "none"} className={cn("transition-transform", post.userReaction && "scale-110", reaction?.color)} />;
                  })()}
                  {post.likesCount > 0 ? post.likesCount : 'Like'}
                </button>

                <AnimatePresence>
                  {showReactions && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute bottom-full left-0 mb-2 p-1.5 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 flex gap-1 z-50"
                    >
                      {REACTION_TYPES.map(r => (
                        <button
                          key={r.type}
                          onClick={() => handleReactionClick(r.type)}
                          className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-all group/reaction relative"
                          title={r.label}
                        >
                          <r.icon size={20} className={cn(r.color, "group-hover/reaction:scale-125 transition-transform")} fill="currentColor" />
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover/reaction:opacity-100 transition-opacity whitespace-nowrap">
                            {r.label}
                          </span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              {post.reactions && post.reactions.length > 0 && (
                <div className="flex -space-x-1.5 mr-1">
                  {post.reactions.slice(0, 3).map((r, i) => (
                    <div key={i} className="w-5 h-5 rounded-full border border-white dark:border-slate-900 overflow-hidden bg-slate-100 dark:bg-slate-800" title={`${r.userName} reacted with ${r.type}`}>
                      {r.userAvatar ? (
                        <img src={r.userAvatar} alt={r.userName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[7px] font-bold text-slate-400">
                          {r.userName?.charAt(0) || '?'}
                        </div>
                      )}
                    </div>
                  ))}
                  {post.reactions.length > 3 && (
                    <div className="w-5 h-5 rounded-full border border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[7px] font-bold text-slate-500">
                      +{post.reactions.length - 3}
                    </div>
                  )}
                </div>
              )}

              <button 
                onClick={() => setShowComments(!showComments)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                  showComments 
                    ? "bg-brand-primary/10 text-brand-primary" 
                    : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                )}
              >
                <MessageCircle size={20} />
                Comments
              </button>
            </div>

            <button className="p-2.5 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/10 rounded-2xl transition-all">
              <Share2 size={20} />
            </button>
          </div>

          {post.reactions && post.reactions.length > 0 && (
            <div className="flex items-center gap-2 mt-4 px-2">
              <div className="flex -space-x-2">
                {post.reactions.slice(0, 3).map((r, i) => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {r.userAvatar ? <img src={r.userAvatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[8px] font-bold">{r.userName[0]}</div>}
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {post.reactions.length === 1 
                  ? `${post.reactions[0].userName} liked this`
                  : `${post.reactions[0].userName} and ${post.reactions.length - 1} others liked this`}
              </p>
            </div>
          )}

          <AnimatePresence>
            {showComments && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-5 space-y-5 pt-5 border-t border-slate-50 dark:border-slate-800/50">
                  <form onSubmit={handleComment} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold shrink-0">
                      {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover rounded-lg" /> : (user.name ? user.name[0] : '?')}
                    </div>
                    <div className="flex-1 relative">
                      <input 
                        placeholder="Add a comment..." 
                        className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all pr-16"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                      />
                      <button 
                        type="submit"
                        disabled={!newComment.trim()}
                        className="absolute right-1 top-1.5 px-3 py-1 bg-slate-900 text-brand-primary rounded-lg text-xs font-bold shadow-sm shadow-slate-900/20 disabled:opacity-50 disabled:shadow-none transition-all"
                      >
                        Post
                      </button>
                    </div>
                  </form>

                  <div className="space-y-4">
                    {comments.map(comment => (
                      <div key={comment.id} className="flex gap-2 group/comment">
                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center text-slate-400 font-bold text-xs">
                          {comment.userAvatar ? (
                            <img src={comment.userAvatar} alt={comment.userName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            comment.userName?.charAt(0) || '?'
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="bg-slate-50 dark:bg-slate-800/30 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-100/50 dark:border-slate-700/50">
                            <div className="flex items-center justify-between mb-1 sm:mb-2">
                              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                {comment.userName}
                                <UserBadgeIcon badge={comment.userBadge} />
                              </span>
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{formatDistanceToNow(parseDate(comment.createdAt))} ago</span>
                            </div>
                            <p className="text-[13px] sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{comment.content}</p>
                          </div>
                          <div className="flex items-center gap-3 mt-1.5 ml-2">
                            <button className="text-[9px] font-bold text-slate-400 hover:text-brand-primary uppercase tracking-widest transition-colors">Like</button>
                            <button className="text-[9px] font-bold text-slate-400 hover:text-brand-primary uppercase tracking-widest transition-colors">Reply</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Card>
    </motion.div>
  );
}

function OrganisationDirectoryView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [startups, setStartups] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [countryFilter, setCountryFilter] = useState('All');
  const [selectedStartup, setSelectedStartup] = useState<any | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');

  useEffect(() => {
    fetchStartups();
  }, []);

  const fetchStartups = async () => {
    try {
      const data = await api.get('/api/startups');
      setStartups(data);
    } catch (err) {
      console.error("Failed to fetch startups", err);
    }
  };

  const filteredStartups = startups.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (s.members && s.members.some((m: any) => m.name.toLowerCase().includes(searchQuery.toLowerCase())));
    const matchesSector = sectorFilter === 'All' || s.sector === sectorFilter;
    const matchesCountry = countryFilter === 'All' || s.location === countryFilter;
    return matchesSearch && matchesSector && matchesCountry;
  });

  const sectors = ['All', ...Array.from(new Set(startups.map(s => s.sector).filter(Boolean)))];
  const countries = ['All', ...Array.from(new Set(startups.map(s => s.location).filter(Boolean)))];

  if (selectedStartup) {
    return (
      <div className="space-y-8">
        <button onClick={() => setSelectedStartup(null)} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white font-bold transition-colors">
          <ArrowLeft size={20} />
          Back to Directory
        </button>
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-32 h-32 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
              {selectedStartup.logo ? (
                <img src={selectedStartup.logo} alt={selectedStartup.name} className="w-full h-full object-cover" />
              ) : (
                <Building2 size={48} className="text-slate-400" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{selectedStartup.name}</h1>
                {selectedStartup.sector && (
                  <span className="px-4 py-1.5 bg-brand-primary/10 text-brand-primary rounded-full text-sm font-bold tracking-wide">
                    {selectedStartup.sector}
                  </span>
                )}
              </div>
              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-6">{selectedStartup.description || 'No description provided.'}</p>
              
              <div className="flex flex-wrap gap-6 mb-8">
                {selectedStartup.location && (
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <MapPin size={18} />
                    <span className="font-medium">{selectedStartup.location}</span>
                  </div>
                )}
                {selectedStartup.website && (
                  <a href={selectedStartup.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-brand-primary hover:text-brand-primary/80 font-bold transition-colors">
                    <Globe size={18} />
                    Website
                  </a>
                )}
                {selectedStartup.yearFounded && (
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Calendar size={18} />
                    <span className="font-medium">Founded {selectedStartup.yearFounded}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 pt-12 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Team Members</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedStartup.members?.map((member: any) => (
                <div key={member.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">
                    {member.avatar ? (
                      <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold">
                        {member.name?.charAt(0) || '?'}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{member.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{member.startupRole || member.platformRole}</p>
                  </div>
                </div>
              ))}
              {(!selectedStartup.members || selectedStartup.members.length === 0) && (
                <p className="text-slate-500 dark:text-slate-400 italic">No team members listed.</p>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Organisation Directory</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Discover and connect with startups in the ecosystem.</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button 
            onClick={() => setViewMode('table')}
            className={cn("p-2 rounded-lg transition-all", viewMode === 'table' ? "bg-white dark:bg-slate-700 shadow-sm text-brand-primary" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300")}
          >
            <List size={20} />
          </button>
          <button 
            onClick={() => setViewMode('grid')}
            className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? "bg-white dark:bg-slate-700 shadow-sm text-brand-primary" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300")}
          >
            <LayoutGrid size={20} />
          </button>
        </div>
      </div>

      <Card className="p-6 border-none shadow-xl rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search by startup name or founder..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none text-sm dark:text-white font-medium"
            />
          </div>
          <div className="flex gap-4">
            <select 
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white font-bold cursor-pointer min-w-[160px]"
            >
              {sectors.map(s => <option key={s} value={s}>{s === 'All' ? 'All Sectors' : s}</option>)}
            </select>
            <select 
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white font-bold cursor-pointer min-w-[160px]"
            >
              {countries.map(c => <option key={c} value={c}>{c === 'All' ? 'All Locations' : c}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredStartups.map(startup => {
            const isNonMember = !startup.members || startup.members.length === 0;
            return (
            <Card 
              key={startup.id} 
              className="p-6 border-none shadow-lg hover:shadow-xl transition-all rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 cursor-pointer group flex flex-col h-full"
              onClick={() => setSelectedStartup(startup)}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                  {startup.logo ? (
                    <img src={startup.logo} alt={startup.name} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 size={24} className="text-slate-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-primary transition-colors">{startup.name}</h3>
                  </div>
                  {startup.sector && (
                    <p className="text-sm text-brand-primary font-medium truncate mb-1">{startup.sector}</p>
                  )}
                  {isNonMember && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase tracking-widest">
                      Non SO Member
                    </span>
                  )}
                </div>
              </div>
              
              <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-6 flex-1">
                {startup.description || 'No description provided.'}
              </p>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
                <div className="flex -space-x-2">
                  {startup.members?.slice(0, 3).map((member: any) => (
                    <div key={member.id} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-700 overflow-hidden" title={member.name}>
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-500">
                          {member.name?.charAt(0) || '?'}
                        </div>
                      )}
                    </div>
                  ))}
                  {startup.members?.length > 3 && (
                    <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                      +{startup.members.length - 3}
                    </div>
                  )}
                </div>
                {startup.location && (
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                    <MapPin size={12} />
                    <span className="truncate max-w-[100px]">{startup.location}</span>
                  </div>
                )}
              </div>
            </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-none shadow-xl rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Company</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Sector</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Founded</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Founders/Team</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStartups.map(startup => {
                  const isNonMember = !startup.members || startup.members.length === 0;
                  return (
                  <tr 
                    key={startup.id} 
                    onClick={() => setSelectedStartup(startup)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                          {startup.logo ? (
                            <img src={startup.logo} alt={startup.name} className="w-full h-full object-cover" />
                          ) : (
                            <Building2 size={16} className="text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors">{startup.name}</p>
                          <div className="flex items-center gap-2">
                             <p className="text-xs text-slate-500 truncate max-w-[200px]">{startup.website ? startup.website.replace(/^https?:\/\//, '') : ''}</p>
                             {isNonMember && (
                               <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase tracking-widest">
                                 Non SO Member
                               </span>
                             )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {startup.sector ? (
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-xs font-bold">
                          {startup.sector}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-sm">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      {startup.location || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                      {startup.yearFounded || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex -space-x-2">
                        {startup.members?.slice(0, 3).map((member: any) => (
                          <div key={member.id} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-700 overflow-hidden" title={member.name}>
                            {member.avatar ? (
                              <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-500">
                                {member.name?.charAt(0) || '?'}
                              </div>
                            )}
                          </div>
                        ))}
                        {startup.members?.length > 3 && (
                          <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                            +{startup.members.length - 3}
                          </div>
                        )}
                        {(!startup.members || startup.members.length === 0) && (
                          <span className="text-slate-400 text-sm">-</span>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {filteredStartups.length === 0 && (
        <div className="col-span-full py-20 text-center">
          <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 size={32} className="text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No startups found</h3>
          <p className="text-slate-500 dark:text-slate-400">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}

function ProfilesView({ user, initialSelectedUserId, onClearSelection, isPremium, setIsSubscriptionModalOpen }: { user: User, initialSelectedUserId?: number | null, onClearSelection?: () => void, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [users, setUsers] = useState<User[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const fetchData = async () => {
    try {
      const [usersData, connectionsData] = await Promise.all([
        api.get('/api/users'),
        api.get('/api/connections')
      ]);
      setUsers(usersData);
      setConnections(connectionsData);
      
      if (initialSelectedUserId) {
        const targetUser = usersData.find((u: User) => u.id === initialSelectedUserId);
        if (targetUser) {
          setSelectedUser(targetUser);
        }
      }
    } catch (err: any) {
      if (err?.message === 'PREMIUM_REQUIRED' || err?.message === 'SERVER_RESTARTING') return;
      console.error('Failed to fetch profiles data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (initialSelectedUserId && users.length > 0) {
      const targetUser = users.find((u: User) => u.id === initialSelectedUserId);
      if (targetUser) {
        setSelectedUser(targetUser);
      }
    }
  }, [initialSelectedUserId, users]);

  const handleCloseModal = () => {
    setSelectedUser(null);
    if (onClearSelection) {
      onClearSelection();
    }
  };

  const handleConnect = async (targetUserId: number) => {
    try {
      await api.post('/api/connections', { targetUserId });
      fetchData();
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Failed to send connection request', err);
    }
  };

  const handleAccept = async (targetUserId: number) => {
    try {
      await api.patch(`/api/connections/${targetUserId}/accept`, {});
      fetchData();
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Failed to accept connection', err);
    }
  };

  const handleRemove = async (targetUserId: number) => {
    try {
      await api.delete(`/api/connections/${targetUserId}`);
      fetchData();
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Failed to remove connection', err);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.bio && u.bio.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getConnectionStatus = (targetUserId: number) => {
    const conn = connections.find(c => 
      (c.user1Id === user.id && c.user2Id === targetUserId) || 
      (c.user1Id === targetUserId && c.user2Id === user.id)
    );
    if (!conn) return 'none';
    if (conn.status === 'accepted') return 'connected';
    if (conn.user1Id === user.id) return 'sent';
    return 'received';
  };

  if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Loading profiles...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Member Directory</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Connect with founders, mentors, and investors.</p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, role, or bio..." 
            className="w-full pl-12 pr-4 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border-none rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all font-medium text-slate-700 dark:text-slate-300 placeholder:text-slate-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredUsers.map(u => {
          const status = getConnectionStatus(u.id);
          return (
            <Card key={u.id} className="p-6 glass rounded-[2rem] hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center group cursor-pointer" onClick={() => setSelectedUser(u)}>
              <div className="w-24 h-24 rounded-full border-4 border-slate-50 dark:border-slate-800 shadow-md overflow-hidden bg-slate-100 dark:bg-slate-800 mb-4 group-hover:scale-105 transition-transform duration-300">
                {u.avatar ? (
                  <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-2xl">
                    {u.name?.charAt(0) || '?'}
                  </div>
                )}
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 flex items-center justify-center gap-2">
                {u.name}
                <UserBadgeIcon badge={u.badge} />
              </h3>
              <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-brand-primary/10 text-brand-primary mb-4">
                {u.role}
              </span>
              {u.bio && (
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-6 flex-1">
                  {u.bio}
                </p>
              )}
              
              <div className="w-full mt-auto pt-4 border-t border-slate-100 dark:border-slate-800" onClick={(e) => e.stopPropagation()}>
                {status === 'none' && (
                  <Button 
                    onClick={() => {
                      if (!isPremium) {
                        setIsSubscriptionModalOpen(true);
                        return;
                      }
                      handleConnect(u.id);
                    }} 
                    className="w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 relative group overflow-hidden"
                  >
                    {!isPremium && <Lock size={14} className="text-amber-400" />}
                    <UserPlus size={16} className={cn(!isPremium && "opacity-50")} /> 
                    <span className={cn(!isPremium && "opacity-50")}>Connect</span>
                    {!isPremium && (
                      <div className="absolute inset-0 bg-amber-400/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[10px] font-bold text-amber-600 uppercase tracking-tighter">Premium</span>
                      </div>
                    )}
                  </Button>
                )}
                {status === 'sent' && (
                  <Button variant="secondary" disabled className="w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 opacity-70">
                    <Clock size={16} /> Pending
                  </Button>
                )}
                {status === 'received' && (
                  <div className="flex gap-2">
                    <Button onClick={() => handleAccept(u.id)} className="flex-1 py-3 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center gap-2">
                      <Check size={16} /> Accept
                    </Button>
                    <Button variant="secondary" onClick={() => handleRemove(u.id)} className="px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-50 flex items-center justify-center">
                      <X size={16} />
                    </Button>
                  </div>
                )}
                {status === 'connected' && (
                  <Button variant="secondary" onClick={() => handleRemove(u.id)} className="w-full py-3 rounded-xl font-bold text-slate-600 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center gap-2 group/btn">
                    <UserCheck size={16} className="group-hover/btn:hidden" />
                    <UserMinus size={16} className="hidden group-hover/btn:block" />
                    <span className="group-hover/btn:hidden">Connected</span>
                    <span className="hidden group-hover/btn:block">Remove</span>
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
        {filteredUsers.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 font-medium bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-800">
            No users found matching your search.
          </div>
        )}
      </div>

      {selectedUser && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={handleCloseModal}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8 md:p-12 relative">
              <button 
                onClick={handleCloseModal}
                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <X size={20} />
              </button>
              
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-32 h-32 rounded-full border-4 border-slate-50 dark:border-slate-800 shadow-md overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                  {selectedUser.avatar ? (
                    <img src={selectedUser.avatar} alt={selectedUser.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-4xl">
                      {selectedUser.name?.charAt(0) || '?'}
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">{selectedUser.name}</h2>
                  <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-brand-primary/10 text-brand-primary mb-4">
                    {selectedUser.role}
                  </span>
                  
                  {selectedUser.bio && (
                    <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                      {selectedUser.bio}
                    </p>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedUser.email && (
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                        </div>
                        <a href={`mailto:${selectedUser.email}`} className="text-sm font-medium hover:text-brand-primary transition-colors truncate">{selectedUser.email}</a>
                      </div>
                    )}
                    
                    {selectedUser.phoneNumber && (
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                        </div>
                        <a href={`tel:${selectedUser.phoneNumber}`} className="text-sm font-medium hover:text-brand-primary transition-colors truncate">{selectedUser.phoneNumber}</a>
                      </div>
                    )}
                    
                    {selectedUser.linkedinUrl && (
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
                        </div>
                        <a href={selectedUser.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:text-brand-primary transition-colors truncate">LinkedIn Profile</a>
                      </div>
                    )}
                    
                    {selectedUser.websiteUrl && (
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M2 12h20"/></svg>
                        </div>
                        <a href={selectedUser.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:text-brand-primary transition-colors truncate">Website</a>
                      </div>
                    )}
                    
                    {selectedUser.startupName && (
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <Briefcase size={16} />
                        </div>
                        <div className="flex flex-col truncate">
                          <span className="text-sm font-medium truncate">{selectedUser.startupName}</span>
                          {selectedUser.startupRole && <span className="text-xs text-slate-400 truncate">{selectedUser.startupRole}</span>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function Modal({ children, onClose, title, size = 'md' }: { children: React.ReactNode, onClose: () => void, title?: string, size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={cn(
          "bg-white dark:bg-slate-950 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]",
          size === 'sm' ? 'w-full max-w-md' : 
          size === 'md' ? 'w-full max-w-2xl' : 
          size === 'lg' ? 'w-full max-w-4xl' : 
          'w-full max-w-6xl'
        )}
      >
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-900/50">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500">
            <X size={20} />
          </button>
        </div>
        <div className="p-8 overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

function SubscriptionModal({ isOpen, onClose, onSubscribe }: { isOpen: boolean, onClose: () => void, onSubscribe: (plan: 'monthly' | 'yearly', subscriptionId: string) => void }) {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly' | null>(null);

  useEffect(() => {
    if (isOpen && selectedPlan && (window as any).paypal) {
      const planId = selectedPlan === 'monthly' ? 'P-5GG92802GG7075606NGT2MTA' : 'P-5GG92802GG7075606NGT2MTA';
      const containerId = `paypal-button-container-${planId}`;
      
      // Clear previous buttons
      const container = document.getElementById(containerId);
      if (container) {
        container.innerHTML = '';
        (window as any).paypal.Buttons({
          style: {
            shape: 'rect',
            color: 'gold',
            layout: 'vertical',
            label: 'subscribe'
          },
          createSubscription: function(data: any, actions: any) {
            return actions.subscription.create({
              plan_id: planId
            });
          },
          onApprove: async function(data: any, actions: any) {
             onSubscribe(selectedPlan!, data.subscriptionID);
          }
        }).render(`#${containerId}`);
      }
    }
  }, [isOpen, selectedPlan]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <Card className="max-w-md w-full p-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[2.5rem] relative border-none shadow-2xl">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
        >
          <X size={20} />
        </button>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600 mx-auto mb-4">
            <CreditCard size={32} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Premium Access Required</h2>
          <p className="text-slate-500 dark:text-slate-400">Content restricted to premium users. Pay now to activate access.</p>
        </div>

        <div className="space-y-4">
          <div 
            onClick={() => setSelectedPlan('monthly')} 
            className={cn(
              "p-4 border-2 rounded-2xl cursor-pointer transition-all flex items-center justify-between group",
              selectedPlan === 'monthly' 
                ? "border-brand-primary bg-brand-primary/5 shadow-lg shadow-brand-primary/10" 
                : "border-slate-100 dark:border-slate-800 hover:border-brand-primary/50"
            )}
          >
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors">Monthly</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">$37 / month</p>
            </div>
            <div className={cn(
              "w-6 h-6 rounded-full border-2 flex items-center justify-center",
              selectedPlan === 'monthly' ? "border-brand-primary bg-slate-900 text-brand-primary" : "border-slate-300 dark:border-slate-600"
            )}>
              {selectedPlan === 'monthly' && <Check size={14} strokeWidth={4} />}
            </div>
          </div>
          
          {selectedPlan === 'monthly' && (
            <div id="paypal-button-container-P-5GG92802GG7075606NGT2MTA" className="animate-in fade-in slide-in-from-top-2"></div>
          )}

          <div 
            onClick={() => setSelectedPlan('yearly')} 
            className={cn(
              "p-4 border-2 rounded-2xl cursor-pointer transition-all flex items-center justify-between group relative overflow-hidden",
              selectedPlan === 'yearly' 
                ? "border-brand-primary bg-brand-primary/5 shadow-lg shadow-brand-primary/10" 
                : "border-slate-100 dark:border-slate-800 hover:border-brand-primary/50"
            )}
          >
            <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
              Save 15%
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors">Yearly</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">$499 / year</p>
            </div>
            <div className={cn(
              "w-6 h-6 rounded-full border-2 flex items-center justify-center",
              selectedPlan === 'yearly' ? "border-brand-primary bg-brand-primary text-slate-900" : "border-slate-300 dark:border-slate-600"
            )}>
              {selectedPlan === 'yearly' && <Check size={14} strokeWidth={4} />}
            </div>
          </div>

          {selectedPlan === 'yearly' && (
            <div id="paypal-button-container-P-5GG92802GG7075606NGT2MTA" className="animate-in fade-in slide-in-from-top-2"></div>
          )}
        </div>
      </Card>
    </div>
  );
}

// --- Main App ---

const downloadFile = async (url: string, filename?: string) => {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename || url.split('/').pop() || 'download';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(blobUrl);
  } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
    // Fallback to direct link if fetch fails
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    if (filename) a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
};

function ResetPasswordPage({ onComplete }: { onComplete: () => void }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      setToken(urlToken);
    } else {
      setError('Invalid or missing reset token.');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!token) {
      setError('Missing reset token.');
      return;
    }
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      setMessage('Password reset successfully! You can now log in.');
      setTimeout(() => {
        onComplete();
      }, 3000);
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      setError(err.message || 'Failed to reset password.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-10 shadow-2xl rounded-[2.5rem] border-none">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
            <Logo className="w-36 h-36" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">Reset Password</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Enter your new password below.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-semibold rounded-xl border border-rose-100 dark:border-rose-900/50">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-xl border border-emerald-100 dark:border-emerald-900/50">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="New Password" type="password" placeholder="••••••••" value={password} onChange={(e: any) => setPassword(e.target.value)} required />
          <Input label="Confirm Password" type="password" placeholder="••••••••" value={confirmPassword} onChange={(e: any) => setConfirmPassword(e.target.value)} required />
          <Button type="submit" disabled={isSaving || !!message} className="w-full py-4 rounded-2xl font-bold">
            {isSaving ? 'Resetting...' : 'Reset Password'}
          </Button>
          <div className="text-center mt-4">
            <button type="button" onClick={onComplete} className="text-sm text-brand-primary hover:underline font-medium">
              Back to Sign In
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function WelcomeModal({ isOpen, onClose, initialPage = 0 }: { isOpen: boolean, onClose: () => void, initialPage?: number }) {
  const [page, setPage] = useState(initialPage);

  useEffect(() => {
    if (isOpen) {
      setPage(initialPage);
    }
  }, [isOpen, initialPage]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 10 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] w-full max-w-5xl relative border border-slate-200 dark:border-slate-800"
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 z-50 p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500"
        >
          <X size={20} />
        </button>

        <div className="p-8 md:p-10 relative overflow-y-auto">
          <AnimatePresence mode="wait">
            {page === 0 ? (
              <motion.div
                key="page0"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Welcome to Startup Olympus
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                    Your comprehensive ecosystem designed to accelerate your startup journey. Explore our suite of professional tools and resources tailored for founders.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-8">
                  {/* Community & Network */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">Community & Network</h3>
                    <ul className="space-y-4">
                      <li className="flex items-start gap-3">
                        <LayoutDashboard className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Timeline</p>
                          <p className="text-xs text-slate-500">Stay updated with the latest ecosystem news.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <Users className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Groups</p>
                          <p className="text-xs text-slate-500">Join specialized founder communities.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <UserIcon className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Profiles & Directory</p>
                          <p className="text-xs text-slate-500">Discover and connect with peers and organizations.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <MessageSquare className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Messages</p>
                          <p className="text-xs text-slate-500">Direct communication with other members.</p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Growth & Programs */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">Growth & Programs</h3>
                    <ul className="space-y-4">
                      <li className="flex items-start gap-3">
                        <Rocket className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Incubation</p>
                          <p className="text-xs text-slate-500">Structured courses and modules for early-stage startups.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <TrendingUp className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Acceleration</p>
                          <p className="text-xs text-slate-500">Advanced tools for scaling, including CRM and Whiteboard.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <GraduationCap className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Mentors</p>
                          <p className="text-xs text-slate-500">Book 1-on-1 sessions with industry experts.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <UserPlus className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">SO Recruit</p>
                          <p className="text-xs text-slate-500">Find and hire top talent for your team.</p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Resources & Tools */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">Resources & Tools</h3>
                    <ul className="space-y-4">
                      <li className="flex items-start gap-3">
                        <Briefcase className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Opportunities & Events</p>
                          <p className="text-xs text-slate-500">Access grants, jobs, and ecosystem events.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <FileText className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Legal Library</p>
                          <p className="text-xs text-slate-500">Templates and documents for compliance.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <Wrench className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">Toolbox</p>
                          <p className="text-xs text-slate-500">AI-powered document generation (Pitch Decks, etc).</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <WalletIcon className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white text-sm">SO Wallet</p>
                          <p className="text-xs text-slate-500">Manage platform currency and transactions.</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="page1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Platform Badges
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                    Badges serve as verified credentials within the ecosystem. They increase your visibility, unlock premium features, and signal your progress to investors and mentors.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-4 p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 shadow-sm">
                    <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-[#CD7F32] shrink-0 border border-slate-100 dark:border-slate-700">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Bronze Badge</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">Awarded upon completion of all foundational courses. Demonstrates dedication to learning.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 shadow-sm">
                    <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 shrink-0 border border-slate-100 dark:border-slate-700">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Silver Badge</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">Awarded for successfully building and launching a product MVP.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 shadow-sm">
                    <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-yellow-500 shrink-0 border border-slate-100 dark:border-slate-700">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Gold Badge</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">Awarded upon generating consistent sales and achieving profitability.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 shadow-sm">
                    <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-indigo-500 shrink-0 border border-slate-100 dark:border-slate-700">
                      <Award size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white">Platinum Badge</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">The highest tier. Awarded to startups reaching zebra valuation and sustainable scale.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="mt-10 flex justify-between items-center pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="flex gap-2">
              <div className={cn("w-2 h-2 rounded-full transition-all", page === 0 ? "bg-slate-800 dark:bg-slate-200" : "bg-slate-300 dark:bg-slate-700")} />
              <div className={cn("w-2 h-2 rounded-full transition-all", page === 1 ? "bg-slate-800 dark:bg-slate-200" : "bg-slate-300 dark:bg-slate-700")} />
            </div>
            <div className="flex gap-3">
              {page > 0 && (
                <Button variant="secondary" onClick={() => setPage(p => p - 1)} className="px-6">Back</Button>
              )}
              {page < 1 ? (
                <Button onClick={() => setPage(p => p + 1)} className="px-6">Next</Button>
              ) : (
                <Button onClick={onClose} className="px-6">Get Started</Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const isPremium = user?.role === 'SOI Staff' || 
                    user?.role === 'Mentor' ||
                    user?.role === 'Investor' ||
                    user?.role === 'Service Provider' ||
                    user?.isPaymentExempt === 1 || 
                    (user?.subscriptionStatus === 'active' && 
                     (!user?.subscriptionExpiresAt || parseDate(user?.subscriptionExpiresAt) > new Date()));


  useEffect(() => {
    const handleRequirePremium = () => {
      setIsSubscriptionModalOpen(true);
    };
    const handleRefreshWallet = () => {
      fetchWallet();
    };
    const handleOpenWelcomeModal = (e: any) => {
      if (e.detail && e.detail.page !== undefined) {
        setWelcomeModalPage(e.detail.page);
      } else {
        setWelcomeModalPage(0);
      }
      setIsWelcomeModalOpen(true);
    };
    window.addEventListener('require-premium', handleRequirePremium);
    window.addEventListener('refresh-wallet', handleRefreshWallet);
    window.addEventListener('open-welcome-modal', handleOpenWelcomeModal);
    return () => {
      window.removeEventListener('require-premium', handleRequirePremium);
      window.removeEventListener('refresh-wallet', handleRefreshWallet);
      window.removeEventListener('open-welcome-modal', handleOpenWelcomeModal);
    };
  }, []);

  const [view, setView] = useState(() => localStorage.getItem('app-view') || 'timeline');
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const [showScrollArrow, setShowScrollArrow] = useState(false);

  useEffect(() => {
    const handleNavScroll = () => {
      if (navRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = navRef.current;
        setShowScrollArrow(scrollTop + clientHeight < scrollHeight - 10);
      }
    };
    
    setTimeout(handleNavScroll, 100);
    
    const navEl = navRef.current;
    if (navEl) {
      navEl.addEventListener('scroll', handleNavScroll);
    }
    window.addEventListener('resize', handleNavScroll);
    
    return () => {
      if (navEl) navEl.removeEventListener('scroll', handleNavScroll);
      window.removeEventListener('resize', handleNavScroll);
    };
  }, [view, user?.role]);

  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState(false);
  const [welcomeModalPage, setWelcomeModalPage] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [globalSearchResults, setGlobalSearchResults] = useState<{users: any[], views: any[]}>({users: [], views: []});
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user && !sessionStorage.getItem('hasSeenWelcomeModal')) {
      setIsWelcomeModalOpen(true);
      sessionStorage.setItem('hasSeenWelcomeModal', 'true');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('app-view', view);
  }, [view]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsGlobalSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!globalSearchQuery.trim()) {
      setGlobalSearchResults({users: [], views: []});
      return;
    }

    const fetchResults = async () => {
      try {
        const users = await api.get(`/api/connections/search?q=${encodeURIComponent(globalSearchQuery)}`);
        
        const allViews = [
          { id: 'timeline', name: 'Timeline', icon: 'Activity' },
          { id: 'groups', name: 'Groups', icon: 'Users' },
          { id: 'profiles', name: 'Profiles', icon: 'UserCircle' },
          { id: 'messages', name: 'Messages', icon: 'MessageSquare' },
          { id: 'incubation', name: 'Incubation', icon: 'Rocket' },
          { id: 'opportunities', name: 'Opportunities', icon: 'Briefcase' },
          { id: 'events', name: 'Events', icon: 'Calendar' },
          { id: 'legal', name: 'Legal Library', icon: 'FileText' },
          { id: 'mentors', name: 'Mentors', icon: 'GraduationCap' },
          { id: 'acceleration', name: 'Acceleration', icon: 'TrendingUp' },
          { id: 'sorecruit', name: 'SOrecruit', icon: 'UserPlus' },
          { id: 'toolbox', name: 'Toolbox', icon: 'Wrench' },
          { id: 'settings', name: 'Settings', icon: 'Settings' }
        ];

        const matchedViews = allViews.filter(v => v.name.toLowerCase().includes(globalSearchQuery.toLowerCase()));

        setGlobalSearchResults({ users, views: matchedViews });
      } catch (err) {
        console.error('Search error', err);
      }
    };

    const timer = setTimeout(fetchResults, 300);
    return () => clearTimeout(timer);
  }, [globalSearchQuery]);

  const isFetchingRef = useRef(false);

  useEffect(() => {
    if (user?.id) {
      // Use a small delay to prevent rapid refetching if user object updates quickly
      const timer = setTimeout(() => {
        fetchWallet();
        fetchNotifications();
      }, 1000);
      
      // Poll for notifications and wallet every 60 seconds, and only when tab is active
      const interval = setInterval(() => {
        if (!document.hidden) {
          fetchNotifications();
          fetchWallet();
        }
      }, 60000);

      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
  }, [user?.id]); // Only refetch if the user ID actually changes

  const fetchWallet = async () => {
    if (isFetchingRef.current) return;
    try {
      const data = await api.get('/api/wallet');
      setWallet(data);
      const txData = await api.get('/api/wallet/transactions');
      setTransactions(txData);
    } catch (err: any) {
      if (err?.message === 'PREMIUM_REQUIRED' || err?.message === 'SERVER_RESTARTING') return;
      console.error('Failed to fetch wallet', err);
    }
  };

  const fetchNotifications = async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    try {
      console.log('Fetching notifications...');
      const data = await api.get('/api/notifications');
      if (Array.isArray(data)) {
        setNotifications(data);
      } else {
        console.warn('Notifications data is not an array:', data);
        setNotifications([]);
      }
    } catch (err: any) {
      if (err?.message === 'PREMIUM_REQUIRED') return;
      if (err?.message === 'SERVER_RESTARTING' || err?.message?.includes('NetworkError') || err?.message?.includes('Failed to fetch') || err?.message?.includes('Rate exceeded')) return;
      console.error('Failed to fetch notifications', err);
      // Don't show toast for notification fetch errors to avoid annoying the user
      // but ensure we don't crash
      setNotifications([]);
    } finally {
      isFetchingRef.current = false;
    }
  };

  const markNotificationRead = async (id: number) => {
    await api.patch(`/api/notifications/${id}/read`, {});
    fetchNotifications();
  };

  const markAllNotificationsRead = async () => {
    await api.patch('/api/notifications/read-all', {});
    fetchNotifications();
  };

  const unreadCount = notifications.filter(n => n.isRead === 0).length;

  const handleSubscribe = async (plan: 'monthly' | 'yearly', subscriptionId: string) => {
    try {
      await api.post('/api/subscription/activate', { subscriptionId, plan });
      const updatedUser = await api.get('/api/users/me');
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setIsSubscriptionModalOpen(false);
      toast.success('Subscription activated successfully! Welcome to Premium.');
    } catch (e: any) { if (e?.message === 'PREMIUM_REQUIRED') return;
      toast.error('Failed to activate subscription. Please contact support.');
    }
  };

  const [isLoading, setIsLoading] = useState(true);
  const [runTour, setRunTour] = useState(false);
  const [isResetPassword, setIsResetPassword] = useState(false);

  useEffect(() => {
    if (window.location.pathname === '/reset-password') {
      setIsResetPassword(true);
    }
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    // Fetch fresh user data if we have a token
    if (token) {
      api.get('/api/auth/me').then(u => {
        setUser(u);
        localStorage.setItem('user', JSON.stringify(u));
      }).catch(err => {
        console.error('Failed to refresh user data', err);
        if (err?.status === 401) {
          handleLogout();
        }
      });
    }
    
    setIsLoading(false);

    // Open sidebar by default on large screens
    if (window.innerWidth >= 1024) {
      setIsSidebarOpen(true);
    }
  }, []);

  useEffect(() => {
    if (user && user.hasCompletedOnboarding === 0) {
      setRunTour(true);
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('app-view');
    sessionStorage.removeItem('hasSeenWelcomeModal');
    setUser(null);
  };

  if (isLoading) return (
    <>
      <Toaster position="top-center" richColors />
      <div className="h-screen flex items-center justify-center">Loading...</div>
    </>
  );

  if (isResetPassword) {
    return (
      <>
        <Toaster position="top-center" richColors />
        <ResetPasswordPage onComplete={() => {
          setIsResetPassword(false);
          window.history.replaceState({}, document.title, '/');
        }} />
      </>
    );
  }

  if (!user) return (
    <>
      <Toaster position="top-center" richColors />
      <AuthPage onLogin={(u, t) => {
        console.log('Login successful, setting session...', { user: u.email, tokenLength: t.length });
        localStorage.setItem('user', JSON.stringify(u));
        localStorage.setItem('token', t);
        setUser(u);
      }} />
    </>
  );

  if (user.status !== 'approved' && user.role !== 'SOI Staff') {
    return (
      <>
        <Toaster position="top-center" richColors />
        <WaitlistView user={user} onLogout={handleLogout} />
      </>
    );
  }

  if (user.isActive === 0) {
    return (
      <>
        <Toaster position="top-center" richColors />
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
          <Card className="max-w-md w-full p-8 text-center border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
            <div className="w-20 h-20 bg-rose-100 dark:bg-rose-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={40} className="text-rose-500" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-4">Account Suspended</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
              Your account has been suspended by an administrator. Please contact support for more information.
            </p>
            <Button variant="ghost" className="w-full py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50" onClick={handleLogout}>
              Sign Out
            </Button>
          </Card>
        </div>
      </>
    );
  }

  const handleJoyrideCallback = async (data: CallBackProps) => {
    const { status } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setRunTour(false);
      try {
        const updatedUser = await api.patch('/api/users/onboarding', {});
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
        console.error('Failed to update onboarding status', err);
      }
    }
  };

  const tourSteps = [
    {
      target: '.tour-timeline',
      content: 'Welcome to Startup Olympus! This is your timeline where you can see updates from other founders and mentors.',
      disableBeacon: true,
    },
    {
      target: '.tour-groups',
      content: 'Join groups to collaborate with other founders in your industry or stage.',
    },
    {
      target: '.tour-incubation',
      content: 'Access courses and modules to accelerate your startup growth.',
    },
    {
      target: '.tour-opportunities',
      content: 'Find funding, grants, and other opportunities here.',
    },
    {
      target: '.tour-wallet',
      content: 'Manage your platform wallet and transactions.',
    }
  ];

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-950 flex overflow-hidden relative">
      {/* Decorative Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-primary/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-brand-accent/10 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] rounded-full bg-indigo-500/10 blur-[100px] animate-pulse" style={{ animationDelay: '4s' }} />
      </div>
      <Toaster position="top-center" richColors />
      <Joyride
        steps={tourSteps}
        run={runTour}
        continuous={true}
        showSkipButton={true}
        showProgress={true}
        callback={handleJoyrideCallback}
        styles={{
          options: {
            primaryColor: '#0f172a',
            zIndex: 1000,
          }
        }}
      />
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 py-6 px-4 z-40 relative">
        <nav className="flex-1 flex flex-col gap-2 overflow-y-auto scrollbar-hide w-full p-1.5 bg-slate-100 dark:bg-slate-800/50 backdrop-blur-md rounded-[1.5rem] border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
          <NavSectionHeader label="Core Hub" />
          <NavItem icon={LayoutDashboard} label="Timeline" active={view === 'timeline'} onClick={() => setView('timeline')} />
          <NavItem icon={MessageSquare} label="Messages" active={view === 'messages'} onClick={() => setView('messages')} />
          <NavItem icon={UserPlus} label="Profiles" active={view === 'profiles'} onClick={() => setView('profiles')} />
          <NavItem icon={Building2} label="Org Directory" active={view === 'org-directory'} onClick={() => setView('org-directory')} />
          <NavItem icon={Rocket} label="Stride" active={view === 'groups'} onClick={() => setView('groups')} />

          <NavSectionHeader label="Growth" />
          <NavItem icon={GraduationCap} label="Incubation" active={view === 'incubation'} onClick={() => setView('incubation')} />
          <NavItem icon={Rocket} label="Acceleration" active={view === 'acceleration'} onClick={() => setView('acceleration')} />
          <NavItem icon={Users} label="Mentors" active={view === 'mentors'} onClick={() => setView('mentors')} />
          <NavItem icon={Briefcase} label="Opportunities" active={view === 'opportunities'} onClick={() => setView('opportunities')} />
          <NavItem icon={Calendar} label="Events" active={view === 'events'} onClick={() => setView('events')} />

          <NavSectionHeader label="Resources" />
          <NavItem icon={Scale} label="Legal Library" active={view === 'legal'} onClick={() => setView('legal')} />
          <NavItem icon={Search} label="SOrecruit" active={view === 'sorecruit'} onClick={() => setView('sorecruit')} />
          <NavItem icon={Wrench} label="Toolbox" active={view === 'toolbox'} onClick={() => setView('toolbox')} />
          <NavItem icon={Headphones} label="SO Concierge" active={view === 'concierge'} onClick={() => setView('concierge')} />

          <NavSectionHeader label="Account" />
          <NavItem icon={Settings} label="Settings" active={view === 'settings'} onClick={() => setView('settings')} />
          
          {user.role === 'SOI Staff' && (
            <NavItem icon={Settings} label="Admin CMS" active={view === 'admin'} onClick={() => setView('admin')} />
          )}
          {user.role === 'Service Provider' && (
            <NavItem icon={Wrench} label="Provider CMS" active={view === 'provider-cms'} onClick={() => setView('provider-cms')} />
          )}
          {user.role === 'Mentor' && (
            <NavItem icon={Briefcase} label="Mentor CMS" active={view === 'mentor-cms'} onClick={() => setView('mentor-cms')} />
          )}
        </nav>

        <div className="mt-4 flex flex-col gap-2 w-full p-1.5 bg-slate-100 dark:bg-slate-800/50 backdrop-blur-md rounded-[1.5rem] border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
          {wallet && (
            <NavItem icon={WalletIcon} label="Wallet" active={false} onClick={() => setIsWalletModalOpen(true)} />
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        <header className="bg-white/20 dark:bg-slate-950/20 backdrop-blur-2xl border-b border-white/10 dark:border-slate-800/10 flex flex-col px-4 lg:px-8 sticky top-0 z-40 transition-all duration-500">
          <div className="h-24 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 shrink-0">
              <Logo className="w-24 h-24 drop-shadow-md" />
              <div className="hidden lg:block h-8 w-px bg-slate-200/50 dark:bg-slate-800/50 mx-2"></div>
              <div className="hidden sm:block">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white capitalize tracking-tight">{view.replace('-', ' ')}</h2>
              </div>
            </div>

            <div className="flex items-center gap-4 lg:gap-6 shrink-0">
              {wallet && (
                <button 
                  onClick={() => setIsWalletModalOpen(true)}
                  className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 backdrop-blur-md border border-white/40 dark:border-slate-700/40 text-slate-900 dark:text-brand-primary hover:scale-105 transition-all shadow-sm"
                  title={`Wallet: $${wallet.balance.toLocaleString()}`}
                >
                  <WalletIcon size={18} />
                </button>
              )}
              <div className="flex-1 max-w-md hidden md:block relative" ref={searchRef}>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="Search platform..." 
                  value={globalSearchQuery}
                  onChange={(e) => {
                    setGlobalSearchQuery(e.target.value);
                    setIsGlobalSearchOpen(true);
                  }}
                  onFocus={() => setIsGlobalSearchOpen(true)}
                  className="w-full pl-11 pr-4 py-2.5 bg-white/50 dark:bg-slate-900/50 border border-white/20 dark:border-slate-800/20 rounded-2xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none text-sm dark:text-white backdrop-blur-sm"
                />
                
                <AnimatePresence>
                {isGlobalSearchOpen && globalSearchQuery.trim() && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-50"
                  >
                    <div className="max-h-96 overflow-y-auto p-2">
                      {globalSearchResults.views.length > 0 && (
                        <div className="mb-4">
                          <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Platform Content</div>
                          {globalSearchResults.views.map(v => (
                            <button
                              key={v.id}
                              onClick={() => {
                                setView(v.id);
                                setIsGlobalSearchOpen(false);
                                setGlobalSearchQuery('');
                              }}
                              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-left"
                            >
                              <div className="w-8 h-8 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center">
                                <Search size={16} />
                              </div>
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{v.name}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {globalSearchResults.users.length > 0 && (
                        <div>
                          <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Users</div>
                          {globalSearchResults.users.map(u => (
                            <button
                              key={u.id}
                              onClick={() => {
                                setView('profiles');
                                setSelectedProfileId(u.id);
                                setIsGlobalSearchOpen(false);
                                setGlobalSearchQuery('');
                              }}
                              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-left"
                            >
                              <img src={u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=random`} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                              <div>
                                <div className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                                  {u.name}
                                  <UserBadgeIcon badge={u.badge} />
                                </div>
                                <div className="text-xs text-slate-500">{u.role}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {globalSearchResults.views.length === 0 && globalSearchResults.users.length === 0 && (
                        <div className="p-4 text-center text-slate-500 text-sm">
                          No results found for "{globalSearchQuery}"
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2.5 text-slate-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-800/50 rounded-xl transition-all">
              <Search size={20} />
            </button>

            <div className="relative">
              <button 
                className="p-2.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all relative"
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-950"></span>
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
                      <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllNotificationsRead}
                          className="text-[10px] font-bold text-brand-primary uppercase tracking-wider hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                          <Bell size={32} className="mx-auto mb-3 opacity-20" />
                          <p className="text-sm">No new notifications</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                          {notifications.map(notification => (
                            <div 
                              key={notification.id} 
                              className={cn(
                                "p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer",
                                notification.isRead === 0 ? "bg-brand-primary/5 dark:bg-brand-primary/10" : ""
                              )}
                              onClick={() => {
                                markNotificationRead(notification.id);
                                if (notification.link) {
                                  setView(notification.link);
                                  setIsNotificationsOpen(false);
                                }
                              }}
                            >
                              <div className="flex gap-3">
                                <div className={cn(
                                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                                  notification.type === 'message' ? "bg-blue-100 text-blue-600" :
                                  notification.type === 'connection_request' ? "bg-purple-100 text-purple-600" :
                                  notification.type === 'event' ? "bg-amber-100 text-amber-600" :
                                  notification.type === 'group_request' ? "bg-emerald-100 text-emerald-600" :
                                  "bg-slate-100 text-slate-600"
                                )}>
                                  {notification.type === 'message' && <MessageSquare size={18} />}
                                  {notification.type === 'connection_request' && <Users size={18} />}
                                  {notification.type === 'event' && <Calendar size={18} />}
                                  {notification.type === 'group_request' && <Users size={18} />}
                                  {notification.type === 'update' && <Bell size={18} />}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">{notification.title}</p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{notification.content}</p>
                                  <p className="text-[10px] text-slate-400 mt-2 font-medium">{formatDistanceToNow(parseDate(notification.createdAt), { addSuffix: true })}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>

            <div className="flex items-center gap-3 pl-2">
              <div 
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => setView('settings')}
              >
                <div className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-800 shadow-sm overflow-hidden bg-slate-100 dark:bg-slate-800 group-hover:border-brand-primary transition-all">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-900 dark:text-white font-bold">
                      {user.name ? user.name[0] : '?'}
                    </div>
                  )}
                </div>
                <div className="hidden lg:block">
                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-1.5">
                    {user.name}
                    <UserBadgeIcon badge={user.badge || user.pendingBadge} isPending={!user.badge && !!user.pendingBadge} />
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">{user.role}</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all ml-1"
                title="Sign Out"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
          </div>
          </div>

          {/* Mobile Menu */}
          <nav className="lg:hidden flex overflow-x-auto scrollbar-hide items-center py-3 border-t border-white/10 px-4">
            <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/50 backdrop-blur-md rounded-[1.5rem] border border-slate-200/50 dark:border-slate-700/50 shadow-inner w-fit">
              <NavItem icon={LayoutDashboard} label="Timeline" active={view === 'timeline'} onClick={() => setView('timeline')} />
              <NavItem icon={MessageSquare} label="Messages" active={view === 'messages'} onClick={() => setView('messages')} />
              <NavItem icon={UserPlus} label="Profiles" active={view === 'profiles'} onClick={() => setView('profiles')} />
              <NavItem icon={Building2} label="Org Directory" active={view === 'org-directory'} onClick={() => setView('org-directory')} />
              <NavItem icon={Rocket} label="Stride" active={view === 'groups'} onClick={() => setView('groups')} />
              
              <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1 my-auto shrink-0" />
              
              <NavItem icon={GraduationCap} label="Incubation" active={view === 'incubation'} onClick={() => setView('incubation')} />
              <NavItem icon={Rocket} label="Acceleration" active={view === 'acceleration'} onClick={() => setView('acceleration')} />
              <NavItem icon={Users} label="Mentors" active={view === 'mentors'} onClick={() => setView('mentors')} />
              <NavItem icon={Briefcase} label="Opportunities" active={view === 'opportunities'} onClick={() => setView('opportunities')} />
              <NavItem icon={Calendar} label="Events" active={view === 'events'} onClick={() => setView('events')} />
              
              <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1 my-auto shrink-0" />

              <NavItem icon={Scale} label="Legal Library" active={view === 'legal'} onClick={() => setView('legal')} />
              <NavItem icon={Search} label="SOrecruit" active={view === 'sorecruit'} onClick={() => setView('sorecruit')} />
              <NavItem icon={Wrench} label="Toolbox" active={view === 'toolbox'} onClick={() => setView('toolbox')} />
              <NavItem icon={Headphones} label="SO Concierge" active={view === 'concierge'} onClick={() => setView('concierge')} />
              
              <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1 my-auto shrink-0" />

              <NavItem icon={Settings} label="Settings" active={view === 'settings'} onClick={() => setView('settings')} />
              {user && user.role === 'SOI Staff' && (
                <NavItem icon={Settings} label="Admin CMS" active={view === 'admin'} onClick={() => setView('admin')} />
              )}
              {user && user.role === 'Service Provider' && (
                <NavItem icon={Wrench} label="Provider CMS" active={view === 'provider-cms'} onClick={() => setView('provider-cms')} />
              )}
              {user && user.role === 'Mentor' && (
                <NavItem icon={Briefcase} label="Mentor CMS" active={view === 'mentor-cms'} onClick={() => setView('mentor-cms')} />
              )}
              {wallet && (
                <NavItem icon={WalletIcon} label="Wallet" active={false} onClick={() => setIsWalletModalOpen(true)} />
              )}
            </div>
          </nav>
        </header>

        <div className="marquee-container bg-slate-900/5 border-b border-slate-900/10">
          <div className="marquee-content text-slate-900 font-medium text-[10px] tracking-[0.2em] py-1.5">
            STARTUP OLYMPUS // ACCELERATING INNOVATION // JOIN THE ELITE // CONNECT WITH MENTORS // SECURE FUNDING // BUILD THE FUTURE // 
            STARTUP OLYMPUS // ACCELERATING INNOVATION // JOIN THE ELITE // CONNECT WITH MENTORS // SECURE FUNDING // BUILD THE FUTURE // 
          </div>
        </div>

        <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <>
                {view === 'timeline' && <TimelineView user={user} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} setView={setView} />}
                {view === 'groups' && <GroupsView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'profiles' && <ProfilesView user={user} initialSelectedUserId={selectedProfileId} onClearSelection={() => setSelectedProfileId(null)} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'org-directory' && <OrganisationDirectoryView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'messages' && <MessagesView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'incubation' && <IncubationView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'opportunities' && <OpportunitiesView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'events' && <EventsView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'legal' && <LegalLibraryView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'mentors' && <MentorsView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'acceleration' && <AccelerationView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'sorecruit' && <SOrecruitView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'toolbox' && <ToolboxView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
                {view === 'concierge' && <ConciergeView user={user} />}
                {view === 'provider-cms' && <ServiceProviderCMS user={user} />}
                {view === 'mentor-cms' && <MentorCMS user={user} />}
                {view === 'settings' && <SettingsView user={user} onUpdate={(u) => {
                  setUser(u);
                  localStorage.setItem('user', JSON.stringify(u));
                }} onOpenSubscription={() => setIsSubscriptionModalOpen(true)} />}
                {view === 'admin' && <AdminCMSView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />}
              </>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <WalletModal 
        isOpen={isWalletModalOpen} 
        onClose={() => setIsWalletModalOpen(false)} 
        wallet={wallet}
        transactions={transactions}
        onRefresh={fetchWallet}
      />
      <SubscriptionModal 
        isOpen={isSubscriptionModalOpen} 
        onClose={() => setIsSubscriptionModalOpen(false)} 
        onSubscribe={handleSubscribe} 
      />
      <WelcomeModal
        isOpen={isWelcomeModalOpen}
        onClose={() => setIsWelcomeModalOpen(false)}
        initialPage={welcomeModalPage}
      />
    </div>
  );
}

function NavSectionHeader({ label }: { label: string }) {
  return (
    <div className="px-5 py-1.5 mt-2 mb-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
      {label}
    </div>
  );
}

function NavItem({ icon: Icon, label, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-6 py-2.5 rounded-xl text-sm font-bold transition-all capitalize whitespace-nowrap flex items-center justify-start gap-2.5 shrink-0",
        active 
          ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-slate-900 dark:text-white shadow-md scale-[1.02]" 
          : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"
      )}
    >
      <Icon size={18} />
      {label}
    </button>
  );
}

// --- Auth Page ---

function AuthPage({ onLogin }: { onLogin: (user: User, token: string) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState(1); // 1: Info, 2: Avatar, 3: Google Role Selection
  const [formData, setFormData] = useState({ 
    email: '', 
    password: '', 
    name: '', 
    role: 'Startup Founder', 
    country: ''
  });
  const [error, setError] = useState('');
  const [googleUser, setGoogleUser] = useState<any>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const { token, user } = event.data;
        if (!user.role) {
          // New Google user needs to select role
          setGoogleUser({ token, user });
          setStep(3);
        } else {
          onLogin(user, token);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onLogin]);

  const handleGoogleLogin = async () => {
    // Open the popup immediately to avoid browser popup blockers in production/mobile
    const authWindow = window.open('', 'google_auth', 'width=600,height=700');
    try {
      const origin = window.location.origin;
      const res = await fetch(`/api/auth/google/url?origin=${encodeURIComponent(origin)}`);
      const { url } = await res.json();
      if (authWindow) {
        authWindow.location.href = url;
      } else {
        // Fallback if blocked
        window.location.href = url;
      }
    } catch (err: any) { 
      if (authWindow) authWindow.close();
      if (err?.message === 'PREMIUM_REQUIRED') return;
      setError('Failed to initialize Google login');
    }
  };

  const handleGoogleRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${googleUser.token}`
        },
        body: JSON.stringify({ role: formData.role })
      });
      const updatedUser = await res.json();
      onLogin(updatedUser, googleUser.token);
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      setError('Failed to set role');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onLogin(data.user, data.token);
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      setError(err.message);
    }
  };

  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState<React.ReactNode>('');

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotPasswordMessage('');
    setError('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotPasswordEmail })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      if (data.token) {
        setForgotPasswordMessage(
          <div className="flex flex-col gap-2">
            <span>Reset link generated. In a real app, an email would be sent. For testing, click below:</span>
            <a href={`/reset-password?token=${data.token}`} className="text-brand-primary underline font-bold break-all">
              Reset Password Link
            </a>
          </div>
        );
      } else {
        setForgotPasswordMessage(data.message || 'If an account exists, a reset link has been sent.');
      }
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      setError(err.message || 'Failed to send reset link.');
    }
  };

  if (step === 3) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Glow Backgrounds */}
        <div className="absolute top-[10%] left-[10%] w-[50vw] h-[50vw] bg-brand-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[10%] right-[10%] w-[40vw] h-[40vw] bg-brand-secondary/5 rounded-full blur-[100px] pointer-events-none" />
        
        <Card className="w-full max-w-md p-12 bg-white/[0.08] backdrop-blur-[64px] border border-white/20 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/10 ring-inset rounded-[3rem] text-center relative z-10 overflow-hidden">
          {/* Internal Reflection */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          
          <div className="flex justify-center mb-8 text-white relative z-10">
            <Logo className="w-32 h-32" forceInvert />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight mb-4">Final Step</h1>
          <p className="text-white/50 text-sm mb-10">Define your presence in the ecosystem</p>
          
          <form onSubmit={handleGoogleRoleSubmit} className="space-y-6 text-left">
            <Select 
              label="I am a..." 
              options={[
                { value: 'Startup Founder', label: 'Startup Founder' },
                { value: 'Mentor', label: 'Mentor' },
                { value: 'Service Provider', label: 'Service Provider' }
              ]} 
              value={formData.role} 
              onChange={(e: any) => setFormData({ ...formData, role: e.target.value })} 
            />
            <Button type="submit" className="w-full py-4 rounded-2xl font-black bg-brand-primary text-slate-950 hover:bg-brand-secondary transition-all">
              Complete Registration
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[10%] left-[10%] w-[50vw] h-[50vw] bg-brand-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[0%] right-[10%] w-[40vw] h-[40vw] bg-brand-secondary/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
        className="w-full max-w-5xl bg-white/[0.07] backdrop-blur-[64px] border border-white/20 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/10 ring-inset rounded-[3rem] overflow-hidden flex flex-col lg:flex-row relative z-20 min-h-[85vh] lg:min-h-0"
      >
        {/* Subtle Internal Reflection Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none z-30" />
        
        {/* Left: Brand Imagery & Hero */}
        <div className="w-full lg:w-1/2 p-3 lg:p-4 shrink-0 flex flex-col">
          <div className="relative flex-1 rounded-[2.5rem] overflow-hidden group border border-white/5 shadow-2xl">
            <img 
              src="/input_file_2.png" 
              alt="Startup Olympus Community" 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (img.src.includes('input_file_2')) {
                  img.src = '/input_file_0.png';
                } else if (img.src.includes('input_file_0')) {
                  img.src = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80';
                }
              }}
            />
            {/* Extended cinematic overlay for maximum text insurance and readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/20" />
            <div className="absolute inset-0 bg-slate-950/20" />
            
            <div className="absolute bottom-12 left-12 right-12 z-20">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-0.5 w-12 bg-brand-primary" />
                <span className="text-brand-primary text-[10px] font-black uppercase tracking-[0.4em]">The Founders' Hub</span>
              </div>
              <h1 className="text-4xl xl:text-5xl font-black text-white tracking-tighter leading-[0.85] mb-6">
                BUILD THE <br />
                <span className="text-brand-primary italic">FUTURE.</span>
              </h1>
              <p className="text-white/60 text-sm max-w-xs font-medium leading-relaxed">
                Ascend to the elite tier of global innovation. Connect, capital, and community tailored for high-growth ventures.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Auth Forms */}
        <div className="flex-1 flex flex-col justify-center p-8 lg:p-12 relative overflow-hidden">
          <div className="max-w-md mx-auto w-full">
            <div className="text-center mb-10">
              <div className="flex justify-center mb-8">
                <Logo className="w-24 h-24" forceInvert />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tighter mb-2">
                {isLogin ? 'Welcome Back' : 'Apply for Access'}
              </h2>
              <p className="text-white/40 text-xs font-medium uppercase tracking-[0.2em]">
                {isLogin ? 'Secure authentication required' : 'Enter the olympian ranks'}
              </p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                <AlertCircle size={14} className="shrink-0" />
                {error}
              </div>
            )}

            {forgotPasswordMessage && (
              <div className="mb-8 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-2xl animate-in fade-in slide-in-from-top-2">
                {forgotPasswordMessage}
              </div>
            )}

            {isForgotPassword ? (
              <form onSubmit={handleForgotPassword} className="space-y-6">
                <Input label="Email Address" type="email" placeholder="name@company.com" value={forgotPasswordEmail} onChange={(e: any) => setForgotPasswordEmail(e.target.value)} required />
                <Button type="submit" className="w-full py-4 rounded-2xl font-black bg-brand-primary text-slate-950 hover:bg-brand-secondary transition-all transform hover:scale-[1.02]">
                  SEND RESET LINK
                </Button>
                <div className="text-center">
                  <button type="button" onClick={() => setIsForgotPassword(false)} className="text-xs text-brand-primary hover:underline font-black tracking-widest uppercase">
                    Back to Terminal
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {isLogin ? (
                  <>
                    <Input label="Email Address" type="email" placeholder="name@company.com" value={formData.email} onChange={(e: any) => setFormData({ ...formData, email: e.target.value })} required />
                    <div className="relative">
                      <Input label="Password" type="password" placeholder="••••••••" value={formData.password} onChange={(e: any) => setFormData({ ...formData, password: e.target.value })} required />
                      <button type="button" onClick={() => setIsForgotPassword(true)} className="absolute top-0 right-1 text-[10px] text-brand-primary hover:underline font-black uppercase tracking-wider">
                        Recover
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 scrollbar-hide">
                    <Input label="Full Name" placeholder="John Doe" value={formData.name} onChange={(e: any) => setFormData({ ...formData, name: e.target.value })} required />
                    <Select 
                      label="I am a..." 
                      options={[
                        { value: 'Startup Founder', label: 'Startup Founder' },
                        { value: 'Mentor', label: 'Mentor' },
                        { value: 'Investor', label: 'Investor' },
                        { value: 'Service Provider', label: 'Service Provider' }
                      ]} 
                      value={formData.role} 
                      onChange={(e: any) => setFormData({ ...formData, role: e.target.value })} 
                    />
                    <Input label="Country" placeholder="e.g. Morocco" value={formData.country} onChange={(e: any) => setFormData({ ...formData, country: e.target.value })} required />
                    <Input label="Email Address" type="email" placeholder="name@company.com" value={formData.email} onChange={(e: any) => setFormData({ ...formData, email: e.target.value })} required />
                    <Input label="Password" type="password" placeholder="••••••••" value={formData.password} onChange={(e: any) => setFormData({ ...formData, password: e.target.value })} required />
                  </div>
                )}

                <Button type="submit" className="w-full py-4.5 mt-6 rounded-2xl font-black bg-brand-primary text-slate-950 hover:bg-brand-secondary transition-all transform hover:scale-[1.03] active:scale-95 shadow-[0_10px_30px_-10px_rgba(var(--brand-primary-rgb),0.5)]">
                  {isLogin ? 'Sign in' : 'INITIALIZE REGISTRATION'}
                </Button>

                {isLogin && (
                  <>
                    <div className="relative my-8">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10"></div>
                      </div>
                      <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.3em] text-white/20">
                        <span className="bg-transparent px-4">Integrations</span>
                      </div>
                    </div>

                    <button 
                      type="button"
                      onClick={handleGoogleLogin}
                      className="w-full flex items-center justify-center gap-4 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all font-black text-xs text-white uppercase tracking-widest group shadow-lg"
                    >
                      <div className="w-5 h-5 flex items-center justify-center bg-white rounded-full p-0.5 group-hover:scale-110 transition-transform">
                        <svg viewBox="0 0 24 24" className="w-full h-full">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                          />
                        </svg>
                      </div>
                      {isLogin ? "Sign in with Google" : "Sign up with Google"}
                    </button>
                  </>
                )}

                <div className="mt-12 text-center">
                  <button 
                    type="button"
                    onClick={() => { setIsLogin(!isLogin); setStep(1); setError(''); }}
                    className="text-xs font-bold text-white/40 hover:text-white transition-colors"
                  >
                    {isLogin ? "Not yet verified? " : "Already established? "}
                    <span className="text-brand-primary ml-2 uppercase tracking-widest font-black underline underline-offset-4">{isLogin ? "SIGN UP" : "Sign In"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function WaitlistView({ user, onLogout }: { user: User, onLogout: () => void }) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[10%] left-[10%] w-[50vw] h-[50vw] bg-brand-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[0%] right-[0%] w-[40vw] h-[40vw] bg-brand-secondary/5 rounded-full blur-[100px] pointer-events-none" />

      <Card className="w-full max-w-lg p-14 bg-white/[0.08] backdrop-blur-[64px] border border-white/20 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)] ring-1 ring-white/10 ring-inset rounded-[3.5rem] text-center relative z-10 overflow-hidden">
        {/* Internal Reflection */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        
        <div className="flex justify-center mb-10 relative z-10">
          <div className="w-40 h-40 bg-brand-primary/10 flex items-center justify-center rounded-[2.5rem] border border-brand-primary/20 animate-pulse">
            <Logo className="w-32 h-32" forceInvert />
          </div>
        </div>
        
        <h1 className="text-5xl font-black text-white tracking-tighter mb-4">Establishing Node</h1>
        
        <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-400 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-10 border border-amber-500/20">
          <Clock size={14} className="animate-spin-slow" />
          Verification in Progress
        </div>

        <p className="text-white/60 font-medium text-lg leading-relaxed mb-12 max-w-sm mx-auto">
          Welcome to the circle, <span className="text-white font-black">{user.name}</span>. 
          Your credentials are being authenticated by our elite oversight committee.
        </p>

        <div className="space-y-8">
          <div className="p-8 bg-white/5 rounded-[2rem] border border-white/10 text-left">
            <p className="text-sm text-white/40 leading-relaxed font-medium">
              To maintain the uncompromising quality of the Startup Olympus ecosystem, every node must be manually ratified. 
              We will transmit an activation signal once your access is cleared.
            </p>
          </div>
          <Button variant="secondary" className="w-full py-4.5 rounded-2xl font-black text-xs uppercase tracking-widest bg-white/10 border-white/10 text-white hover:bg-white/20 transition-all" onClick={onLogout}>
            ABORT AUTHENTICATION
          </Button>
        </div>
      </Card>
    </div>
  );
}

// --- Views ---

function WalletModal({ 
  isOpen, 
  onClose, 
  wallet, 
  transactions, 
  onRefresh 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  wallet: Wallet | null, 
  transactions: Transaction[],
  onRefresh: () => void
}) {
  const [activeTab, setActiveTab] = useState<'transactions' | 'transfer' | 'topup'>('transactions');
  const [transferData, setTransferData] = useState({ toUserId: '', amount: '', description: '' });
  const [topupAmount, setTopupAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const data = await api.get(`/api/users/search?q=${q}`);
    setSearchResults(data);
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferData.toUserId || !transferData.amount) return;
    setIsProcessing(true);
    try {
      await api.post('/api/wallet/transfer', {
        toUserId: parseInt(transferData.toUserId),
        amount: parseFloat(transferData.amount),
        description: transferData.description
      });
      onRefresh();
      setActiveTab('transactions');
      setTransferData({ toUserId: '', amount: '', description: '' });
      toast.success('Transfer successful!');
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      toast.error('Transfer failed. Check balance or recipient.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTopup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topupAmount) return;
    setIsProcessing(true);
    try {
      await api.post('/api/wallet/topup', { amount: parseFloat(topupAmount) });
      onRefresh();
      setActiveTab('transactions');
      setTopupAmount('');
      toast.success('Top-up successful!');
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      toast.error('Top-up failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen || !wallet) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 bg-gradient-to-br from-slate-900 to-slate-800 text-white relative">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={20} />
          </button>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
              <CreditCard className="text-amber-400" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Digital Wallet</h2>
              <p className="text-white/60 text-xs font-mono">{wallet.referenceNumber}</p>
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] font-bold mb-1">Available Balance</p>
              <p className="text-5xl font-black tracking-tighter">${wallet.balance.toLocaleString()}</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setActiveTab('topup')}
                className="px-4 py-2 bg-white text-slate-900 rounded-xl text-xs font-bold hover:bg-amber-400 transition-colors"
              >
                Top Up
              </button>
              <button 
                onClick={() => setActiveTab('transfer')}
                className="px-4 py-2 bg-white/10 text-white rounded-xl text-xs font-bold hover:bg-white/20 transition-colors"
              >
                Send Money
              </button>
            </div>
          </div>
        </div>

        <div className="flex border-b border-slate-100 dark:border-slate-800">
          <button 
            onClick={() => setActiveTab('transactions')}
            className={cn(
              "flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2",
              activeTab === 'transactions' ? "border-brand-primary text-brand-primary" : "border-transparent text-slate-400"
            )}
          >
            History
          </button>
          <button 
            onClick={() => setActiveTab('transfer')}
            className={cn(
              "flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2",
              activeTab === 'transfer' ? "border-brand-primary text-brand-primary" : "border-transparent text-slate-400"
            )}
          >
            Transfer
          </button>
          <button 
            onClick={() => setActiveTab('topup')}
            className={cn(
              "flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all border-b-2",
              activeTab === 'topup' ? "border-brand-primary text-brand-primary" : "border-transparent text-slate-400"
            )}
          >
            Top Up
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'transactions' && (
            <div className="space-y-4">
              {transactions.length === 0 ? (
                <div className="text-center py-12 opacity-40">
                  <History size={48} className="mx-auto mb-4" />
                  <p className="text-sm font-medium">No transactions yet</p>
                </div>
              ) : (
                transactions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        tx.type === 'topup' ? "bg-emerald-100 text-emerald-600" : 
                        tx.type === 'purchase' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                      )}>
                        {tx.type === 'topup' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{tx.description}</p>
                        <p className="text-[10px] text-slate-500 font-medium">
                          {tx.type === 'transfer' ? (tx.toWalletId === wallet.id ? `From ${tx.fromUserName}` : `To ${tx.toUserName}`) : tx.type.toUpperCase()}
                          {' • '}{formatDistanceToNow(parseDate(tx.createdAt))} ago
                        </p>
                      </div>
                    </div>
                    <p className={cn(
                      "font-bold",
                      tx.toWalletId === wallet.id ? "text-emerald-600" : "text-rose-600"
                    )}>
                      {tx.toWalletId === wallet.id ? '+' : '-'}${tx.amount.toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'transfer' && (
            <form onSubmit={handleTransfer} className="space-y-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search recipient by name or email..." 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all text-sm"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto">
                    {searchResults.map(u => (
                      <button 
                        key={u.id}
                        type="button"
                        className="w-full p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                        onClick={() => {
                          setTransferData({ ...transferData, toUserId: u.id.toString() });
                          setSearchQuery(u.name);
                          setSearchResults([]);
                        }}
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center text-slate-400 font-bold">
                          {u.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            {u.name}
                            <UserBadgeIcon badge={u.badge} />
                          </p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Input 
                label="Amount ($)" 
                type="number" 
                placeholder="0.00" 
                value={transferData.amount} 
                onChange={(e: any) => setTransferData({ ...transferData, amount: e.target.value })} 
                required 
              />
              <Input 
                label="Description (Optional)" 
                placeholder="What's this for?" 
                value={transferData.description} 
                onChange={(e: any) => setTransferData({ ...transferData, description: e.target.value })} 
              />
              <Button type="submit" disabled={isProcessing} className="w-full py-4 rounded-2xl">
                {isProcessing ? 'Processing...' : 'Confirm Transfer'}
              </Button>
            </form>
          )}

          {activeTab === 'topup' && (
            <div className="space-y-8">
              <div className="p-6 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-100 dark:border-amber-900/50">
                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
                  To top up your wallet, please use the PayPal button below. Once your payment is successful, click "Refresh Balance" to see your updated funds.
                </p>
              </div>

              <div className="flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                <style>{`.pp-MHSCH7VG7V3S2{text-align:center;border:none;border-radius:1.5rem;min-width:11.625rem;padding:0 2rem;height:3.125rem;font-weight:bold;background-color:#FFD140;color:#000000;font-family:"Helvetica Neue",Arial,sans-serif;font-size:1.125rem;line-height:1.5rem;cursor:pointer;}`}</style>
                <form action="https://www.paypal.com/ncp/payment/MHSCH7VG7V3S2" method="post" target="_blank" className="flex flex-col items-center gap-4">
                  <input className="pp-MHSCH7VG7V3S2" type="submit" value="Supply Wallet" />
                  <img src="https://www.paypalobjects.com/images/Debit_Credit.svg" alt="cards" className="h-8" />
                  <section className="text-[10px] text-slate-500 flex items-center gap-1"> 
                    Optimisé par <img src="https://www.paypalobjects.com/paypal-ui/logos/svg/paypal-wordmark-color.svg" alt="paypal" className="h-3 inline-block"/>
                  </section>
                </form>
              </div>

              <div className="flex flex-col gap-4">
                <Button 
                  onClick={() => {
                    onRefresh();
                    toast.info('Checking for updated balance...');
                  }} 
                  className="w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2"
                >
                  <RefreshCw size={18} className={isProcessing ? "animate-spin" : ""} />
                  Refresh Balance
                </Button>
                <p className="text-[10px] text-center text-slate-400 mt-3 uppercase tracking-widest font-bold">
                  Click after completing your PayPal payment
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function TimelineView({ user, setIsSubscriptionModalOpen, setView }: { user: User, setIsSubscriptionModalOpen: (open: boolean) => void, setView: (view: string) => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [hashtags, setHashtags] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [showHashtagInput, setShowHashtagInput] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [networkConnections, setNetworkConnections] = useState<any[]>([]);
  const [ecosystemEvents, setEcosystemEvents] = useState<Event[]>([]);
  const [filter, setFilter] = useState<'all' | 'verified' | 'mentors' | 'badges'>('all');
  const [myStartup, setMyStartup] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchPosts = async () => {
    const data = await api.get('/api/posts');
    setPosts(data);
  };

  const fetchStartupData = async () => {
    try {
      const startups = await api.get('/api/startups');
      const userStartup = startups.find((s: any) => s.members?.some((m: any) => m.id === user.id));
      if (userStartup) {
        setMyStartup(userStartup);
      }
    } catch (err) {
      console.error("Failed to fetch startup data", err);
    }
  };

  const fetchNetworkConnections = async () => {
    try {
      const data = await api.get('/api/connections');
      const accepted = data.filter((c: any) => c.status === 'accepted');
      const network = accepted.map((c: any) => {
        const isUser1 = c.user1Id === user.id;
        return {
          id: isUser1 ? c.user2Id : c.user1Id,
          name: isUser1 ? c.user2Name : c.user1Name,
          avatar: isUser1 ? c.user2Avatar : c.user1Avatar,
          role: isUser1 ? c.user2Role : c.user1Role,
        };
      });
      setNetworkConnections(network);
    } catch (err: any) {
      if (err?.message === 'SERVER_RESTARTING') return;
      console.error('Failed to fetch network connections', err);
    }
  };

  const calculateProfileCompletion = () => {
    const accountFields = [
      { key: 'Name', value: user.name },
      { key: 'Country', value: user.country },
      { key: 'Phone', value: user.phoneNumber },
      { key: 'LinkedIn', value: user.linkedinUrl },
      { key: 'Website', value: user.websiteUrl },
      { key: 'Role', value: user.startupRole },
      { key: 'Bio', value: user.bio },
      { key: 'Avatar', value: user.avatar }
    ];

    const startupFields = [
      { key: 'Startup Name', value: myStartup?.name },
      { key: 'Website', value: myStartup?.website },
      { key: 'Year Founded', value: myStartup?.yearFounded },
      { key: 'Location', value: myStartup?.location },
      { key: 'Sector', value: myStartup?.sector },
      { key: 'Product', value: myStartup?.product },
      { key: 'Startup Description', value: myStartup?.description },
      { key: 'Startup Logo', value: myStartup?.logo }
    ];

    const allFields = [...accountFields, ...startupFields];
    const filledFields = allFields.filter(f => f.value && String(f.value).trim() !== '');
    const missingFields = allFields.filter(f => !f.value || String(f.value).trim() === '').map(f => f.key);
    
    return {
      percentage: Math.round((filledFields.length / allFields.length) * 100),
      missingFiles: missingFields
    };
  };

  const { percentage: completionPercentage, missingFiles: missingProfileFields } = calculateProfileCompletion();

  const fetchEcosystemEvents = async () => {
    try {
      const data = await api.get('/api/events');
      setEcosystemEvents(data.slice(0, 3));
    } catch (err) {
      console.error("Failed to fetch events", err);
    }
  };

  useEffect(() => { 
    fetchPosts();
    fetchNetworkConnections();
    fetchStartupData();
    fetchEcosystemEvents();
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    await api.post('/api/posts', { 
      content: newPost,
      mediaUrl: mediaUrl.trim() || undefined,
      mediaType: mediaUrl.trim() ? 'image' : undefined,
      hashtags: hashtags.trim() || undefined
    });
    setNewPost('');
    setMediaUrl('');
    setHashtags('');
    setShowUrlInput(false);
    setShowHashtagInput(false);
    fetchPosts();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      toast.error('Only PNG and JPEG images are allowed.');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });
      const data = await response.json();
      if (data.url) {
        setMediaUrl(data.url);
        setShowUrlInput(false);
      }
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePost = (postId: number) => {
    toast('Are you sure you want to delete this post?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/posts/${postId}`);
          fetchPosts();
        }
      }
    });
  };

  const handleLike = async (postId: number, type?: string) => {
    await api.post(`/api/posts/${postId}/like`, { type });
    fetchPosts();
  };

  const filteredPosts = posts.filter(post => {
    if (filter === 'verified') return post.isVerified;
    if (filter === 'mentors') return post.userRole === 'Mentor';
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-0 overflow-hidden glass rounded-[2rem] transition-all duration-500 hover:shadow-2xl hover:border-brand-primary/30 border border-slate-100 dark:border-slate-800">
            <div className="p-4 sm:p-6 pb-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-1">
                Welcome Back, <span className="text-slate-900 dark:text-white">{user.name.split(' ')[0]}</span>! 👋
              </h2>
            </div>
            <form onSubmit={handlePost} className="flex flex-col">
              <div className="px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col gap-3">
                <div className="flex gap-3 sm:gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold text-base sm:text-lg shrink-0 border border-slate-100 dark:border-slate-700 mt-1">
                    {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover rounded-xl" /> : (user.name ? user.name[0] : '?')}
                  </div>
                  <textarea 
                    placeholder="What's your latest stride? Share updates, wins, or seek guidance..." 
                    className="w-full bg-transparent focus:bg-slate-50/50 dark:focus:bg-slate-800/30 rounded-lg transition-all outline-none resize-none h-20 sm:h-24 text-slate-700 dark:text-slate-200 text-base font-medium placeholder:text-slate-400 py-2 px-2 sm:px-3 pt-3"
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                  />
                </div>
                {showUrlInput && !mediaUrl.startsWith('/uploads') && (
                  <div className="flex flex-col gap-3 sm:ml-16">
                    <input 
                      type="url"
                      placeholder="Paste image or video URL..."
                      className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg outline-none text-sm"
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                    />
                  </div>
                )}
                {mediaUrl && (
                  <div className="flex flex-col gap-3 sm:ml-16">
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden group">
                      <img src={mediaUrl} className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setMediaUrl('')}
                        className="absolute top-1 right-1 p-1 bg-rose-500 text-white rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  </div>
                )}
                {showHashtagInput && (
                  <div className="flex gap-3 sm:ml-16">
                    <input 
                      type="text"
                      placeholder="Add hashtags (e.g. #startup #funding)"
                      className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg outline-none text-sm"
                      value={hashtags}
                      onChange={(e) => setHashtags(e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div className="px-4 sm:px-6 py-3 sm:py-4 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/50">
                <div className="flex gap-2 w-full sm:w-auto">
                  <input 
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/png, image/jpeg"
                    onChange={handleFileUpload}
                  />
                  <button 
                    type="button" 
                    onClick={() => fileInputRef.current?.click()} 
                    className={cn("flex-1 sm:flex-none flex justify-center p-2.5 sm:p-3 rounded-xl transition-all border border-slate-200 dark:border-slate-700 sm:border-transparent text-slate-500 hover:text-brand-primary hover:bg-brand-primary/10 hover:border-brand-primary/30 bg-white dark:bg-slate-900 sm:bg-transparent", isUploading && "animate-pulse")}
                    title="Upload Image"
                  >
                    <ImageIcon size={18} className="sm:w-4 sm:h-4 w-4 h-4" />
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowUrlInput(!showUrlInput)} 
                    className={cn("flex-1 sm:flex-none flex justify-center p-2.5 sm:p-3 rounded-xl transition-all border sm:border-transparent bg-white dark:bg-slate-900 sm:bg-transparent hover:border-brand-primary/30", showUrlInput ? "text-brand-primary bg-brand-primary/10 border-brand-primary/30" : "text-slate-500 hover:text-brand-primary hover:bg-brand-primary/10 border-slate-200 dark:border-slate-700")}
                    title="Add Media Link"
                  >
                    <LinkIcon size={18} className="sm:w-4 sm:h-4 w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setShowHashtagInput(!showHashtagInput)} className={cn("flex-1 sm:flex-none flex justify-center p-2.5 sm:p-3 rounded-xl transition-all border sm:border-transparent bg-white dark:bg-slate-900 sm:bg-transparent hover:border-brand-primary/30", showHashtagInput ? "text-brand-primary bg-brand-primary/10 border-brand-primary/30" : "text-slate-500 hover:text-brand-primary hover:bg-brand-primary/10 border-slate-200 dark:border-slate-700")}>
                    <Hash size={18} className="sm:w-4 sm:h-4 w-4 h-4" />
                  </button>
                </div>
                <Button 
                  type="submit" 
                  disabled={!newPost.trim() || isUploading} 
                  className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl font-bold text-sm shadow-xl shadow-brand-primary/20"
                >
                  Post
                </Button>
              </div>
            </form>
          </Card>

          <div className="flex items-center justify-between">
            <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar no-scrollbar w-full sm:-mx-0 sm:px-0 -mx-4 px-4 mask-edges-horizontal">
              <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/50 backdrop-blur-md rounded-[1.5rem] border border-slate-200/50 dark:border-slate-700/50 shadow-inner w-fit">
                {[
                  { id: 'all', label: 'Feed', icon: LayoutGrid },
                  { id: 'verified', label: 'Verified', icon: ShieldCheck },
                  { id: 'mentors', label: 'Mentors', icon: GraduationCap },
                  { id: 'badges', label: 'Badges', icon: Award }
                ].map(f => (
                  <button 
                    key={f.id}
                    onClick={() => setFilter(f.id as any)}
                    className={cn(
                      "px-6 py-2.5 rounded-xl text-sm font-bold transition-all capitalize whitespace-nowrap flex items-center justify-start gap-2.5 shrink-0",
                      filter === f.id 
                        ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-slate-900 dark:text-white shadow-md scale-[1.02]" 
                        : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"
                    )}
                  >
                    <f.icon size={18} />
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {filter === 'badges' ? (
              <BadgeRequestForm user={user} />
            ) : filteredPosts.length > 0 ? (
              filteredPosts.map(post => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  user={user} 
                  onLike={(type) => handleLike(post.id, type)} 
                  onDelete={() => handleDeletePost(post.id)} 
                  onUpdate={fetchPosts}
                />
              ))
            ) : (
              <div className="text-center py-20 bg-slate-50/50 dark:bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-4 transition-all hover:border-brand-primary/30 hover:bg-slate-50 dark:hover:bg-slate-900">
                <div className="w-16 h-16 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600 shadow-sm">
                  <LayoutGrid size={24} />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-bold text-base">No activities detected here. Pioneer the discussion.</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="p-0 overflow-hidden glass rounded-[2rem] transition-all duration-500 shadow-sm border border-slate-200/50 dark:border-slate-700/50 hover:shadow-xl relative group">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity pointer-events-none group-hover:scale-110 duration-700">
               <UserIcon size={120} />
            </div>
            <div className="p-6 relative z-10">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <div className="flex relative w-2 h-2">
                  <div className="absolute inset-0 bg-brand-primary rounded-full animate-ping opacity-75"></div>
                  <div className="relative w-2 h-2 bg-brand-primary rounded-full"></div>
                </div>
                Profile Setup
              </h3>
              
              <div className="flex items-center gap-4 mb-5">
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" className="fill-none stroke-slate-100 dark:stroke-slate-800" strokeWidth="8" />
                    <circle 
                      cx="50" cy="50" r="45" 
                      className="fill-none stroke-brand-primary transition-all duration-1000 ease-out" 
                      strokeWidth="8" 
                      strokeLinecap="round" 
                      strokeDasharray={283} 
                      strokeDashoffset={283 - (283 * completionPercentage) / 100} 
                    />
                  </svg>
                  <span className="absolute text-sm font-black text-slate-900 dark:text-white tracking-tighter">{completionPercentage}%</span>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-1">
                    {completionPercentage === 100 ? 'All Set!' : 'Incomplete'}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium leading-snug">
                    {completionPercentage === 100 ? 'Your profile is ready.' : 'Unlock maximum visibility.'}
                  </p>
                </div>
              </div>

              {completionPercentage < 100 && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/50">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Pending Tasks</p>
                  <div className="space-y-2">
                    {missingProfileFields.slice(0, 3).map(field => (
                      <div key={field} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 group/item hover:border-brand-primary/30 transition-colors">
                        <div className="flex items-center gap-2.5">
                           <div className="w-4 h-4 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-600 flex-shrink-0" />
                           <span className="text-xs font-bold text-slate-600 dark:text-slate-300 group-hover/item:text-slate-900 dark:group-hover/item:text-white transition-colors">{field}</span>
                        </div>
                        <button onClick={() => setView('settings')} className="text-[9px] font-black text-slate-400 uppercase tracking-wider group-hover/item:text-brand-primary transition-colors hover:underline">Add</button>
                      </div>
                    ))}
                    {missingProfileFields.length > 3 && (
                      <div className="text-center pt-2 text-[10px] font-bold text-slate-400">
                        +{missingProfileFields.length - 3} more items
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 glass rounded-[2rem] transition-all duration-500 hover:shadow-2xl hover:border-brand-primary/30">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              Your Network
            </h3>
            <div className="space-y-4">
              {networkConnections.slice(0, 6).map(u => (
                <div key={u.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                  <div className="w-10 h-10 rounded-xl border-2 border-white dark:border-slate-800 shadow-sm overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold text-base">
                    {u.avatar ? (
                      <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      u.name ? u.name[0] : '?'
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-brand-primary transition-colors flex items-center gap-1.5">
                      {u.name}
                      <UserBadgeIcon badge={u.badge} />
                    </p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] truncate mt-0.5">{u.role}</p>
                  </div>
                </div>
              ))}
              {networkConnections.length > 6 && (
                <button className="w-full py-2.5 text-[10px] font-black text-slate-400 hover:text-brand-primary uppercase tracking-[0.2em] transition-colors border-t border-slate-50 dark:border-slate-800 mt-2 pt-4">
                  View all connections
                </button>
              )}
            </div>
          </Card>

          <Card className="p-6 glass rounded-[2rem] transition-all duration-500 hover:shadow-2xl hover:border-brand-primary/30">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Award size={14} className="text-brand-primary" />
                Platform Badges
              </h3>
            </div>
            <div className="space-y-6">
              <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                Earn verified credentials to increase your visibility, unlock premium features, and signal your progress.
              </p>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[#CD7F32] shadow-sm z-40 hover:-translate-y-1 transition-transform cursor-pointer"><Award size={18} /></div>
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-slate-400 shadow-sm z-30 hover:-translate-y-1 transition-transform cursor-pointer"><Award size={18} /></div>
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-yellow-500 shadow-sm z-20 hover:-translate-y-1 transition-transform cursor-pointer"><Award size={18} /></div>
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-indigo-500 shadow-sm z-10 hover:-translate-y-1 transition-transform cursor-pointer"><Award size={18} /></div>
                </div>
              </div>
              <Button 
                variant="secondary"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-welcome-modal', { detail: { page: 1 } }));
                }}
                className="w-full py-3 rounded-xl font-bold text-sm"
              >
                View Badge Requirements
              </Button>
            </div>
          </Card>

          <Card className="p-6 glass rounded-[2rem] transition-all duration-500 hover:shadow-2xl hover:border-brand-primary/30">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
              <Calendar size={14} className="text-brand-primary" />
              Ecosystem Events
            </h3>
            <div className="space-y-6">
              {ecosystemEvents.length > 0 ? ecosystemEvents.map((event, i) => {
                const colorMap: Record<string, string> = {
                  'event': 'bg-brand-primary',
                  'workshop': 'bg-indigo-500',
                  'webinar': 'bg-emerald-500',
                  'networking': 'bg-amber-500',
                  'default': 'bg-slate-500'
                };
                return (
                <div key={i} className="flex gap-3 group cursor-pointer" onClick={() => setView('events')}>
                  <div className={cn("w-1 h-10 rounded-full shrink-0", colorMap[event.type?.toLowerCase()] || colorMap['default'])}></div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors leading-tight">{event.title}</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{event.date} {event.startTime}</span>
                      <span className="text-[8px] font-black bg-slate-50 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-700">{event.type}</span>
                    </div>
                  </div>
                </div>
              )}) : (
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center py-4">No upcoming events.</p>
              )}
            </div>
            <Button onClick={() => setView('events')} variant="secondary" className="w-full mt-8 py-3 rounded-xl font-bold border-slate-100 dark:border-slate-800 text-sm">
              View Calendar
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

const UserAvatar = ({ name, avatar, size = 32 }: { name: string, avatar?: string, size?: number }) => (
  <div className="flex items-center justify-center rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700" style={{ width: size, height: size }}>
    {avatar ? (
      <img src={avatar} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
    ) : (
      <span className="text-[10px] font-bold text-slate-500 uppercase">{name.substring(0, 2)}</span>
    )}
  </div>
);

function StrideMomentum({ groupId, user, setActiveTab }: { groupId: number, user: User, setActiveTab: (tab: any) => void }) {
  const [memberInfo, setMemberInfo] = useState<GroupMember | null>(null);
  const [groupInfo, setGroupInfo] = useState<Group | null>(null);
  const [sprints, setSprints] = useState<StrideSprint[]>([]);
  const [momentumData, setMomentumData] = useState<any[]>([]);
  const [recentMilestones, setRecentMilestones] = useState<StrideMilestone[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [g, mems, s, mom, mstones] = await Promise.all([
          api.get(`/api/groups/${groupId}`),
          api.get(`/api/groups/${groupId}/members`),
          api.get(`/api/stride/${groupId}/sprints`),
          api.get(`/api/stride/${groupId}/momentum`),
          api.get(`/api/stride/${groupId}/milestones`)
        ]);
        setGroupInfo(g);
        setMembers(mems);
        const me = mems.find((m: any) => m.id === user.id);
        setMemberInfo(me);
        setSprints(s);
        setMomentumData(mom);
        setRecentMilestones(mstones.slice(0, 4));
      } catch (err) {
        console.error("Failed to fetch stride momentum data", err);
      }
    };
    fetchData();
  }, [groupId, user.id]);

  const progress = groupInfo ? ((groupInfo.exp || 0) % 1000) / 10 : 0;
  const pointsThisWeek = momentumData
    .filter(d => {
      const date = new Date(d.activityDate);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return date >= sevenDaysAgo;
    })
    .reduce((sum, d) => sum + Number(d.totalPoints), 0);

  const heatmapData = Array.from({ length: 28 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (27 - i));
    const dateStr = date.toISOString().split('T')[0];
    const log = momentumData.find(d => d.activityDate && d.activityDate.split('T')[0] === dateStr);
    return {
      date: dateStr,
      points: log ? log.totalPoints : 0,
      opacity: log ? Math.min(0.2 + (log.totalPoints / 100) * 0.8, 0.9) : 0.05
    };
  });

  return (
    <div className="space-y-8 pb-10 max-w-7xl mx-auto">
      {/* Refined Pro Header */}
      <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-8 mt-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
             <span className="text-[10px] font-black text-brand-primary tracking-[0.2em] uppercase">Intelligence Engine</span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Momentum <span className="text-slate-400">Pulse</span>
          </h2>
          <p className="text-slate-500 font-medium text-sm">Quantified velocity and output of your organization.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="flex -space-x-2">
            {members.slice(0, 4).map((m, i) => (
              <div key={i} className="ring-2 ring-white dark:ring-slate-900 rounded-full">
                <UserAvatar name={m.name} avatar={m.avatar} size={36} />
              </div>
            ))}
          </div>
          <div className="pr-4 py-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Active Builders</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {Math.floor(Math.random() * members.length) + 1} Shippers online
            </p>
          </div>
        </div>
      </div>

      {/* Grid Stats - Professional Minimalist */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Main Stats Row */}
        <Card className="md:col-span-4 p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Continuity</p>
            <Flame size={18} className="text-brand-primary" />
          </div>
          <div>
            <h3 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
              {memberInfo?.streakCount || 0} <span className="text-lg font-bold text-slate-400 block mt-1 uppercase">Day Streak</span>
            </h3>
          </div>
          <div className="flex gap-1.5 h-1.5">
             {[...Array(14)].map((_, i) => (
               <div key={i} className={cn("flex-1 rounded-full", i < (memberInfo?.streakCount || 0) % 14 ? "bg-brand-primary" : "bg-slate-100 dark:bg-slate-800")} />
             ))}
          </div>
        </Card>

        <Card className="md:col-span-5 p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Tier Progress (LVL {groupInfo?.level || 1})</p>
            <Rocket size={18} className="text-slate-400" />
          </div>
          <div className="space-y-4">
             <div className="flex justify-between items-end">
                <span className="text-3xl font-black text-slate-900 dark:text-white">{(groupInfo?.level || 1) * 1000 - (groupInfo?.exp || 0)} <span className="text-sm font-bold text-slate-400">XP Left</span></span>
                <span className="text-xs font-bold text-slate-500">{progress}%</span>
             </div>
             <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-brand-primary"
                />
             </div>
          </div>
        </Card>

        <Card className="md:col-span-3 p-8 bg-slate-900 text-white rounded-3xl shadow-xl flex flex-col justify-between border-none">
           <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Weekly Velocity</p>
              <h3 className="text-4xl font-black text-brand-primary">+{pointsThisWeek}</h3>
           </div>
           <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-emerald-500" />
              <span className="text-[10px] font-black text-emerald-500 tracking-widest uppercase">UP 12% VS LW</span>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Section */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="p-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight uppercase">Output Heatmap</h3>
                <p className="text-xs text-slate-500 font-medium">Daily verified activity across 28 days.</p>
              </div>
              <Button variant="ghost" className="text-[10px] font-black text-slate-400 uppercase tracking-widest border border-slate-100 dark:border-slate-800 px-4 h-8 rounded-lg" onClick={() => setActiveTab('milestones')}>
                Historical Records
              </Button>
            </div>
            
            <div className="grid grid-cols-7 gap-3 mb-10 overflow-x-auto pb-4 sm:pb-0 sm:overflow-visible">
              {heatmapData.map((day, i) => (
                <div 
                  key={i} 
                  className="aspect-square rounded-xl transition-all border border-slate-50 dark:border-slate-800/50 cursor-crosshair relative group/tip shadow-sm"
                  style={{ backgroundColor: day.points > 0 ? `rgba(var(--brand-primary-rgb), ${day.opacity})` : 'transparent' }}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-3 py-2 bg-slate-900 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover/tip:opacity-100 pointer-events-none z-50 whitespace-nowrap shadow-2xl">
                    {format(new Date(day.date), 'MMM d')}: {day.points} Points
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/60">
              <div className="flex gap-3">
                 {[0.05, 0.25, 0.5, 0.75, 1].map(o => (
                    <div key={o} className="w-4 h-4 rounded-md" style={{ backgroundColor: `rgba(var(--brand-primary-rgb), ${o})` }} />
                 ))}
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Velocity Density Scale</span>
            </div>
          </Card>

          {/* SOBER VICTORIES */}
          <div className="space-y-6">
            <h3 className="text-lg font-black text-slate-900 dark:text-white px-2 tracking-tight uppercase">Platform Victories</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentMilestones.map((win, idx) => (
                <Card key={idx} className="p-8 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl shadow-sm flex flex-col gap-6 group hover:border-brand-primary/30 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400 group-hover:text-brand-primary transition-colors">
                      {win.type === 'funding' && <DollarSign size={20} />}
                      {win.type === 'launch' && <Rocket size={20} />}
                      {win.type === 'hire' && <Users size={20} />}
                      {win.type === 'other' && <Award size={20} />}
                    </div>
                    <span className="text-[9px] font-black text-slate-400 uppercase bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-full">{win.type}</span>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{win.title}</h4>
                    <p className="text-sm text-slate-500 font-medium line-clamp-2 leading-relaxed">{win.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800 mt-auto">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{(win as any).userName}</span>
                    <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest">{format(new Date(win.date), 'MMM d')}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Professional Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <Target size={20} className="text-brand-primary" />
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight uppercase">My Commitments</h3>
            </div>
            
            <div className="space-y-6">
              {sprints.filter(s => s.userId === user.id).slice(0, 1).map(sprint => (
                <div key={sprint.id} className="space-y-6">
                  <div className="space-y-5">
                    {[sprint.win1, sprint.win2, sprint.win3].map((win, idx) => {
                      const statusKey = `status${idx+1}` as keyof StrideSprint;
                      const isDone = !!sprint[statusKey];
                      return (
                        <div key={idx} className="flex gap-4 items-start group/it cursor-pointer" onClick={() => setActiveTab('sprints')}>
                          <div className={cn(
                            "mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0", 
                            isDone ? "bg-brand-primary border-brand-primary text-slate-950" : "border-slate-200 dark:border-slate-700 group-hover/it:border-brand-primary/50"
                          )}>
                            {isDone && <Check size={12} strokeWidth={4} />}
                          </div>
                          <p className={cn("text-xs font-bold leading-relaxed", isDone ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-300")}>
                            {win}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  <Button variant="secondary" className="w-full text-[10px] font-black uppercase tracking-widest py-3.5 rounded-xl border-slate-100 dark:border-slate-800" onClick={() => setActiveTab('sprints')}>
                    Update Task Status
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
             <div className="flex items-center gap-3 mb-6">
               <MessageSquare size={20} className="text-brand-primary" />
               <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight uppercase">Direct Comms</h3>
             </div>
             <div className="space-y-6">
                <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Thread</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic border-l-2 border-brand-primary pl-4 py-1">
                       "Just shared a new GTM playbook in the growth section. Let's scale!"
                    </p>
                    <div className="flex items-center gap-2">
                       <UserAvatar name="Alex" size={20} />
                       <span className="text-[9px] font-black text-slate-500 uppercase">Alex • 2m ago</span>
                    </div>
                </div>
                <Button variant="secondary" className="w-full text-[10px] font-black uppercase tracking-widest py-3.5 rounded-xl" onClick={() => setActiveTab('chat')}>
                   Enter Channel
                </Button>
             </div>
          </Card>

          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/50 rounded-3xl">
             <div className="flex items-start gap-4">
                <Info size={16} className="text-slate-400 mt-0.5" />
                <p className="text-xs font-medium text-slate-500 leading-relaxed">
                  Consistency points are awarded daily for verified activity. Maintain a 3-day streak to unlock high-velocity networking tiers.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StrideSprints({ groupId, user }: { groupId: number, user: User }) {
  const [sprints, setSprints] = useState<StrideSprint[]>([]);
  const [mySprint, setMySprint] = useState<Partial<StrideSprint>>({ win1: '', win2: '', win3: '' });
  const [isAdding, setIsAdding] = useState(false);

  const fetchSprints = async () => {
    const data = await api.get(`/api/stride/${groupId}/sprints`);
    setSprints(data);
    const mine = data.find((s: any) => s.userId === user.id);
    if (mine) setMySprint(mine);
  };

  useEffect(() => {
    fetchSprints();
  }, [groupId, user.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/stride/${groupId}/sprints`, mySprint);
    setIsAdding(false);
    fetchSprints();
    toast.success("Weekly milestones committed!");
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00F2FE', '#4FACFE', '#6A11CB', '#2575FC']
    });
  };

  const toggleStatus = async (idx: number, current: number) => {
    await api.patch(`/api/stride/${groupId}/sprints/status`, { winIndex: idx, status: !current });
    fetchSprints();
    if (!current) {
      toast.success("Victory achieved!");
      confetti({
        particleCount: 40,
        spread: 40,
        origin: { y: 0.7 }
      });
    }
  };

  const totalCommits = sprints.reduce((acc, s) => acc + (s.win1 ? 1 : 0) + (s.win2 ? 1 : 0) + (s.win3 ? 1 : 0), 0);
  const completedCommits = sprints.reduce((acc, s) => acc + (s.status1 || 0) + (s.status2 || 0) + (s.status3 || 0), 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
             <span className="text-[10px] font-black text-brand-primary tracking-[0.2em] uppercase">High Performance Protocol</span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Weekly <span className="text-slate-400">Objectives</span></h2>
          <p className="text-slate-500 font-medium text-sm italic">"Ship daily. Momentum is the only real proof of progress."</p>
        </div>
        
        <div className="flex items-center gap-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
           <div className="text-right">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Collective Victory</p>
             <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">
               {completedCommits}<span className="text-brand-primary">/</span>{totalCommits}
             </p>
           </div>
           <Button onClick={() => setIsAdding(true)} className="rounded-xl px-6 h-12 bg-slate-900 text-white hover:bg-black font-black shadow-lg">
             Declare Focus
           </Button>
        </div>
      </div>

      {isAdding && (
         <Card className="p-10 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black flex items-center gap-3 tracking-tight uppercase">
                  Identify Weekly Mission
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {[1, 2, 3].map(idx => (
                    <div key={idx} className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Objective {idx}</label>
                       <textarea 
                         placeholder={`Ship ${idx === 1 ? 'critical feature' : idx === 2 ? 'marketing asset' : 'infrastructure fix'}...`}
                         value={(mySprint as any)[`win${idx}`] || ''} 
                         onChange={(e: any) => setMySprint({ ...mySprint, [`win${idx}`]: e.target.value })} 
                         className="w-full h-32 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:border-brand-primary outline-none transition-all resize-none shadow-sm"
                       />
                    </div>
                 ))}
              </div>
              <div className="flex justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                <Button variant="secondary" className="rounded-xl px-8 h-12 font-bold" onClick={() => setIsAdding(false)}>Cancel</Button>
                <Button type="submit" className="rounded-xl px-12 h-12 bg-brand-primary text-slate-950 font-black shadow-lg">Confirm Commit</Button>
              </div>
            </form>
         </Card>
      )}

      {(mySprint as any).id && (
        <div className="space-y-6">
           <div className="flex items-center gap-3 px-2">
             <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Personal Intelligence Status</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(idx => {
                const key = `win${idx}` as keyof StrideSprint;
                const statusKey = `status${idx}` as keyof StrideSprint;
                const completed = !!(mySprint as any)[statusKey];
                return (
                  <button 
                    key={idx}
                    onClick={() => toggleStatus(idx - 1, (mySprint as any)[statusKey] as number)}
                    className={cn(
                      "p-8 rounded-3xl text-left transition-all border group flex flex-col justify-between h-64 shadow-sm",
                      completed 
                        ? "bg-slate-900 border-slate-900 text-white dark:bg-slate-800/50 dark:border-brand-primary/30" 
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-brand-primary/50"
                    )}
                  >
                    <div className="flex justify-between items-start">
                       <div className={cn("px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest", completed ? "bg-white/10 text-brand-primary font-bold" : "bg-slate-50 dark:bg-slate-800 text-slate-400")}>
                          PRIORITY {idx}
                       </div>
                       {completed && <Check size={18} className="text-brand-primary" />}
                    </div>
                    <div>
                      <p className={cn("font-black text-lg leading-tight tracking-tight mb-4", completed ? "text-slate-400 line-through" : "text-slate-900 dark:text-white")}>
                        {(mySprint as any)[key] as string}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                         {completed ? (
                           <span className="text-brand-primary">Verified Completion</span>
                         ) : (
                           <span className="text-slate-400 group-hover:text-brand-primary transition-colors">Mark as complete →</span>
                         )}
                      </div>
                    </div>
                  </button>
                );
              })}
           </div>
        </div>
      )}

      {/* Community Stream */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-4">
           <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 tracking-tight uppercase">
             Network Velocity
           </h3>
           <span className="text-[10px] font-black text-slate-400 bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-full uppercase tracking-widest">
             {sprints.filter(s => s.userId !== user.id).length} Active Boards
           </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sprints.filter(s => s.userId !== user.id).map(sprint => {
            const completedCount = (sprint.status1 || 0) + (sprint.status2 || 0) + (sprint.status3 || 0);
            return (
              <Card key={sprint.id} className="p-6 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl shadow-sm transition-all hover:shadow-md group">
                <div className="flex items-center justify-between mb-4">
                   <div className="flex items-center gap-3">
                      <UserAvatar name={sprint.userName} avatar={sprint.userAvatar} size={32} />
                      <div className="flex flex-col">
                        <p className="text-sm font-black text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors truncate">{sprint.userName}</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Shipper</p>
                      </div>
                   </div>
                   <div className="px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center gap-2 text-[10px] font-black text-slate-500">
                      {completedCount}/3 OK
                   </div>
                </div>
                
                <div className="flex gap-1 h-1.5 mb-2">
                   {[1, 2, 3].map(i => (
                      <div key={i} className={cn("flex-1 rounded-full", i <= completedCount ? "bg-brand-primary" : "bg-slate-100 dark:bg-slate-800")} />
                   ))}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StrideMilestones({ groupId, user }: { groupId: number, user: User }) {
  const [milestones, setMilestones] = useState<StrideMilestone[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newMilestone, setNewMilestone] = useState<Partial<StrideMilestone>>({ title: '', description: '', date: '', type: 'other' });

  const fetchMilestones = async () => {
    const data = await api.get(`/api/stride/${groupId}/milestones`);
    setMilestones(data);
  };

  useEffect(() => { fetchMilestones(); }, [groupId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/stride/${groupId}/milestones`, newMilestone);
    setIsAdding(false);
    fetchMilestones();
    toast.success("Legendary milestone recorded.");
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00F2FE', '#4FACFE', '#6A11CB', '#2575FC']
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
           <span className="text-[10px] font-black text-brand-primary tracking-[0.2em] uppercase">Historical Archive Protocol</span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">Wall <span className="text-slate-400">of Fame</span></h2>
          <p className="text-slate-500 font-medium text-sm italic">"History is built by the relentless. Etch your legacy."</p>
        </div>
        <Button onClick={() => setIsAdding(true)} className="rounded-xl px-10 h-14 bg-slate-900 text-white hover:bg-black font-black shadow-lg flex items-center gap-3">
          <Plus size={20} />
          <span>Record Victory</span>
        </Button>
      </div>

      {isAdding && (
         <Card className="p-10 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                    <Award size={24} />
                 </div>
                 <div>
                    <h3 className="text-lg font-black tracking-tight uppercase">Permanent Record Entry</h3>
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Victory Title</label>
                   <Input placeholder="e.g. Scaling to 10k Active Users" value={newMilestone.title} onChange={(e: any) => setNewMilestone({ ...newMilestone, title: e.target.value })} required className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus:border-brand-primary transition-all shadow-sm" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Precision Date</label>
                   <Input type="date" value={newMilestone.date} onChange={(e: any) => setNewMilestone({ ...newMilestone, date: e.target.value })} required className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus:border-brand-primary transition-all shadow-sm" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Classification</label>
                   <Select options={['launch', 'funding', 'hire', 'other']} value={newMilestone.type} onChange={(e: any) => setNewMilestone({ ...newMilestone, type: e.target.value as any })} className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 shadow-sm" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Contextual Proof</label>
                   <Input placeholder="What does this victory enable?" value={newMilestone.description} onChange={(e: any) => setNewMilestone({ ...newMilestone, description: e.target.value })} required className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus:border-brand-primary transition-all shadow-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                <Button variant="secondary" className="rounded-xl px-10 h-12 font-bold" onClick={() => setIsAdding(false)}>Stash</Button>
                <Button type="submit" className="rounded-xl px-16 h-12 bg-brand-primary text-slate-950 font-black shadow-lg">Confirm Milestone</Button>
              </div>
            </form>
         </Card>
      )}

      <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-10 space-y-12 pb-12 pr-4">
        {milestones.map((m, i) => (
          <div key={m.id} className="relative pl-12">
             <div className="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-brand-primary z-10" />
             
             <div className="absolute -left-10 top-0 -translate-x-1/2 text-right w-16">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{format(new Date(m.date), 'MMM')}</p>
                <p className="text-xl font-black text-slate-900 dark:text-white leading-none tracking-tighter">{format(new Date(m.date), 'dd')}</p>
             </div>

             <Card className="p-8 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl shadow-sm hover:shadow-md transition-all group overflow-hidden max-w-3xl">
                <div className="flex items-start justify-between mb-4">
                   <div className={cn(
                     "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest",
                     m.type === 'funding' && "bg-emerald-500/10 text-emerald-500",
                     m.type === 'launch' && "bg-brand-primary/10 text-brand-primary",
                     m.type === 'hire' && "bg-indigo-500/10 text-indigo-500",
                     m.type === 'other' && "bg-slate-500/10 text-slate-500"
                   )}>
                      {m.type}
                   </div>
                   <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{format(new Date(m.date), 'yyyy')}</span>
                </div>

                <div className="space-y-2">
                   <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{m.title}</h3>
                   <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-2xl">{m.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center gap-3">
                   <div className="flex -space-x-1">
                      {[1, 2].map(j => (
                        <div key={j} className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900" />
                      ))}
                   </div>
                   <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Verified by Network</span>
                </div>
             </Card>
          </div>
        ))}
        {milestones.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center pl-12">
             <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800/50 rounded-3xl flex items-center justify-center text-slate-200">
                <Flag size={32} />
             </div>
             <div className="mt-6">
                <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Timeline Sanitized</h4>
                <p className="text-slate-500 font-medium text-sm mt-2">The record is currently empty. Etch your first legend.</p>
             </div>
             <Button onClick={() => setIsAdding(true)} className="mt-8 rounded-xl px-10 h-12 bg-brand-primary text-slate-950 font-black">Record First Win</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function StridePlaybooks({ groupId, user }: { groupId: number, user: User }) {
  const [playbooks, setPlaybooks] = useState<StridePlaybook[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPlaybook, setNewPlaybook] = useState<Partial<StridePlaybook>>({ title: '', content: '', category: 'Growth' });

  const fetchPlaybooks = async () => {
    const data = await api.get(`/api/stride/${groupId}/playbooks`);
    setPlaybooks(data);
  };

  useEffect(() => { fetchPlaybooks(); }, [groupId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/stride/${groupId}/playbooks`, newPlaybook);
    setIsAdding(false);
    fetchPlaybooks();
    toast.success("Community shared! Momentum increased.");
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Stride Playbooks</h2>
          <p className="text-sm text-slate-500">Battle-tested strategies shared by the community.</p>
        </div>
        <Button onClick={() => setIsAdding(true)} className="rounded-xl px-6 flex items-center gap-2 font-bold">
          <Book size={18} />
          Publish Playbook
        </Button>
      </div>

      {isAdding && (
         <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input label="Strategy Title" placeholder="e.g. 0 to $10k in 30 days" value={newPlaybook.title} onChange={(e: any) => setNewPlaybook({ ...newPlaybook, title: e.target.value })} required />
                <Select label="Category" options={['Growth', 'Product', 'Sales', 'Ops', 'Legal']} value={newPlaybook.category} onChange={(e: any) => setNewPlaybook({ ...newPlaybook, category: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">The Strategy</label>
                <RichTextEditor value={newPlaybook.content || ''} onChange={(val) => setNewPlaybook({ ...newPlaybook, content: val })} placeholder="Break down the steps..." />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button variant="secondary" className="rounded-xl px-8" onClick={() => setIsAdding(false)}>Cancel</Button>
                <Button type="submit" className="rounded-xl px-12">Publish to Vault</Button>
              </div>
            </form>
         </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {playbooks.map(p => (
           <Card key={p.id} className="p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm hover:shadow-md transition-all group cursor-pointer relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowUpRight size={20} className="text-brand-primary" />
             </div>
             <div className="flex gap-6">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-brand-primary transition-all shrink-0">
                   <BookOpen size={28} />
                </div>
                <div>
                   <span className="inline-block px-3 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3 border border-slate-100 dark:border-slate-700">{p.category}</span>
                   <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight group-hover:text-brand-primary transition-colors">{p.title}</h3>
                   <div className="flex items-center gap-2 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                      <span>By <span className="text-slate-900 dark:text-white">{p.authorName}</span></span>
                      <span>•</span>
                      <span>{format(new Date(p.updatedAt), 'MMM d, yyyy')}</span>
                   </div>
                </div>
             </div>
           </Card>
        ))}
    </div>
  </div>
);
}

function StrideCircles({ groupId, user }: { groupId: number, user: User }) {
  const [circles, setCircles] = useState<StrideCircle[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newCircle, setNewCircle] = useState({ name: '', description: '' });

  const fetchCircles = async () => {
    const data = await api.get(`/api/stride/${groupId}/circles`);
    setCircles(data);
  };

  useEffect(() => { fetchCircles(); }, [groupId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/stride/${groupId}/circles`, newCircle);
    setIsAdding(false);
    fetchCircles();
    toast.success("Mastermind circle initialized.");
  };

  const handleJoin = async (id: number) => {
    await api.post(`/api/stride/circles/${id}/join`, {});
    fetchCircles();
    toast.success("Joined the circle!");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-6">
        <div>
           <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Mastermind Circles</h2>
           <p className="text-sm text-slate-500 font-medium italic">High-density collaboration units for elite execution.</p>
        </div>
        <Button onClick={() => setIsAdding(true)} className="rounded-xl px-10 h-14 bg-slate-900 text-white hover:bg-black font-black flex items-center gap-3">
           <Plus size={20} />
           Initialize Circle
        </Button>
      </div>

      {isAdding && (
         <Card className="p-10 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border lg:mx-auto lg:max-w-2xl">
            <form onSubmit={handleCreate} className="space-y-6">
               <h3 className="text-lg font-black uppercase tracking-tight">Configure Active Unit</h3>
               <div className="space-y-4">
                 <Input label="Strategic Name" placeholder="e.g. Late Night Hackers" value={newCircle.name} onChange={(e: any) => setNewCircle({ ...newCircle, name: e.target.value })} required className="rounded-xl h-12" />
                 <Input label="Tactical Focus" placeholder="What is the objective?" value={newCircle.description} onChange={(e: any) => setNewCircle({ ...newCircle, description: e.target.value })} required className="rounded-xl h-12" />
               </div>
               <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="secondary" onClick={() => setIsAdding(false)} className="rounded-xl px-8 h-12">Cancel</Button>
                  <Button type="submit" className="rounded-xl px-10 h-12 bg-brand-primary text-slate-950 font-black">Commit Initialisation</Button>
               </div>
            </form>
         </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {circles.map(c => (
           <Card key={c.id} className="p-0 border border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 overflow-hidden flex flex-col group hover:shadow-md transition-all duration-300">
             <div className="p-8 flex-1">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-6 group-hover:text-brand-primary transition-all">
                   <Target size={28} />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">{c.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed line-clamp-2 font-medium">{c.description}</p>
                <div className="flex items-center gap-4 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                   <span className="flex items-center gap-1.5"><Users size={12} /> {c.memberCount} MEMBERS</span>
                   <span>•</span>
                   <span className="text-brand-primary">ENCRYPTED</span>
                </div>
             </div>
             <div className="bg-slate-50 dark:bg-slate-800/50 p-6">
                {(c.isMember || c.creatorId === user.id) ? (
                   <Button variant="secondary" className="w-full rounded-xl font-black py-3 h-12 text-sm">Open Terminal</Button>
                ) : (
                   <Button className="w-full rounded-xl font-black py-3 h-12 text-sm bg-brand-primary text-slate-950" onClick={() => handleJoin(c.id)}>Request Access</Button>
                )}
             </div>
           </Card>
        ))}
      </div>
    </div>
  );
}

function AssetLibrary({ groupId }: { groupId: number }) {
  const [brandKit, setBrandKit] = useState<BrandKit | null>(null);
  const [isAddingLogo, setIsAddingLogo] = useState(false);
  const [isAddingColor, setIsAddingColor] = useState(false);
  const [isAddingFont, setIsAddingFont] = useState(false);
  const [newLogo, setNewLogo] = useState({ name: '', url: '' });
  const [newColor, setNewColor] = useState({ name: '', hex: '#000000' });
  const [newFont, setNewFont] = useState({ name: '', family: '', url: '' });

  const fetchBrandKit = async () => {
    try {
      const data = await api.get(`/api/groups/${groupId}/brand-kit`);
      setBrandKit(data);
    } catch (err) {
      // If not found, create a default one
      setBrandKit({
        id: 0,
        groupId,
        logos: [],
        colors: [],
        fonts: []
      });
    }
  };

  useEffect(() => { fetchBrandKit(); }, [groupId]);

  const handleAddLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/groups/${groupId}/brand-kit/logos`, newLogo);
    setIsAddingLogo(false);
    setNewLogo({ name: '', url: '' });
    fetchBrandKit();
  };

  const handleAddColor = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/groups/${groupId}/brand-kit/colors`, newColor);
    setIsAddingColor(false);
    setNewColor({ name: '', hex: '#000000' });
    fetchBrandKit();
  };

  const handleAddFont = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/groups/${groupId}/brand-kit/fonts`, newFont);
    setIsAddingFont(false);
    setNewFont({ name: '', family: '', url: '' });
    fetchBrandKit();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 mt-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Logos */}
        <Card className="p-8 border border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-3 uppercase tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <ImageIcon size={24} />
              </div>
              <div>
                <span className="block">Identifiers</span>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none">Graphic Assets</span>
              </div>
            </h3>
            <Button onClick={() => setIsAddingLogo(true)} className="rounded-xl h-11 px-4 bg-slate-900 text-white font-black text-xs">
              Add
            </Button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {brandKit?.logos.map((logo: any, i: number) => (
              <div key={i} className="group relative aspect-square rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 flex items-center justify-center p-6 transition-all hover:border-brand-primary/30">
                <img src={logo.url} alt={logo.name} className="max-w-full max-h-full object-contain grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center p-2 text-center">
                  <p className="text-white text-[9px] font-black uppercase tracking-widest">{logo.name}</p>
                </div>
              </div>
            ))}
            {brandKit?.logos.length === 0 && (
              <div className="col-span-2 py-12 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20">
                <ImageIcon size={24} className="mx-auto mb-3 opacity-30" />
                No assets detected
              </div>
            )}
          </div>
        </Card>

        {/* Colors */}
        <Card className="p-8 border border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-3 uppercase tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Sparkles size={24} />
              </div>
              <div>
                <span className="block">Palette</span>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none">Color Specs</span>
              </div>
            </h3>
            <Button onClick={() => setIsAddingColor(true)} className="rounded-xl h-11 px-4 bg-slate-900 text-white font-black text-xs">
              Add
            </Button>
          </div>
          
          <div className="space-y-3">
            {brandKit?.colors.map((color: any, i: number) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 transition-all group">
                <div className="w-10 h-10 rounded-lg shadow-sm border border-black/5" style={{ backgroundColor: color.hex }} />
                <div className="flex-1">
                  <p className="text-xs font-black text-slate-900 dark:text-white tracking-tight">{color.name}</p>
                  <p className="text-[10px] font-mono text-slate-400 uppercase leading-none mt-1">{color.hex}</p>
                </div>
                <button className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-brand-primary transition-all" onClick={() => {
                  navigator.clipboard.writeText(color.hex);
                  toast.success("Hex copied");
                }}>
                  <Check size={14} />
                </button>
              </div>
            ))}
            {brandKit?.colors.length === 0 && (
              <div className="py-12 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20">
                <Sparkles size={24} className="mx-auto mb-3 opacity-30" />
                Empty palette
              </div>
            )}
          </div>
        </Card>

        {/* Fonts */}
        <Card className="p-8 border border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 transition-all hover:shadow-md">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-3 uppercase tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <Type size={24} />
              </div>
              <div>
                <span className="block">Type</span>
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none">Typography</span>
              </div>
            </h3>
            <Button onClick={() => setIsAddingFont(true)} className="rounded-xl h-11 px-4 bg-slate-900 text-white font-black text-xs">
              Add
            </Button>
          </div>
          
          <div className="space-y-4">
            {brandKit?.fonts.map((font: any, i: number) => (
              <div key={i} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">{font.name}</p>
                  <p className="text-[9px] font-black text-slate-400 uppercase bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-100 dark:border-slate-800">{font.family}</p>
                </div>
                <p className="text-3xl leading-none text-slate-900 dark:text-white tracking-tighter" style={{ fontFamily: font.family }}>
                  Aa
                </p>
                <p className="text-[10px] mt-4 text-slate-500 font-medium leading-relaxed" style={{ fontFamily: font.family }}>
                  Systematic typographic execution ensures visual cohesion.
                </p>
              </div>
            ))}
            {brandKit?.fonts.length === 0 && (
              <div className="py-12 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20">
                <Type size={24} className="mx-auto mb-3 opacity-30" />
                Fonts undefined
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Modals */}
      {isAddingLogo && (
        <Modal onClose={() => setIsAddingLogo(false)} title="Add Logo">
          <form onSubmit={handleAddLogo} className="space-y-4">
            <Input label="Logo Name" value={newLogo.name} onChange={(e: any) => setNewLogo({ ...newLogo, name: e.target.value })} required />
            <Input label="Logo URL" value={newLogo.url} onChange={(e: any) => setNewLogo({ ...newLogo, url: e.target.value })} required />
            <Button type="submit" className="w-full rounded-xl">Add Logo</Button>
          </form>
        </Modal>
      )}

      {isAddingColor && (
        <Modal onClose={() => setIsAddingColor(false)} title="Add Color">
          <form onSubmit={handleAddColor} className="space-y-4">
            <Input label="Color Name" value={newColor.name} onChange={(e: any) => setNewColor({ ...newColor, name: e.target.value })} required />
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hex Code</label>
              <div className="flex gap-4">
                <input type="color" value={newColor.hex} onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })} className="w-12 h-12 rounded-xl cursor-pointer" />
                <Input value={newColor.hex} onChange={(e: any) => setNewColor({ ...newColor, hex: e.target.value })} className="flex-1" />
              </div>
            </div>
            <Button type="submit" className="w-full rounded-xl">Add Color</Button>
          </form>
        </Modal>
      )}

      {isAddingFont && (
        <Modal onClose={() => setIsAddingFont(false)} title="Add Font">
          <form onSubmit={handleAddFont} className="space-y-4">
            <Input label="Font Name" value={newFont.name} onChange={(e: any) => setNewFont({ ...newFont, name: e.target.value })} required />
            <Input label="Font Family" value={newFont.family} onChange={(e: any) => setNewFont({ ...newFont, family: e.target.value })} required />
            <Button type="submit" className="w-full rounded-xl">Add Font</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function GroupsView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '', thumbnail: '' });
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [activeTab, setActiveTab] = useState<'momentum' | 'chat' | 'members' | 'cps' | 'assets' | 'sprints' | 'playbooks' | 'circles' | 'milestones'>('momentum');
  const [activeCategoryState, setActiveCategoryState] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'owned' | 'joined'>('all');
  const [showLanding, setShowLanding] = useState(true);

  const fetchGroups = async () => {
    const data = await api.get('/api/groups');
    setGroups(data);
  };

  useEffect(() => { fetchGroups(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/groups', newGroup);
    setIsAdding(false);
    setNewGroup({ name: '', description: '', thumbnail: '' });
    fetchGroups();
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGroup) return;
    await api.patch(`/api/groups/${editingGroup.id}`, editingGroup);
    setIsEditing(false);
    setEditingGroup(null);
    fetchGroups();
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const data = new FormData();
    data.append('file', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });
      const result = await res.json();
      if (result.url) {
        if (isEdit && editingGroup) {
          setEditingGroup({ ...editingGroup, thumbnail: result.url });
        } else {
          setNewGroup({ ...newGroup, thumbnail: result.url });
        }
      }
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Upload failed', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleJoin = async (id: number) => {
    await api.post(`/api/groups/${id}/join`, {});
    fetchGroups();
  };

  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);

  const handleDeleteGroup = async (id: number) => {
    try {
      console.log('Attempting to delete group:', id);
      
      const response = await api.delete(`/api/groups/${id}`);
      console.log('Delete response:', response);
      
      if (selectedGroup?.id === id) setSelectedGroup(null);
      setGroupToDelete(null);
      fetchGroups();
    } catch (err: any) {
      console.error('Failed to delete group:', err);
      toast.error(`Error deleting group: ${err.message || 'Unknown error'}`);
    }
  };

  if (showLanding) {
    return (
      <div className="space-y-12 pb-12 animate-in fade-in duration-1000">
        {/* Elite Navigation Bar */}
        <div className="flex items-center justify-between bg-white/40 dark:bg-slate-950/40 backdrop-blur-3xl px-8 py-5 rounded-[2.5rem] border border-white/20 dark:border-slate-800/20 shadow-2xl sticky top-0 z-50">
           <div className="flex items-center gap-6">
              <div>
                 <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight uppercase">Stride Discovery</h2>
                 <p className="text-[10px] font-black text-brand-primary tracking-widest uppercase">Elite Access</p>
              </div>
           </div>
           
           <div className="hidden md:flex flex-1 max-w-xl mx-12">
              <div className="relative w-full group">
                 <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={20} />
                 <input 
                    type="text" 
                    placeholder="Search by community, niche, or expert..." 
                    className="w-full h-14 pl-14 pr-6 rounded-[1.5rem] bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 focus:ring-4 focus:ring-brand-primary/10 transition-all outline-none font-bold text-slate-900 dark:text-white"
                 />
              </div>
           </div>

           <div className="flex items-center gap-3">
              <Button 
                 onClick={() => {
                   if (!isPremium) {
                     setIsSubscriptionModalOpen(true);
                     return;
                   }
                   setShowLanding(false);
                   setIsAdding(true);
                 }}
                 className="rounded-2xl px-8 py-4 font-black uppercase text-xs tracking-widest flex items-center gap-2 shadow-xl shadow-brand-primary/10"
              >
                 {!isPremium && <Lock size={16} />}
                 Launch Stride
              </Button>
           </div>
        </div>

        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-[4rem] bg-[#0A0D14] text-white shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] border border-slate-800/50">
          {/* Complex Background Logic */}
          <div className="absolute top-0 right-0 -mt-64 -mr-64 w-[60rem] h-[60rem] bg-gradient-to-br from-brand-primary/40 to-blue-600/40 rounded-full blur-[120px] pointer-events-none opacity-50"></div>
          <div className="absolute bottom-0 left-0 -mb-64 -ml-64 w-[50rem] h-[50rem] bg-gradient-to-tr from-purple-600/30 to-rose-600/30 rounded-full blur-[100px] pointer-events-none opacity-30"></div>
          
          <div className="relative z-10 p-12 md:p-24 flex flex-col lg:flex-row items-center justify-between gap-16">
            <div className="max-w-3xl text-center lg:text-left">
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.95]">
                Hyper-Focused <span className="text-brand-primary">Execution</span> Hubs.
              </h1>
              
              <p className="text-xl md:text-2xl text-slate-400 mb-12 leading-relaxed max-w-2xl font-medium tracking-tight mx-auto lg:mx-0">
                Join high-stakes micro-communities where founders move from "building" to <span className="text-white">Shipping</span>. Real-time momentum, battle-tested playbooks, and radical accountability.
              </p>
              
              <div className="flex flex-wrap gap-6 justify-center lg:justify-start">
                <Button 
                  onClick={() => setShowLanding(false)}
                  className="bg-brand-primary text-white hover:brightness-110 px-12 py-5 rounded-[2rem] font-black text-lg shadow-[0_20px_50px_-10px_rgba(25,212,242,0.4)] transition-all hover:scale-105 group"
                >
                  <span className="flex items-center gap-3">
                    Enter Protocol
                    <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />
                  </span>
                </Button>
                <div className="flex -space-x-4 items-center pl-4">
                   {[1,2,3,4].map(i => (
                      <div key={i} className="w-12 h-12 rounded-full border-4 border-[#0A0D14] overflow-hidden bg-slate-800">
                         <img src={`https://i.pravatar.cc/100?u=stride-hero-${i}`} className="w-full h-full object-cover" />
                      </div>
                   ))}
                   <div className="pl-8">
                      <p className="text-xs font-bold text-slate-400 tracking-tight"><span className="text-white">500+</span> Elite Builders</p>
                   </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Subtle bottom detail */}
          <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"></div>
        </div>

        {/* The Elite Lifecycle */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
           {[
              { icon: Zap, title: "Pulse", desc: "Live momentum tracking & community activity." },
              { icon: Rocket, title: "Commitments", desc: "High-stakes weekly goal sprints." },
              { icon: Target, title: "Circles", desc: "Private mastermind collaboration pods." },
              { icon: Flag, title: "Milestones", desc: "Documented history of collective wins." }
           ].map((feature, i) => (
              <div key={i} className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800 hover:shadow-2xl transition-all group">
                 <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-500 mb-6 group-hover:text-brand-primary group-hover:bg-brand-primary/10 transition-all shadow-inner">
                    <feature.icon size={28} />
                 </div>
                 <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">{feature.title}</h4>
                 <p className="text-sm font-medium text-slate-500 leading-relaxed">{feature.desc}</p>
              </div>
           ))}
        </div>

        {/* Feature Bento Grid: Hardened Style */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Feature 1: The Pulse */}
          <Card className="lg:col-span-8 p-12 border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] rounded-[3.5rem] bg-white dark:bg-slate-900 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/5 rounded-full blur-[80px] -mr-32 -mt-32 group-hover:scale-125 transition-transform duration-1000"></div>
            <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
               <div className="flex-1">
                  <span className="text-[10px] font-black text-brand-primary uppercase tracking-[0.2em] mb-4 block">New Architecture</span>
                  <h3 className="text-4xl font-black text-slate-900 dark:text-white mb-6 tracking-tight leading-tight">The Stride Command Center</h3>
                  <p className="text-lg text-slate-600 dark:text-slate-400 font-medium leading-relaxed mb-8">
                    Monitor collective energy with the <span className="text-brand-primary font-black italic">Momentum Pulse</span>. Real-time activity maps that reward consistency and celebrate progress instantly.
                  </p>
                  <Button variant="secondary" className="rounded-xl px-8 py-3">Explore Pulse Protocol</Button>
               </div>
               <div className="shrink-0 w-full md:w-64 aspect-square bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] shadow-inner p-4 grid grid-cols-7 gap-2">
                  {Array.from({length: 49}).map((_, i) => (
                     <div key={i} className={cn("rounded-sm aspect-square", i > 30 ? "bg-brand-primary shadow-[0_0_8px_rgba(25,212,242,0.4)]" : "bg-slate-200 dark:bg-slate-700")} />
                  ))}
               </div>
            </div>
          </Card>

          {/* Feature 2: Accountability */}
          <Card className="lg:col-span-4 p-12 border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] rounded-[3.5rem] bg-indigo-600 text-white relative overflow-hidden group">
             <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 opacity-10 blur-3xl pointer-events-none"></div>
             <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                   <div className="w-16 h-16 rounded-[1.5rem] bg-white/20 backdrop-blur-xl flex items-center justify-center mb-8">
                      <Target size={32} />
                   </div>
                   <h3 className="text-3xl font-black tracking-tight mb-4">Commitment Boards</h3>
                   <p className="text-indigo-100 font-medium leading-relaxed">
                      Public accountability at its finest. Set your "Wins" for the week and let the community drive you to the finish line.
                   </p>
                </div>
                <div className="mt-12 space-y-3">
                   <div className="h-2 bg-white/10 rounded-full w-full overflow-hidden">
                      <div className="h-full bg-white w-2/3" />
                   </div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200">2/3 Goals Reached</p>
                </div>
             </div>
          </Card>
        </div>

        {/* Identity Cards Highlight */}
        <div className="bg-slate-900 rounded-[4rem] p-16 relative overflow-hidden">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50rem] h-[50rem] bg-brand-primary/10 rounded-full blur-[150px] pointer-events-none"></div>
           <div className="relative z-10 flex flex-col items-center text-center gap-12">
              <div className="max-w-2xl">
                 <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-6 uppercase">Identity & Presence</h2>
                 <p className="text-lg text-slate-400 font-medium leading-relaxed italic">
                    "When you enter a Stride, you're not just a user. You're a Founder with skin in the game. Our new Identity Cards elevate your profile with deep metadata and achievement tracking."
                 </p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-8">
                 {[1,2,3].map(i => (
                    <div key={i} className="w-64 p-8 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-3xl group hover:bg-white/10 transition-all cursor-default">
                       <div className="w-20 h-20 rounded-[2rem] mx-auto mb-6 border-4 border-slate-800 shadow-2xl overflow-hidden">
                          <img src={`https://i.pravatar.cc/150?u=identity-${i}`} className="w-full h-full object-cover" />
                       </div>
                       <h5 className="font-black text-white text-lg tracking-tight mb-1">Founder {i}</h5>
                       <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.2em] mb-4">FinTech Lead</p>
                       <div className="flex items-center justify-center gap-4 border-t border-white/5 pt-4">
                          <div className="flex flex-col items-center">
                             <span className="text-xs font-black text-white leading-none">12</span>
                             <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Streaks</span>
                          </div>
                          <div className="w-px h-6 bg-white/5" />
                          <div className="flex flex-col items-center">
                             <span className="text-xs font-black text-white leading-none">4.9k</span>
                             <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Points</span>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (selectedGroup) {
    const navigationGroups = [
      {
        label: 'Pulse',
        tabs: [
          { id: 'momentum', icon: Zap, label: 'Momentum' },
          { id: 'sprints', icon: Rocket, label: 'Weekly Milestones' },
          { id: 'milestones', icon: Flag, label: 'Wall of Fame' }
        ]
      },
      {
        label: 'Growth',
        tabs: [
          { id: 'playbooks', icon: Book, label: 'Playbooks' },
          { id: 'cps', icon: Briefcase, label: 'Collab Space' }
        ]
      },
      {
        label: 'Synergy',
        tabs: [
          { id: 'chat', icon: MessageSquare, label: 'Stride Chat' },
          { id: 'circles', icon: Target, label: 'Circles' },
          { id: 'members', icon: Users, label: 'Directory' }
        ]
      },
      {
        label: 'Vault',
        tabs: [
          { id: 'assets', icon: ImageIcon, label: 'Brand Kit' }
        ]
      }
    ];

    const currentCategory = activeCategoryState || navigationGroups.find(g => g.tabs.some(t => t.id === activeTab))?.label || 'Pulse';
    const currentTabs = navigationGroups.find(g => g.label === currentCategory)?.tabs || [];

    return (
      <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950/50 -mx-4 sm:-mx-8 px-4 sm:px-8 -mt-8 pt-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-6">
              <Button 
                variant="secondary" 
                onClick={() => setSelectedGroup(null)} 
                className="rounded-2xl p-0 h-14 w-14 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex items-center justify-center shrink-0"
              >
                <ChevronLeft size={24} />
              </Button>
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-[1.5rem] bg-brand-primary/10 flex items-center justify-center text-brand-primary shadow-inner border border-brand-primary/20">
                  <Rocket size={32} />
                </div>
                <div className="flex flex-col">
                  {/* Improved Breadcrumb */}
                  <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 px-0.5">
                    <button onClick={() => setSelectedGroup(null)} className="hover:text-brand-primary transition-colors">STRIDES</button>
                    <ChevronRight size={10} />
                    <span className="text-brand-primary">{activeTab.replace('-', ' ')}</span>
                  </div>
                  <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-1">{selectedGroup.name}</h1>
                  <p className="text-slate-500 font-medium flex items-center gap-2">
                    <Users size={14} />
                    {selectedGroup.memberCount} active achievers in this stride
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative group w-full md:w-64">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-primary transition-colors">
                  <Search size={18} />
                </div>
                <input 
                  type="text"
                  placeholder="Search in Stride..."
                  className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all shadow-sm"
                />
              </div>
              
              <div className="flex items-center gap-3">
                <div className="px-5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-end">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Community Level</span>
                  <span className="text-xl font-black text-brand-primary">{selectedGroup.level || 1}</span>
                </div>
                {user.role === 'SOI Staff' && (
                  <Button variant="danger" className="rounded-2xl h-14 px-6 flex items-center gap-2 font-bold" onClick={() => handleDeleteGroup(selectedGroup.id)}>
                    <Trash2 size={20} />
                    <span className="hidden lg:inline">Disband Stride</span>
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* Category Level Navigation */}
            <div className="flex flex-wrap gap-2 mb-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              {navigationGroups.map(group => (
                <button
                  key={group.label}
                  onClick={() => {
                    setActiveCategoryState(group.label);
                    // Automatically select first tab in category
                    setActiveTab(group.tabs[0].id as any);
                  }}
                  className={cn(
                    "px-6 py-2.5 rounded-xl font-bold text-sm transition-all",
                    currentCategory === group.label
                      ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  )}
                >
                  {group.label}
                </button>
              ))}
            </div>

            {/* Sub-tab Level Navigation */}
            <div className="w-full overflow-x-auto scrollbar-hide pb-2">
              <div className="flex gap-4 min-w-max">
                {currentTabs.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={cn(
                        "flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold transition-all whitespace-nowrap",
                        isActive 
                          ? "bg-slate-900 text-white shadow-xl scale-[1.02] z-10" 
                          : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md"
                      )}
                    >
                      <Icon size={18} className={cn("transition-transform", isActive ? "text-brand-primary" : "text-slate-400")} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Content Area */}
            <main className="w-full">
              <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[3rem] p-8 md:p-10 shadow-2xl min-h-[600px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    {activeTab === 'momentum' && <StrideMomentum groupId={selectedGroup.id} user={user} setActiveTab={setActiveTab} />}
                    {activeTab === 'sprints' && <StrideSprints groupId={selectedGroup.id} user={user} />}
                    {activeTab === 'chat' && <GroupChat groupId={selectedGroup.id} user={user} />}
                    {activeTab === 'circles' && <StrideCircles groupId={selectedGroup.id} user={user} />}
                    {activeTab === 'playbooks' && <StridePlaybooks groupId={selectedGroup.id} user={user} />}
                    {activeTab === 'milestones' && <StrideMilestones groupId={selectedGroup.id} user={user} />}
                    {activeTab === 'members' && <GroupMembers groupId={selectedGroup.id} user={user} />}
                    {activeTab === 'cps' && <CollaborativeSpace groupId={selectedGroup.id} user={user} />}
                    {activeTab === 'assets' && <AssetLibrary groupId={selectedGroup.id} />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          group.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFilter = true;
    if (filterType === 'owned') {
      matchesFilter = group.creatorId === user.id;
    } else if (filterType === 'joined') {
      matchesFilter = group.membershipStatus === 'member' && group.creatorId !== user.id;
    }

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Stride Communities</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Specialized spaces for consistent and easy progress.</p>
        </div>
        <Button 
          onClick={() => {
            if (!isPremium) {
              setIsSubscriptionModalOpen(true);
              return;
            }
            setIsAdding(true);
          }} 
          className="flex items-center gap-2 rounded-xl px-6 relative overflow-hidden group"
        >
          {!isPremium && <Lock size={14} className="text-amber-400" />}
          <Plus size={20} className={cn(!isPremium && "opacity-50")} />
          <span className={cn(!isPremium && "opacity-50")}>Create New Stride</span>
          {!isPremium && (
            <div className="absolute inset-0 bg-amber-400/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-tighter">Premium</span>
            </div>
          )}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {(['all', 'owned', 'joined'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-bold transition-all capitalize whitespace-nowrap",
                filterType === tab 
                  ? "bg-brand-primary text-slate-900 shadow-md" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              )}
            >
              {tab === 'all' ? 'All Communities' : tab === 'owned' ? 'My Communities' : 'Joined Communities'}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search communities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-sm focus:ring-2 focus:ring-brand-primary outline-none text-slate-900 dark:text-white transition-all"
          />
        </div>
      </div>

      {isAdding && (
        <Card className="p-8 border-none shadow-2xl rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <form onSubmit={handleCreate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Stride Name" placeholder="e.g. AI Product Lab" value={newGroup.name} onChange={(e: any) => setNewGroup({ ...newGroup, name: e.target.value })} required />
              <Input label="Mission" placeholder="What is this stride about?" value={newGroup.description} onChange={(e: any) => setNewGroup({ ...newGroup, description: e.target.value })} required />
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Thumbnail (URL or Upload)</label>
                <div className="flex gap-2">
                  <Input placeholder="Image URL" value={newGroup.thumbnail || ''} onChange={(e: any) => setNewGroup({ ...newGroup, thumbnail: e.target.value })} className="flex-1" />
                  <div className="relative">
                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleThumbnailUpload(e, false)} disabled={isUploading} />
                    <Button type="button" variant="secondary" disabled={isUploading}>{isUploading ? '...' : 'Upload'}</Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" className="rounded-xl px-6" onClick={() => setIsAdding(false)}>Cancel</Button>
              <Button type="submit" className="rounded-xl px-8">Create Group</Button>
            </div>
          </form>
        </Card>
      )}

      {isEditing && editingGroup && (
        <Card className="p-8 border-none shadow-2xl rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Stride Name" placeholder="e.g. AI Product Lab" value={editingGroup.name} onChange={(e: any) => setEditingGroup({ ...editingGroup, name: e.target.value })} required />
              <Input label="Mission" placeholder="What is this stride about?" value={editingGroup.description} onChange={(e: any) => setEditingGroup({ ...editingGroup, description: e.target.value })} required />
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Thumbnail (URL or Upload)</label>
                <div className="flex gap-2">
                  <Input placeholder="Image URL" value={editingGroup.thumbnail || ''} onChange={(e: any) => setEditingGroup({ ...editingGroup, thumbnail: e.target.value })} className="flex-1" />
                  <div className="relative">
                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleThumbnailUpload(e, true)} disabled={isUploading} />
                    <Button type="button" variant="secondary" disabled={isUploading}>{isUploading ? '...' : 'Upload'}</Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" className="rounded-xl px-6" onClick={() => { setIsEditing(false); setEditingGroup(null); }}>Cancel</Button>
              <Button type="submit" className="rounded-xl px-8">Save Changes</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredGroups.map(group => (
          <Card key={group.id} className="p-0 border-none shadow-xl hover:shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 flex flex-col transition-all duration-300 group overflow-hidden relative hover:-translate-y-1">
            {group.thumbnail ? (
              <div className="w-full h-48 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent z-10"></div>
                <img src={group.thumbnail} alt={group.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" referrerPolicy="no-referrer" />
              </div>
            ) : (
              <div className="w-full h-48 bg-gradient-to-br from-brand-primary/20 to-brand-primary/5 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent z-10"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Users size={56} className="text-brand-primary/40 drop-shadow-lg" />
                </div>
              </div>
            )}
            
            <div className="p-8 flex-1 flex flex-col relative z-20 -mt-16">
              <div className="w-20 h-20 rounded-[1.5rem] bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 flex items-center justify-center text-brand-primary mb-5 shadow-xl border-4 border-white dark:border-slate-900 group-hover:scale-105 transition-transform duration-300">
                <Rocket size={32} />
              </div>
              
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 line-clamp-1">{group.name}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 h-10 line-clamp-2 leading-relaxed">{group.description}</p>
              
              <div className="flex flex-col gap-6 mt-auto">
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-3">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center shadow-sm">
                        <Users size={14} className="text-slate-400" />
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 font-bold bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full tracking-wide">
                    {group.memberCount} ACHIEVERS
                  </span>
                </div>
                
                <div className="flex gap-3 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                  {group.membershipStatus === 'member' ? (
                    <Button variant="secondary" className="flex-1 text-sm font-bold py-3 rounded-2xl shadow-sm hover:shadow-md transition-all hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setSelectedGroup(group)}>
                      Enter Stride
                    </Button>
                  ) : group.membershipStatus === 'pending' ? (
                    <Button variant="secondary" className="flex-1 text-sm font-bold py-3 rounded-2xl opacity-50 cursor-not-allowed" disabled>
                      Access Requested
                    </Button>
                  ) : (
                    <Button variant="primary" className="flex-1 text-sm font-bold py-3 rounded-2xl shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all hover:-translate-y-0.5" onClick={() => handleJoin(group.id)}>
                      Join Stride
                    </Button>
                  )}
                </div>
                
                {(user.role === 'SOI Staff' || group.creatorId === user.id) && (
                  <div className="flex gap-2">
                    <Button variant="secondary" className="px-4 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => { setEditingGroup(group); setIsEditing(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                      <Edit2 size={18} />
                    </Button>
                    <Button variant="danger" className="px-4 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-900/20 text-rose-500 transition-colors" onClick={() => setGroupToDelete(group.id)}>
                      <Trash2 size={18} />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
        {filteredGroups.length === 0 && (
          <div className="col-span-full py-12 text-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <Search className="mx-auto text-slate-300 dark:text-slate-600 mb-4" size={48} />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No communities found</h3>
            <p className="text-slate-500 dark:text-slate-400">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>

      {groupToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <Card className="w-full max-w-md p-6 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Community?</h3>
              <p className="text-slate-500">This action cannot be undone. All data associated with this community will be permanently removed.</p>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1 rounded-xl" onClick={() => setGroupToDelete(null)}>
                Cancel
              </Button>
              <Button variant="danger" className="flex-1 rounded-xl" onClick={() => handleDeleteGroup(groupToDelete)}>
                Delete
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function GroupChat({ groupId, user }: { groupId: number, user: User }) {
  const { messages, sendMessage } = useAbly(`group-${groupId}`);
  const [inputText, setInputText] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText, user.name);
    setInputText('');
  };

  const formatMessageTime = (timestamp: any) => {
    if (!timestamp) return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let date = new Date(timestamp);
    if (isNaN(date.getTime()) && typeof timestamp === 'string') {
      date = new Date(timestamp.replace(' ', 'T') + 'Z');
    }
    if (isNaN(date.getTime())) return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Card className="h-[650px] flex flex-col p-0 border border-slate-200/50 dark:border-slate-800/50 shadow-2xl rounded-[2.5rem] bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] dark:opacity-[0.04] pointer-events-none"></div>
      
      {/* Chat Header */}
      <div className="px-8 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <MessageCircle size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Community Chat</h3>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Real-time discussion</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-y-auto space-y-6 flex flex-col-reverse relative z-10 scroll-smooth">
        <div className="space-y-6">
          {messages.map((msg: any, i) => {
            const isMe = msg.data.clientId === user.name;
            return (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={i} 
                className={cn("flex items-end gap-3", isMe ? "flex-row-reverse" : "")}
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-sm font-bold shadow-sm overflow-hidden flex-shrink-0 border-2 border-white dark:border-slate-900">
                  <div className="w-full h-full flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold">
                    {msg.data.clientId?.charAt(0) || '?'}
                  </div>
                </div>
                <div className={cn(
                  "p-4 max-w-[75%] shadow-sm relative group transition-all",
                  isMe 
                    ? "bg-brand-primary text-slate-900 rounded-[1.5rem] rounded-br-sm" 
                    : "bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 text-slate-800 dark:text-slate-200 rounded-[1.5rem] rounded-bl-sm border border-slate-100 dark:border-slate-700"
                )}>
                  <p className={cn("text-[10px] font-bold mb-1 uppercase tracking-wider", isMe ? "text-slate-900/70" : "text-brand-primary")}>
                    {msg.data.clientId || 'Unknown'}
                  </p>
                  <p className="text-sm font-medium leading-relaxed">{msg.data.text}</p>
                  <span className={cn("text-[9px] absolute bottom-2 opacity-0 group-hover:opacity-100 transition-opacity font-medium", isMe ? "right-full mr-2 text-slate-400" : "left-full ml-2 text-slate-400")}>
                    {formatMessageTime(msg.timestamp || msg.data?.timestamp)}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
      <div className="p-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 relative z-10">
        <form onSubmit={handleSend} className="flex gap-3 max-w-4xl mx-auto">
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Type your message..." 
              className="w-full pl-6 pr-12 py-4 bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-full focus:ring-4 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none text-sm dark:text-white shadow-inner"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-primary transition-colors">
              <Smile size={20} />
            </button>
          </div>
          <Button type="submit" className="w-14 h-14 rounded-full shadow-lg shadow-brand-primary/30 flex items-center justify-center p-0 hover:scale-105 transition-transform shrink-0">
            <Send size={20} className="ml-1" />
          </Button>
        </form>
      </div>
    </Card>
  );
}

function GroupMembers({ groupId, user }: { groupId: number, user: User }) {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [newMemberRole, setNewMemberRole] = useState('Member');

  const fetchMembers = async () => {
    const data = await api.get(`/api/groups/${groupId}/members`);
    setMembers(data);
    const me = data.find((m: any) => m.id === user.id);
    setIsAdmin(!!me?.isAdmin);
  };

  useEffect(() => { fetchMembers(); }, [groupId]);

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const data = await api.get(`/api/users/search?q=${q}`);
    setSearchResults(data.filter((u: User) => !members.find(m => m.id === u.id)));
  };

  const addMember = async (userId: number) => {
    await api.post(`/api/groups/${groupId}/members`, { userId, role: newMemberRole });
    setSearchQuery('');
    setSearchResults([]);
    setNewMemberRole('Member');
    fetchMembers();
  };

  const updateMemberRole = async (userId: number, role: string) => {
    await api.patch(`/api/groups/${groupId}/members/${userId}/role`, { role });
    fetchMembers();
  };

  const toggleAdmin = async (userId: number, currentStatus: number) => {
    await api.patch(`/api/groups/${groupId}/members/${userId}/admin`, { isAdmin: !currentStatus });
    fetchMembers();
  };

  const handleRequest = async (userId: number, status: 'member' | 'rejected') => {
    await api.patch(`/api/groups/${groupId}/members/${userId}/status`, { status });
    fetchMembers();
  };

  const removeMember = (userId: number) => {
    toast('Are you sure you want to remove this member?', {
      action: {
        label: 'Remove',
        onClick: async () => {
          await api.delete(`/api/groups/${groupId}/members/${userId}`);
          fetchMembers();
        }
      }
    });
  };

  const pendingRequests = members.filter(m => m.status === 'pending');
  const activeMembers = members.filter(m => m.status === 'member');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
      <div className="lg:col-span-2 space-y-8">
        {isAdmin && pendingRequests.length > 0 && (
          <Card className="p-8 border-none shadow-xl rounded-[2.5rem] bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30">
            <h3 className="text-xl font-bold text-amber-900 dark:text-amber-400 mb-6 flex items-center gap-2">
              <Clock size={20} />
              Join Requests
            </h3>
            <div className="space-y-4">
              {pendingRequests.map(request => (
                <div key={request.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center text-slate-400 font-bold">
                      {request.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{request.name}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{request.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      className="text-[10px] font-bold px-4 py-1.5 rounded-lg uppercase tracking-widest bg-emerald-500 hover:bg-emerald-600"
                      onClick={() => handleRequest(request.id, 'member')}
                    >
                      Accept
                    </Button>
                    <Button 
                      variant="secondary" 
                      className="text-[10px] font-bold px-4 py-1.5 rounded-lg uppercase tracking-widest border-rose-200 text-rose-600 hover:bg-rose-50"
                      onClick={() => handleRequest(request.id, 'rejected')}
                    >
                      Deny
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card className="p-8 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                <Users size={20} />
              </div>
              Group Members
            </h3>
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 rounded-full text-xs font-bold">
              {activeMembers.length} Members
            </span>
          </div>
          <div className="space-y-4">
            {activeMembers.map(member => (
              <div key={member.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 transition-all hover:shadow-md">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 overflow-hidden border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-400 font-bold shadow-sm">
                    {member.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {member.name}
                        <UserBadgeIcon badge={member.badge} />
                      </p>
                      {member.isAdmin ? (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                          <ShieldCheck size={10} />
                          Admin
                        </span>
                      ) : null}
                    </div>
                    {isAdmin && member.id !== user.id ? (
                      <select 
                        className="text-xs bg-transparent border-none p-0 text-slate-500 font-medium focus:ring-0 cursor-pointer hover:text-brand-primary transition-colors"
                        value={member.role || 'Member'}
                        onChange={(e) => updateMemberRole(member.id, e.target.value)}
                      >
                        <option value="Member">Member</option>
                        <option value="Developer">Developer</option>
                        <option value="Designer">Designer</option>
                        <option value="Manager">Manager</option>
                        <option value="Investor">Investor</option>
                        <option value="Mentor">Mentor</option>
                      </select>
                    ) : (
                      <p className="text-xs text-slate-500 font-medium">{member.role || 'Member'}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {isAdmin && member.id !== user.id && (
                    <>
                      <Button 
                        variant="secondary" 
                        className="text-[10px] font-bold px-4 py-2 rounded-xl uppercase tracking-widest"
                        onClick={() => toggleAdmin(member.id, member.isAdmin)}
                      >
                        {member.isAdmin ? 'Revoke Admin' : 'Make Admin'}
                      </Button>
                      <Button 
                        variant="ghost" 
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl"
                        onClick={() => removeMember(member.id)}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </>
                  )}
                  {!isAdmin && member.id === user.id && (
                    <Button 
                      variant="secondary" 
                      className="text-[10px] font-bold px-4 py-2 rounded-xl text-rose-600 border-rose-100 hover:bg-rose-50 uppercase tracking-widest"
                      onClick={() => removeMember(member.id)}
                    >
                      Leave Group
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        {isAdmin && (
          <Card className="p-8 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 sticky top-28">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <UserPlus size={20} className="text-brand-primary" />
              Add Members
            </h3>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by name..." 
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Assign Initial Role</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                  value={newMemberRole}
                  onChange={(e) => setNewMemberRole(e.target.value)}
                >
                  <option value="Member">Member</option>
                  <option value="Developer">Developer</option>
                  <option value="Designer">Designer</option>
                  <option value="Manager">Manager</option>
                  <option value="Investor">Investor</option>
                  <option value="Mentor">Mentor</option>
                </select>
              </div>

              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-80 overflow-y-auto">
                  {searchResults.map(u => (
                    <button 
                      key={u.id} 
                      className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left border-b border-slate-50 dark:border-slate-800/50 last:border-0"
                      onClick={() => addMember(u.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center text-slate-400 font-bold text-sm shadow-inner">
                          {u.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            {u.name}
                            <UserBadgeIcon badge={u.badge} />
                          </p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{u.role}</p>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                        <Plus size={16} />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function CollaborativeSpace({ groupId, user }: { groupId: number, user: User }) {
  const [activeSubTab, setActiveSubTab] = useState<'projects' | 'investor-crm' | 'sales-crm' | 'whiteboard' | 'dashboard'>('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [newProject, setNewProject] = useState({ name: '', description: '', status: 'active' });

  const fetchProjects = async () => {
    const data = await api.get(`/api/groups/${groupId}/projects`);
    setProjects(data);
  };

  useEffect(() => { fetchProjects(); }, [groupId]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      await api.put(`/api/groups/${groupId}/projects/${editingProject.id}`, newProject);
    } else {
      await api.post(`/api/groups/${groupId}/projects`, newProject);
    }
    setIsAddingProject(false);
    setEditingProject(null);
    setNewProject({ name: '', description: '', status: 'active' });
    fetchProjects();
  };

  const handleDeleteProject = (projectId: number) => {
    toast('Are you sure you want to delete this project? All associated tasks will also be deleted.', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/groups/${groupId}/projects/${projectId}`);
          fetchProjects();
        }
      }
    });
  };

  if (selectedProject) {
    return <ProjectDetail project={selectedProject} onBack={() => setSelectedProject(null)} user={user} groupId={groupId} />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/50 backdrop-blur-md rounded-[1.5rem] border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
          <button 
            onClick={() => setActiveSubTab('projects')} 
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2.5",
              activeSubTab === 'projects' 
                ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-md scale-[1.02]" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"
            )}
          >
            <Briefcase size={18} />
            Projects
          </button>
          <button 
            onClick={() => setActiveSubTab('investor-crm')} 
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2.5",
              activeSubTab === 'investor-crm' 
                ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-md scale-[1.02]" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"
            )}
          >
            <TrendingUp size={18} />
            Investor CRM
          </button>
          <button 
            onClick={() => setActiveSubTab('sales-crm')} 
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2.5",
              activeSubTab === 'sales-crm' 
                ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-md scale-[1.02]" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"
            )}
          >
            <DollarSign size={18} />
            Sales CRM
          </button>
          <button 
            onClick={() => setActiveSubTab('whiteboard')} 
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2.5",
              activeSubTab === 'whiteboard' 
                ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-md scale-[1.02]" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"
            )}
          >
            <Presentation size={18} />
            Whiteboard
          </button>
          <button 
            onClick={() => setActiveSubTab('dashboard')} 
            className={cn(
              "px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2.5",
              activeSubTab === 'dashboard' 
                ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-md scale-[1.02]" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"
            )}
          >
            <LayoutGrid size={18} />
            Dashboard
          </button>
        </div>
        {activeSubTab === 'projects' && (
          <Button onClick={() => setIsAddingProject(true)} className="flex items-center gap-2 rounded-2xl px-6 py-3 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all hover:-translate-y-0.5 active:translate-y-0 shrink-0">
            <Plus size={20} />
            New Project
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {activeSubTab === 'projects' ? (
            <div className="space-y-8">
              {(isAddingProject || editingProject) && (
                <Card className="p-8 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 animate-in zoom-in-95 duration-300">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                      {editingProject ? <Edit2 size={24} /> : <Plus size={24} />}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{editingProject ? 'Edit Project' : 'Create New Project'}</h3>
                      <p className="text-sm text-slate-500">Organize your team's tasks and milestones.</p>
                    </div>
                  </div>
                  <form onSubmit={handleCreateProject} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Project Name" placeholder="e.g. Q3 Marketing Campaign" value={newProject.name} onChange={(e: any) => setNewProject({ ...newProject, name: e.target.value })} required />
                      <Input label="Description" placeholder="What is this project about?" value={newProject.description} onChange={(e: any) => setNewProject({ ...newProject, description: e.target.value })} required />
                      {editingProject && (
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Status</label>
                          <select 
                            className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                            value={newProject.status}
                            onChange={(e) => setNewProject({ ...newProject, status: e.target.value })}
                          >
                            <option value="active">Active</option>
                            <option value="on-hold">On Hold</option>
                            <option value="completed">Completed</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                      <Button variant="secondary" className="rounded-xl px-8 py-3" onClick={() => { setIsAddingProject(false); setEditingProject(null); setNewProject({ name: '', description: '', status: 'active' }); }}>Cancel</Button>
                      <Button type="submit" className="rounded-xl px-10 py-3 shadow-lg shadow-brand-primary/20">{editingProject ? 'Save Changes' : 'Create Project'}</Button>
                    </div>
                  </form>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {projects.map(project => (
                  <Card 
                    key={project.id} 
                    className="p-8 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all cursor-pointer group relative overflow-hidden" 
                    onClick={() => setSelectedProject(project)}
                  >
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                      <Briefcase size={80} />
                    </div>
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all z-20">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingProject(project);
                          setNewProject({ name: project.name, description: project.description, status: project.status });
                        }}
                        className="p-2 rounded-xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 text-slate-400 hover:text-brand-primary backdrop-blur-sm shadow-sm transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteProject(project.id);
                        }}
                        className="p-2 rounded-xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 text-rose-400 hover:text-rose-600 backdrop-blur-sm shadow-sm transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="relative z-10">
                      <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-6 group-hover:bg-slate-900 group-hover:text-brand-primary transition-all duration-500 transform group-hover:rotate-6">
                        <Briefcase size={28} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-brand-primary transition-colors">{project.name}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-8 leading-relaxed">{project.description}</p>
                      <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800/50">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{project.status}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          <Calendar size={12} />
                          {parseDate(project.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
                {projects.length === 0 && !isAddingProject && (
                  <div className="col-span-full py-32 text-center bg-slate-50/50 dark:bg-slate-900/30 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
                    <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6">
                      <Briefcase size={40} />
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-bold text-lg mb-2">No projects yet</p>
                    <p className="text-slate-400 dark:text-slate-500 text-sm max-w-xs mx-auto mb-8">Create your first project to start collaborating with your team members.</p>
                    <Button onClick={() => setIsAddingProject(true)} variant="secondary" className="rounded-xl px-8">
                      <Plus size={18} className="mr-2" />
                      Get Started
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : activeSubTab === 'investor-crm' ? (
            <InvestorCRM user={user} groupId={groupId} />
          ) : activeSubTab === 'sales-crm' ? (
            <SalesCRM user={user} groupId={groupId} />
          ) : activeSubTab === 'whiteboard' ? (
            <Whiteboard groupId={groupId} user={user} />
          ) : (
            <GroupDashboard groupId={groupId} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function GroupDashboard({ groupId }: { groupId: number }) {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchStats = async () => {
      const data = await api.get(`/api/groups/${groupId}/stats`);
      setStats(data);
    };
    fetchStats();
  }, [groupId]);

  if (!stats) return (
    <div className="py-32 text-center bg-slate-50/50 dark:bg-slate-900/30 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center animate-pulse">
      <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6">
        <LayoutDashboard size={40} />
      </div>
      <p className="text-slate-500 dark:text-slate-400 font-bold text-lg mb-2">Analyzing group performance...</p>
      <p className="text-slate-400 dark:text-slate-500 text-sm">Please wait while we gather the latest insights.</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Projects', value: stats.totalProjects, icon: Briefcase, color: 'text-brand-primary', bg: 'bg-brand-primary/10', border: 'border-brand-primary/20' },
          { label: 'Total Tasks', value: stats.totalTasks, icon: CheckSquare, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
          { label: 'Top Contributor', value: stats.mostAssignedMember.name, subValue: `${stats.mostAssignedMember.taskCount} tasks assigned`, icon: Users, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
        ].map((stat, i) => (
          <Card key={i} className={cn("p-8 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300")}>
            <div className={cn("absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 rounded-full opacity-10 transition-transform group-hover:scale-110", stat.bg)} />
            <div className="relative z-10">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6", stat.bg, stat.color)}>
                <stat.icon size={24} />
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white truncate">{stat.value}</h3>
              {stat.subValue && <p className="text-xs text-slate-500 font-bold mt-2">{stat.subValue}</p>}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-10 border-none shadow-2xl rounded-[3rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Tasks per Project</h3>
            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <BarChart3 size={20} className="text-slate-400" />
            </div>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.tasksPerProject}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', backgroundColor: '#fff', padding: '16px' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="taskCount" fill="url(#barGradient)" radius={[10, 10, 0, 0]} barSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-10 border-none shadow-2xl rounded-[3rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">Project Completion</h3>
            <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <PieChartIcon size={20} className="text-slate-400" />
            </div>
          </div>
          <div className="space-y-8 max-h-[350px] overflow-y-auto pr-4 custom-scrollbar">
            {stats.tasksPerProject.map((p: any) => (
              <div key={p.name} className="space-y-3 group">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <span className="text-sm font-black text-slate-800 dark:text-slate-200 truncate block max-w-[250px]">{p.name}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{p.taskCount} total tasks</span>
                  </div>
                  <span className="text-sm font-black text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full">{p.completion}%</span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${p.completion}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={cn(
                      "h-full rounded-full shadow-sm",
                      p.completion === 100 ? "bg-emerald-500" : "bg-brand-primary"
                    )}
                  />
                </div>
              </div>
            ))}
            {stats.tasksPerProject.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                <LayoutDashboard size={40} className="mb-4 opacity-20" />
                <p className="text-sm font-bold">No project data available</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function TaskDetails({ task, onClose, user, onUpdate }: { task: Task, onClose: () => void, user: User, onUpdate: () => void }) {
  const [comment, setComment] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [attachments, setAttachments] = useState<{ name: string, url: string }[]>([]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() && attachments.length === 0) return;

    const commentData = {
      content: comment,
      attachments,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar
    };

    await api.post(`/api/tasks/${task.id}/comments`, commentData);
    setComment('');
    setAttachments([]);
    onUpdate();
    // Refresh local task data if needed, but onUpdate fetches all tasks
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Mock upload
      const url = `https://picsum.photos/seed/${Math.random()}/400/300`;
      setAttachments([...attachments, { name: file.name, url }]);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal onClose={onClose} title={task.title} size="lg">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
            <p className="text-slate-600 dark:text-slate-300">{task.description || 'No description provided.'}</p>
          </div>

          <div className="space-y-6">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare size={14} />
              Comments
            </h4>
            
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {task.comments?.map((c, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold text-xs shrink-0">
                    {c.userName?.charAt(0) || '?'}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{c.userName || 'Unknown'}</span>
                      <span className="text-[10px] text-slate-400">{parseDate(c.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl rounded-tl-none">
                      <Markdown>{c.content}</Markdown>
                      {c.attachments && c.attachments.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {c.attachments.map((a, j) => (
                            <a key={j} href={a.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-2 py-1 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-lg border border-slate-100 dark:border-slate-700 text-[10px] font-bold text-brand-primary hover:bg-brand-primary hover:text-slate-900 transition-all">
                              <Paperclip size={10} />
                              {a.name}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {(!task.comments || task.comments.length === 0) && (
                <div className="py-10 text-center text-slate-400 text-sm italic">
                  No comments yet. Start the conversation!
                </div>
              )}
            </div>

            <form onSubmit={handleAddComment} className="space-y-4">
              <div className="relative">
                <textarea 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment... Use @ to mention someone"
                  className="w-full h-32 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-brand-primary/20 text-sm resize-none"
                />
                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <label className="p-2 text-slate-400 hover:text-brand-primary cursor-pointer transition-colors">
                    <Paperclip size={18} />
                    <input type="file" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
                  </label>
                  <button type="button" className="p-2 text-slate-400 hover:text-brand-primary transition-colors">
                    <AtSign size={18} />
                  </button>
                </div>
              </div>
              
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary/10 rounded-xl text-xs font-bold text-brand-primary">
                      <Paperclip size={12} />
                      {a.name}
                      <button type="button" onClick={() => setAttachments(attachments.filter((_, j) => i !== j))} className="hover:text-rose-500">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end">
                <Button type="submit" className="rounded-xl px-8" disabled={!comment.trim() && attachments.length === 0}>
                  Post Comment
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="space-y-8">
          <div className="p-6 rounded-[2rem] bg-slate-50 dark:bg-slate-800/50 space-y-6">
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Status</h4>
              <div className={cn(
                "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                task.status === 'done' ? 'bg-emerald-100 text-emerald-700' : task.status === 'in_progress' ? 'bg-brand-primary/10 text-brand-primary' : 'bg-slate-200 text-slate-600'
              )}>
                <div className={cn("w-1.5 h-1.5 rounded-full", task.status === 'done' ? 'bg-emerald-500' : task.status === 'in_progress' ? 'bg-brand-primary' : 'bg-slate-400')} />
                {task.status.replace('_', ' ')}
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Assignee</h4>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 flex items-center justify-center text-slate-400 font-bold shadow-sm">
                  {task.assignedToName?.charAt(0) || '?'}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{task.assignedToName || 'Unassigned'}</p>
                  <p className="text-[10px] text-slate-500">Marketing Lead</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Priority</h4>
              <span className={cn(
                "text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider",
                task.priority === 'high' ? 'bg-rose-100 text-rose-700' : task.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
              )}>
                {task.priority}
              </span>
            </div>

            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Dates</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Start</span>
                  <span className="font-bold text-slate-900 dark:text-white">{task.startDate ? parseDate(task.startDate).toLocaleDateString() : 'Not set'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Due</span>
                  <span className="font-bold text-slate-900 dark:text-white">{task.endDate ? parseDate(task.endDate).toLocaleDateString() : 'Not set'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function ProjectDetail({ project, onBack, user, groupId }: { project: Project, onBack: () => void, user: User, groupId: number }) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [viewMode, setViewMode] = useState<'board' | 'gantt'>('board');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    startDate: '',
    endDate: '',
    priority: 'medium' as const
  });

  const fetchTasks = async () => {
    const data = await api.get(`/api/projects/${project.id}/tasks`);
    setTasks(data);
    if (selectedTask) {
      const updatedTask = data.find((t: Task) => t.id === selectedTask.id);
      if (updatedTask) {
        setSelectedTask(updatedTask);
      }
    }
  };

  const fetchMembers = async () => {
    const data = await api.get(`/api/groups/${groupId}/members`);
    setMembers(data);
  };

  useEffect(() => {
    fetchTasks();
    fetchMembers();
  }, [project.id]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const taskData = {
      ...newTask,
      assignedTo: newTask.assignedTo === '' ? null : parseInt(newTask.assignedTo),
      createdBy: user.id
    };
    await api.post(`/api/projects/${project.id}/tasks`, taskData);
    setIsAddingTask(false);
    setNewTask({ title: '', description: '', assignedTo: '', startDate: '', endDate: '', priority: 'medium' });
    fetchTasks();
  };

  const updateTaskStatus = async (taskId: number, status: string) => {
    await api.patch(`/api/tasks/${taskId}`, { status });
    fetchTasks();
  };

  const handleDeleteTask = (taskId: number) => {
    toast('Are you sure you want to delete this task?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/tasks/${taskId}`);
          fetchTasks();
        }
      }
    });
  };

  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    await api.put(`/api/tasks/${editingTask.id}`, editingTask);
    setEditingTask(null);
    fetchTasks();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button 
            variant="secondary" 
            onClick={onBack} 
            className="rounded-2xl p-0 h-12 w-12 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 shadow-md hover:shadow-lg transition-all border-none group"
          >
            <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{project.name}</h2>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Project Space</span>
              <div className="w-1 h-1 rounded-full bg-slate-300" />
              <span className="text-xs font-bold text-brand-primary uppercase tracking-widest">{tasks.length} Tasks</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
            <button 
              onClick={() => setViewMode('board')} 
              className={cn(
                "px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", 
                viewMode === 'board' 
                  ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-md scale-[1.02]" 
                  : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Columns size={14} />
              Board
            </button>
            <button 
              onClick={() => setViewMode('gantt')} 
              className={cn(
                "px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", 
                viewMode === 'gantt' 
                  ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-md scale-[1.02]" 
                  : "text-slate-500 hover:text-slate-700"
              )}
            >
              <TableIcon size={14} />
              Gantt
            </button>
          </div>
          <Button onClick={() => setIsAddingTask(true)} className="flex items-center gap-2 rounded-2xl px-6 py-3 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all hover:-translate-y-0.5 active:translate-y-0 ml-auto md:ml-0">
            <Plus size={20} />
            Add Task
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {(isAddingTask || editingTask) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-8 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 mb-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  {editingTask ? <Edit2 size={24} /> : <Plus size={24} />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
                  <p className="text-sm text-slate-500">Define the details and assign it to a team member.</p>
                </div>
              </div>
              <form onSubmit={editingTask ? handleUpdateTask : handleCreateTask} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label="Task Title" 
                    placeholder="e.g. Design Landing Page" 
                    value={editingTask ? editingTask.title : newTask.title} 
                    onChange={(e: any) => editingTask ? setEditingTask({ ...editingTask, title: e.target.value }) : setNewTask({ ...newTask, title: e.target.value })} 
                    required 
                  />
                  <Select 
                    label="Assign To" 
                    options={[
                      { value: '', label: 'Unassigned' },
                      ...members.map(m => ({ value: m.id.toString(), label: `${m.name} (${m.role || 'Member'})` }))
                    ]} 
                    value={editingTask ? (editingTask.assignedTo?.toString() || '') : newTask.assignedTo} 
                    onChange={(e: any) => editingTask ? setEditingTask({ ...editingTask, assignedTo: parseInt(e.target.value) }) : setNewTask({ ...newTask, assignedTo: e.target.value })} 
                  />
                  <Input 
                    label="Start Date" 
                    type="date" 
                    value={editingTask ? (editingTask.startDate || '') : newTask.startDate} 
                    onChange={(e: any) => editingTask ? setEditingTask({ ...editingTask, startDate: e.target.value }) : setNewTask({ ...newTask, startDate: e.target.value })} 
                  />
                  <Input 
                    label="End Date" 
                    type="date" 
                    value={editingTask ? (editingTask.endDate || '') : newTask.endDate} 
                    onChange={(e: any) => editingTask ? setEditingTask({ ...editingTask, endDate: e.target.value }) : setNewTask({ ...newTask, endDate: e.target.value })} 
                  />
                  <Select 
                    label="Priority" 
                    options={[{value: 'low', label: 'Low'}, {value: 'medium', label: 'Medium'}, {value: 'high', label: 'High'}]} 
                    value={editingTask ? editingTask.priority : newTask.priority} 
                    onChange={(e: any) => editingTask ? setEditingTask({ ...editingTask, priority: e.target.value as any }) : setNewTask({ ...newTask, priority: e.target.value as any })} 
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="secondary" className="rounded-xl px-8 py-3" onClick={() => editingTask ? setEditingTask(null) : setIsAddingTask(false)}>Cancel</Button>
                  <Button type="submit" className="rounded-xl px-10 py-3 shadow-lg shadow-brand-primary/20">
                    {editingTask ? 'Update Task' : 'Create Task'}
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {(['todo', 'in_progress', 'done'] as const).map(status => (
            <div key={status} className="flex flex-col gap-6">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-2.5 h-2.5 rounded-full shadow-sm", 
                    status === 'todo' ? 'bg-slate-400' : status === 'in_progress' ? 'bg-brand-primary' : 'bg-emerald-500'
                  )} />
                  <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-[10px]">
                    {status.replace('_', ' ')}
                  </h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                  {tasks.filter(t => t.status === status).length}
                </span>
              </div>
              
              <div className="space-y-4 min-h-[500px] p-2 rounded-3xl bg-slate-50/30 dark:bg-slate-900/20 border-2 border-dashed border-slate-100 dark:border-slate-800/30">
                {tasks.filter(t => t.status === status).map(task => (
                  <Card 
                    key={task.id} 
                    className="p-6 border-none shadow-md hover:shadow-xl transition-all cursor-pointer group bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[2rem] relative overflow-hidden border-l-4 border-l-transparent hover:border-l-brand-primary"
                    onClick={() => setSelectedTask(task)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <span className={cn(
                        "text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest",
                        task.priority === 'high' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' : 
                        task.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      )}>
                        {task.priority}
                      </span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setEditingTask(task); }} 
                          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-primary transition-colors"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }} 
                          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-3 leading-snug group-hover:text-brand-primary transition-colors">{task.title}</h4>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800/50">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                          {task.assignedToName?.charAt(0) || '?'}
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 truncate max-w-[80px]">{task.assignedToName || 'Unassigned'}</span>
                      </div>
                      <div className="flex gap-1">
                        {status !== 'todo' && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); updateTaskStatus(task.id, status === 'done' ? 'in_progress' : 'todo'); }} 
                            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-primary transition-colors"
                          >
                            <ChevronLeft size={12} />
                          </button>
                        )}
                        {status !== 'done' && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); updateTaskStatus(task.id, status === 'todo' ? 'in_progress' : 'done'); }} 
                            className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-primary transition-colors"
                          >
                            <ChevronRight size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
                {tasks.filter(t => t.status === status).length === 0 && (
                  <div className="py-12 text-center">
                    <p className="text-[10px] font-bold text-slate-300 dark:text-slate-700 uppercase tracking-widest">No tasks here</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card className="p-12 border-none shadow-xl rounded-[3rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-center flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6">
            <TableIcon size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Gantt View Coming Soon</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm">We're working on a powerful timeline view to help you visualize your project milestones.</p>
        </Card>
      )}

      {selectedTask && (
        <TaskDetails 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
          user={user} 
          onUpdate={fetchTasks}
        />
      )}
    </div>
  );
}

function MessagesView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [activeChannel, setActiveChannel] = useState('general');
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const { messages, sendMessage } = useAbly(activeChannel);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [recentChats, setRecentChats] = useState<User[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [isAddingChannel, setIsAddingChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');

  useEffect(() => {
    fetchChannels();
    fetchRecentChats();
  }, []);

  const fetchChannels = async () => {
    try {
      const data = await api.get('/api/channels');
      setChannels(data);
    } catch (err: any) {
      if (err?.message === 'PREMIUM_REQUIRED' || err?.message === 'SERVER_RESTARTING') return;
      console.error('Failed to fetch channels', err);
    }
  };

  const fetchRecentChats = async () => {
    try {
      const data = await api.get('/api/messages/direct/recent');
      setRecentChats(data);
    } catch (err: any) {
      if (err?.message === 'PREMIUM_REQUIRED' || err?.message === 'SERVER_RESTARTING') return;
      console.error('Failed to fetch recent chats', err);
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    try {
      await api.post('/api/channels', { name: newChannelName, description: newChannelDesc });
      setNewChannelName('');
      setNewChannelDesc('');
      setIsAddingChannel(false);
      fetchChannels();
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      toast.error('Failed to create channel');
    }
  };

  const handleDeleteChannel = (id: number) => {
    toast('Delete this channel?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          try {
            await api.delete(`/api/channels/${id}`);
            if (activeChannel === channels.find(c => c.id === id)?.name) {
              setActiveChannel('general');
            }
            fetchChannels();
            toast.success('Channel deleted');
          } catch (err: any) {
            toast.error(err.message || 'Failed to delete channel');
          }
        }
      }
    });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(inputText, user.name);
    setInputText('');
  };

  const formatMessageTime = (timestamp: any) => {
    if (!timestamp) return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let date = new Date(timestamp);
    if (isNaN(date.getTime()) && typeof timestamp === 'string') {
      date = new Date(timestamp.replace(' ', 'T') + 'Z');
    }
    if (isNaN(date.getTime())) return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const data = await api.get(`/api/connections/search?q=${q}`);
    setSearchResults(data);
  };

  const startPrivateChat = async (otherUser: User) => {
    const channelId = `dm-${Math.min(user.id, otherUser.id)}-${Math.max(user.id, otherUser.id)}`;
    setActiveChannel(channelId);
    setActiveUser(otherUser);
    setSearchQuery('');
    setSearchResults([]);
    if (!recentChats.find(c => c.id === otherUser.id)) {
      setRecentChats([otherUser, ...recentChats]);
      try {
        await api.post('/api/messages/direct/init', { targetUserId: otherUser.id });
      } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
        console.error('Failed to init chat', err);
      }
    }
  };

  const handleHideConversation = async (e: React.MouseEvent, targetUserId: number) => {
    e.stopPropagation();
    try {
      await api.post('/api/messages/direct/hide', { targetUserId });
      setRecentChats(recentChats.filter(c => c.id !== targetUserId));
      if (activeUser?.id === targetUserId) {
        setActiveChannel('general');
        setActiveUser(null);
      }
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Failed to hide conversation', err);
    }
  };

  if (!isPremium) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mb-6">
          <Lock size={40} className="text-brand-primary" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Premium Messaging</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8">
          Connect directly with founders, mentors, and investors. Upgrade to SOI Premium to unlock direct messaging and community channels.
        </p>
        <Button 
          onClick={() => setIsSubscriptionModalOpen(true)}
          className="px-8 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-brand-primary/20"
        >
          Upgrade Now
        </Button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-14rem)] flex gap-8">
      <Card className="w-80 flex flex-col p-0 border-none shadow-xl rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
        <div className="p-6 border-b border-slate-50 dark:border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-2xl text-slate-900 dark:text-white tracking-tight">Messages</h2>
            {user.role === 'SOI Staff' && (
              <button 
                onClick={() => setIsAddingChannel(!isAddingChannel)}
                className="p-2 bg-brand-primary/10 text-brand-primary rounded-xl hover:bg-brand-primary/20 hover:scale-105 transition-all"
              >
                <Plus size={18} />
              </button>
            )}
          </div>
          {isAddingChannel && (
            <form onSubmit={handleCreateChannel} className="space-y-2 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <input 
                type="text" 
                placeholder="Channel name..." 
                className="w-full px-3 py-1.5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-100 dark:border-slate-700 rounded-lg text-xs outline-none"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
              />
              <input 
                type="text" 
                placeholder="Description..." 
                className="w-full px-3 py-1.5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-100 dark:border-slate-700 rounded-lg text-xs outline-none"
                value={newChannelDesc}
                onChange={(e) => setNewChannelDesc(e.target.value)}
              />
              <div className="flex gap-2">
                <Button type="submit" size="sm" className="flex-1 text-[10px] h-7 rounded-lg">Create</Button>
                <Button type="button" size="sm" variant="outline" className="flex-1 text-[10px] h-7 rounded-lg" onClick={() => setIsAddingChannel(false)}>Cancel</Button>
              </div>
            </form>
          )}
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search connected users..." 
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary transition-all shadow-sm"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
                {searchResults.map(u => (
                  <button 
                    key={u.id} 
                    className="w-full p-3 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                    onClick={() => startPrivateChat(u)}
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 overflow-hidden flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-sm shadow-sm border border-white dark:border-slate-800">
                      {u.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {u.name}
                        <UserBadgeIcon badge={u.badge} />
                      </p>
                      <p className="text-xs text-slate-500">{u.role}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="px-4 py-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Channels</p>
          </div>
          <div 
            className={cn(
              "p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all relative group",
              activeChannel === 'general' ? "bg-brand-primary/10" : "hover:bg-slate-50 dark:hover:bg-slate-800"
            )}
            onClick={() => { setActiveChannel('general'); setActiveUser(null); }}
          >
            {activeChannel === 'general' && (
              <motion.div layoutId="activeChannelIndicator" className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-brand-primary rounded-r-full" />
            )}
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-transform duration-300",
              activeChannel === 'general' 
                ? "bg-brand-primary text-slate-900 shadow-lg shadow-brand-primary/20 scale-105" 
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:scale-105 group-hover:bg-slate-200 dark:group-hover:bg-slate-700"
            )}>#</div>
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-bold truncate transition-colors", activeChannel === 'general' ? "text-brand-primary" : "text-slate-900 dark:text-white")}>general</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Public community chat</p>
            </div>
          </div>

          {channels.map(channel => (
            <div 
              key={channel.id}
              className={cn(
                "p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all relative group",
                activeChannel === channel.name ? "bg-brand-primary/10" : "hover:bg-slate-50 dark:hover:bg-slate-800"
              )}
              onClick={() => { setActiveChannel(channel.name); setActiveUser(null); }}
            >
              {activeChannel === channel.name && (
                <motion.div layoutId="activeChannelIndicator" className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-brand-primary rounded-r-full" />
              )}
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-transform duration-300",
                activeChannel === channel.name 
                  ? "bg-brand-primary text-slate-900 shadow-lg shadow-brand-primary/20 scale-105" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:scale-105 group-hover:bg-slate-200 dark:group-hover:bg-slate-700"
              )}>#</div>
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-bold truncate transition-colors", activeChannel === channel.name ? "text-brand-primary" : "text-slate-900 dark:text-white")}>{channel.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{channel.description}</p>
              </div>
              {(user.role === 'SOI Staff' || channel.creatorId === user.id) && (
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteChannel(channel.id); }}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}

          <div className="px-4 py-2 mt-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Direct Messages</p>
          </div>
          {recentChats.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">No direct messages yet.</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Search for users above to start chatting.</p>
            </div>
          ) : (
            recentChats.map(chatUser => (
              <div 
                key={chatUser.id}
                className={cn(
                  "p-4 rounded-2xl flex items-center gap-4 cursor-pointer transition-all relative group",
                  activeUser?.id === chatUser.id ? "bg-brand-primary/10" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                )}
                onClick={() => startPrivateChat(chatUser)}
              >
                {activeUser?.id === chatUser.id && (
                  <motion.div layoutId="activeChannelIndicator" className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-brand-primary rounded-r-full" />
                )}
                <div className="relative">
                  <div className={cn(
                    "w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center font-bold transition-transform duration-300",
                    activeUser?.id === chatUser.id
                      ? "bg-brand-primary text-slate-900 shadow-lg shadow-brand-primary/20 scale-105"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:scale-105 group-hover:bg-slate-200 dark:group-hover:bg-slate-700"
                  )}>
                    {chatUser.name?.charAt(0) || '?'}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-sm font-bold truncate transition-colors", activeUser?.id === chatUser.id ? "text-brand-primary" : "text-slate-900 dark:text-white")}>{chatUser.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{chatUser.role}</p>
                </div>
                <button
                  onClick={(e) => handleHideConversation(e, chatUser.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-all"
                  title="Hide conversation"
                >
                  <X size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </Card>
      <Card className="flex-1 flex flex-col p-0 border-none shadow-2xl rounded-[2rem] bg-slate-50/50 dark:bg-slate-900/50 overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] dark:opacity-[0.05] pointer-events-none"></div>
        <div className="p-6 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 backdrop-blur-xl relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm border-2 border-white dark:border-slate-800",
                activeUser 
                  ? "bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 text-slate-600 dark:text-slate-300"
                  : "bg-gradient-to-br from-brand-primary to-brand-primary/80 text-slate-900"
              )}>
                {activeUser ? (activeUser.name ? activeUser.name[0] : '?') : '#'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-tight flex items-center gap-2">
                {activeUser ? activeUser.name : activeChannel}
                {activeUser && <UserBadgeIcon badge={activeUser.badge} />}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {activeUser ? activeUser.role : (activeChannel === 'general' ? 'Public community chat' : 'Channel chat')}
                </p>
                <span className="w-1 h-1 bg-slate-300 dark:bg-slate-600 rounded-full"></span>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse inline-block"></span>
                  Online
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="p-3 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/10 rounded-xl transition-all shadow-sm border border-transparent hover:border-brand-primary/20 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 ml-2">
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>
        <div className="flex-1 p-8 overflow-y-auto flex flex-col-reverse relative z-10">
          <div className="flex flex-col gap-6">
            {messages.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20"
              >
                <div className="w-24 h-24 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-brand-primary/5 border border-slate-100 dark:border-slate-700">
                  <MessageSquare size={36} className="text-brand-primary/40" />
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">No messages yet. Start the conversation!</p>
              </motion.div>
            ) : (
              <AnimatePresence>
                {messages.map((msg: any, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={cn("flex items-end gap-3", msg.data.clientId === user.name ? "flex-row-reverse" : "")}
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-sm font-bold shadow-sm overflow-hidden flex-shrink-0 border-2 border-white dark:border-slate-900">
                      <div className="w-full h-full flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold">
                        {msg.data.clientId?.charAt(0) || '?'}
                      </div>
                    </div>
                    <div className={cn(
                      "p-4 max-w-[75%] shadow-md relative group",
                      msg.data.clientId === user.name 
                        ? "bg-gradient-to-br from-brand-primary to-brand-primary/90 text-slate-900 rounded-2xl rounded-br-sm" 
                        : "bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 text-slate-800 dark:text-slate-200 rounded-2xl rounded-bl-sm border border-slate-100 dark:border-slate-700"
                    )}>
                      <p className={cn("text-[10px] font-bold mb-1 uppercase tracking-wider", msg.data.clientId === user.name ? "text-slate-900/60" : "text-brand-primary")}>
                        {msg.data.clientId || 'Unknown'}
                      </p>
                      <p className="text-sm font-medium leading-relaxed">{msg.data.text}</p>
                      <span className={cn("text-[9px] absolute bottom-2 opacity-0 group-hover:opacity-100 transition-opacity", msg.data.clientId === user.name ? "right-full mr-2 text-slate-400" : "left-full ml-2 text-slate-400")}>
                        {formatMessageTime(msg.timestamp || msg.data?.timestamp)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
        <div className="p-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 relative z-10">
          <form onSubmit={handleSend} className="flex gap-3 max-w-4xl mx-auto items-end">
            <button type="button" className="p-4 text-slate-400 hover:text-brand-primary bg-slate-100/50 dark:bg-slate-800/50 hover:bg-brand-primary/10 rounded-full transition-all flex-shrink-0">
              <Plus size={20} />
            </button>
            <div className="flex-1 relative bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-3xl focus-within:ring-4 focus-within:ring-brand-primary/20 focus-within:border-brand-primary transition-all shadow-inner flex items-center">
              <input 
                type="text" 
                placeholder="Type your message..." 
                className="w-full px-6 py-4 bg-transparent outline-none text-sm dark:text-white"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button type="button" className="pr-4 text-slate-400 hover:text-brand-primary transition-colors">
                <Smile size={20} />
              </button>
            </div>
            <Button 
              type="submit" 
              disabled={!inputText.trim()}
              className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center p-0 transition-all duration-300 flex-shrink-0",
                inputText.trim() 
                  ? "bg-brand-primary text-slate-900 shadow-lg shadow-brand-primary/30 hover:scale-105" 
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
              )}
            >
              <Send size={20} className={cn("transition-transform", inputText.trim() ? "ml-1" : "")} />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}

function CertificateModal({ isOpen, onClose, userName, courseName }: { isOpen: boolean, onClose: () => void, userName: string, courseName: string }) {
  if (!isOpen) return null;

  const handleDownload = async () => {
    const element = document.getElementById('certificate-content');
    // @ts-ignore
    const opt = {
      margin: 0,
      filename: `certificate-${courseName.replace(/\s+/g, '-').toLowerCase()}.pdf`,
      image: { type: 'jpeg', quality: 1 },
      html2canvas: { scale: 4, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };
    // @ts-ignore
    const html2pdf = (await import('html2pdf.js')).default;
    // @ts-ignore
    html2pdf().set(opt).from(element).save();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white text-slate-900 shadow-2xl rounded-xl overflow-hidden">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
        >
          <X size={24} />
        </button>
        
        <div className="p-8 flex justify-end bg-slate-50 border-b border-slate-100">
           <Button onClick={handleDownload} className="flex items-center gap-2">
             <Download size={16} /> Download PDF
           </Button>
        </div>

        <div id="certificate-content" className="w-full aspect-[1.414/1] bg-white p-12 flex flex-col items-center justify-between text-center border-[20px] border-double border-slate-900 relative">
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
            <Logo className="w-[500px] h-auto grayscale" />
          </div>
          
          <div className="w-full flex justify-center mb-8 relative z-10">
            <Logo className="w-48 h-auto" />
          </div>

          <div className="space-y-6 max-w-4xl mx-auto relative z-10">
            <h1 className="text-5xl font-serif font-bold text-slate-900 uppercase tracking-widest mb-4">Certificate of Completion</h1>
            
            <p className="text-xl text-slate-600 font-serif italic">This certificate acknowledges that</p>
            
            <h2 className="text-4xl font-bold text-brand-primary font-serif border-b-2 border-slate-200 pb-4 px-12 inline-block">
              Mr/Ms {userName}
            </h2>
            
            <p className="text-xl text-slate-600 font-serif italic mt-4">
              has completed <span className="font-bold text-slate-900">{courseName}</span> of the Startup Olympus Incubation Program.
            </p>
            
            <p className="text-lg text-slate-500 max-w-3xl mx-auto leading-relaxed mt-4 font-serif">
              This is a proven track record of yet another level of maturity for their startup idea upon which they have registered in Startup Olympus.
            </p>
          </div>

          <div className="w-full grid grid-cols-2 gap-20 mt-16 px-20 relative z-10">
            <div className="flex flex-col items-center">
              <div className="w-48 h-20 border-b-2 border-slate-900 mb-4 flex items-end justify-center pb-2">
                 <img src="https://upload.wikimedia.org/wikipedia/commons/e/e4/Signature_sample.svg" className="h-16 opacity-80" alt="Signature" />
              </div>
              <p className="font-bold text-lg font-serif">Mr. Abderrahim Hamidine</p>
              <p className="text-sm text-slate-500 uppercase tracking-widest font-serif">CEO, Startup Olympus</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-48 h-20 border-b-2 border-slate-900 mb-4 flex items-end justify-center pb-2">
                 <img src="https://upload.wikimedia.org/wikipedia/commons/0/00/Signature_sample.svg" className="h-16 opacity-80" alt="Signature" />
              </div>
              <p className="font-bold text-lg font-serif">Mr. Hamza El moubarik</p>
              <p className="text-sm text-slate-500 uppercase tracking-widest font-serif">CPO, Startup Olympus</p>
            </div>
          </div>
          
          <div className="absolute bottom-4 left-0 w-full text-center">
             <p className="text-xs text-slate-400">Verified Certificate ID: {Math.random().toString(36).substring(2, 10).toUpperCase()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function IncubationView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [submissionFilter, setSubmissionFilter] = useState('');
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState('pending');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [isSubmittingModule, setIsSubmittingModule] = useState(false);
  const [team, setTeam] = useState<any>(null);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [teamSearchQuery, setTeamSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    if (showTeamModal) {
      api.get('/api/users').then(data => {
        // filter out current user and map to users array
        setAllUsers(data as User[]);
      }).catch(console.error);
    }
  }, [showTeamModal]);

  const fetchTeam = async () => {
    if (user.role !== 'Startup Founder') return;
    try {
      const data = await api.get('/api/incubation/team');
      setTeam(data.team);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  // Persistence for selectedCourse and selectedModule
  useEffect(() => {
    const savedCourseId = localStorage.getItem('selected-course-id');
    const savedModuleId = localStorage.getItem('selected-module-id');
    
    if (savedCourseId && courses.length > 0) {
      const course = courses.find(c => c.id === Number(savedCourseId));
      if (course) {
        setSelectedCourse(course);
        fetchModules(course.id);
        
        if (savedModuleId) {
          // We'll need to wait for modules to be fetched to set the selected module
          // This will be handled in another useEffect
        }
      }
    }
  }, [courses.length]); // Run when courses are loaded

  useEffect(() => {
    if (selectedCourse) {
      localStorage.setItem('selected-course-id', selectedCourse.id.toString());
    } else {
      localStorage.removeItem('selected-course-id');
      localStorage.removeItem('selected-module-id');
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (selectedModule) {
      localStorage.setItem('selected-module-id', selectedModule.id.toString());
    } else {
      localStorage.removeItem('selected-module-id');
    }
  }, [selectedModule]);

  // Restore selectedModule once modules are loaded
  useEffect(() => {
    const savedModuleId = localStorage.getItem('selected-module-id');
    if (savedModuleId && modules.length > 0 && !selectedModule) {
      const module = modules.find(m => m.id === Number(savedModuleId));
      if (module) {
        setSelectedModule(module);
      }
    }
  }, [modules]);
  
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [newCourse, setNewCourse] = useState({ title: '', description: '', content: '' });

  const [isAddingModule, setIsAddingModule] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [newModule, setNewModule] = useState({ 
    title: '', 
    description: '', 
    content: '', 
    submissionRequirement: '',
    type: 'assessment' as any, 
    orderIndex: 0,
    videoUrl: '',
    youtubeUrl: '',
    mcqData: [] as MCQQuestion[]
  });

  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [submissionText, setSubmissionText] = useState<string>('');
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    if (selectedModule) {
      const draft = localStorage.getItem(`draft-module-${selectedModule.id}`);
      if (draft && !submissionText) setSubmissionText(draft);
    }
  }, [selectedModule]);

  const handleUpdateSubmissionText = (val: string) => {
    setSubmissionText(val);
    if (selectedModule) {
      localStorage.setItem(`draft-module-${selectedModule.id}`, val);
    }
  };

  const [assetFile, setAssetFile] = useState<File | null>(null);
  const [isUploadingAsset, setIsUploadingAsset] = useState(false);
  
  const [showCertificate, setShowCertificate] = useState(false);

  const [courseModules, setCourseModules] = useState<Record<number, Module[]>>({});
  const [expandedCourseIds, setExpandedCourseIds] = useState<number[]>([]);

  const fetchData = async () => {
    const c = await api.get('/api/courses');
    setCourses(c);

    // Fetch modules for all courses to show them in the new list view
    const allMods: Record<number, Module[]> = {};
    for (const crs of c) {
      if (crs.isEnrolled || user.role === 'Mentor' || user.role === 'SOI Staff') {
        try {
          allMods[crs.id] = await api.get(`/api/courses/${crs.id}/modules`);
        } catch(e) {}
      }
    }
    setCourseModules(allMods);
    if (c.length > 0) {
      setExpandedCourseIds([c[0].id]);
    }

    if (user.role === 'Mentor' || user.role === 'SOI Staff') {
      const s = await api.get('/api/submissions/mentor');
      setSubmissions(s);
    }
  };

  const fetchModules = async (courseId: number) => {
    const m = await api.get(`/api/courses/${courseId}/modules`);
    setModules(m);
  };

  const toggleCourseExpand = (courseId: number) => {
    if (expandedCourseIds.includes(courseId)) {
      setExpandedCourseIds(expandedCourseIds.filter(id => id !== courseId));
    } else {
      setExpandedCourseIds([...expandedCourseIds, courseId]);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCourse) {
      await api.patch(`/api/courses/${editingCourse.id}`, newCourse);
    } else {
      await api.post('/api/courses', newCourse);
    }
    setIsAddingCourse(false);
    setEditingCourse(null);
    setNewCourse({ title: '', description: '', content: '' });
    fetchData();
  };

  const handleEnterCourse = async (course: Course) => {
    setSelectedCourse(course);
    await fetchModules(course.id);
  };

  const handleAddModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    if (editingModule) {
      await api.patch(`/api/modules/${editingModule.id}`, newModule);
    } else {
      await api.post(`/api/courses/${selectedCourse.id}/modules`, { ...newModule, orderIndex: modules.length });
    }
    setIsAddingModule(false);
    setEditingModule(null);
    setNewModule({ 
      title: '', 
      description: '', 
      content: '', 
      submissionRequirement: '', 
      type: 'assessment', 
      orderIndex: 0,
      videoUrl: '',
      youtubeUrl: '',
      mcqData: [] as MCQQuestion[]
    });
    fetchModules(selectedCourse.id);
  };

  const handleDeleteCourse = (courseId: number) => {
    toast('Are you sure you want to delete this course and all its modules?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/courses/${courseId}`);
          fetchData();
        }
      }
    });
  };

  const handleDeleteModule = (moduleId: number) => {
    toast('Are you sure you want to delete this module?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/modules/${moduleId}`);
          if (selectedCourse) fetchModules(selectedCourse.id);
        }
      }
    });
  };

  const handleEnroll = async (course: Course) => {
    await api.post(`/api/courses/${course.id}/enroll`, {});
    await fetchData();
    toast.success('Enrolled successfully! You can now start the incubation process.');
    handleEnterCourse(course);
  };

  const handleCompleteModule = async (moduleId: number) => {
    await api.post(`/api/modules/${moduleId}/complete`, {});
    if (selectedCourse) fetchModules(selectedCourse.id);
    fetchData();
    setSelectedModule(null);
  };

  const handleSubmitModule = async (moduleId: number) => {
    if (isSubmittingModule) return;
    const isEvaluation = selectedModule?.type === 'evaluation';
    const hasMcqData = isEvaluation && selectedModule?.mcqData && selectedModule.mcqData.length > 0;
    
    if (!isEvaluation && !submissionFile && !submissionText.trim()) {
      toast.error('Please provide either a file or a text submission.');
      return;
    }

    if (hasMcqData && selectedModule?.mcqData) {
      const allAnswered = selectedModule.mcqData.every((_, i) => mcqAnswers[i] !== undefined);
      if (!allAnswered) {
        toast.error('Please answer all multiple choice questions before submitting.');
        return;
      }
    }
    
    setIsSubmittingModule(true);
    try {
      const formData = new FormData();
      if (submissionFile) formData.append('file', submissionFile);
      formData.append('submissionText', isEvaluation && !hasMcqData ? 'Evaluation Requested' : submissionText);
      
      if (hasMcqData && selectedModule?.mcqData) {
        // Convert mcqAnswers object to an array of indices
        const answersArray = selectedModule.mcqData.map((_, i) => mcqAnswers[i]);
        formData.append('mcqAnswers', JSON.stringify(answersArray));
      }

      const res = await fetch(`/api/modules/${moduleId}/submit`, {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
        body: formData
      });
      
      if (!res.ok) {
        toast.error('Submission failed');
        return;
      }

      const data = await res.json();

      setSubmissionFile(null);
      setSubmissionText('');
      setMcqAnswers({});
      localStorage.removeItem(`draft-module-${moduleId}`);
      
      if (selectedCourse) fetchModules(selectedCourse.id);
      fetchData();
      setSelectedModule(null);
      
      try {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#4f46e5', '#10b981', '#f59e0b']
        });
      } catch(e) {}
      
      if (data.status === 'completed') {
        toast.success(`Assessment completed! Your score: ${data.grade}/100. +50 Momentum Points!`);
      } else {
        toast.success('Deliverable submitted successfully! +50 Momentum Points!');
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error('An error occurred during submission.');
    } finally {
      setIsSubmittingModule(false);
    }
  };

  const handleAssetUpload = async () => {
    if (!assetFile) return;
    setIsUploadingAsset(true);
    
    const formData = new FormData();
    formData.append('file', assetFile);

    try {
      const res = await fetch('/api/modules/upload-asset', {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
        body: formData
      });
      
      if (!res.ok) throw new Error('Upload failed');
      
      const data = await res.json();
      const url = data.fileUrl;
      const mime = data.mimeType;
      
      let markdown = '';
      if (mime.startsWith('image/')) {
        markdown = `\n![Image](${url})\n`;
      } else if (mime.startsWith('video/')) {
        markdown = `\n<video controls width="100%"><source src="${url}" type="${mime}">Your browser does not support the video tag.</video>\n`;
      } else if (mime.startsWith('audio/')) {
        markdown = `\n<audio controls><source src="${url}" type="${mime}">Your browser does not support the audio tag.</audio>\n`;
      } else {
        markdown = `\n[Download Attachment](${url})\n`;
      }
      
      setNewModule({ ...newModule, content: newModule.content + markdown });
      setAssetFile(null);
      // Reset file input
      const fileInput = document.getElementById('asset-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
    } catch (error: any) { if (error?.message === 'PREMIUM_REQUIRED') return;
      toast.error('Asset upload failed');
    } finally {
      setIsUploadingAsset(false);
    }
  };

  const [isUploadingFeedback, setIsUploadingFeedback] = useState<number | null>(null);

  const handleFeedbackFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, subId: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingFeedback(subId);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/modules/upload-asset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        const input = document.getElementById(`feedback-file-${subId}`) as HTMLInputElement;
        if (input) input.value = data.fileUrl;
        toast.success("Feedback file uploaded successfully");
      } else {
        toast.error("Failed to upload feedback file");
      }
    } catch (err) {
      toast.error("Failed to upload feedback file");
    } finally {
      setIsUploadingFeedback(null);
    }
  };

  const handleReview = async (id: number, status: string, feedback: string, feedbackFile?: string, grade?: number) => {
    await api.patch(`/api/submissions/${id}`, { status, feedback, feedbackFile, grade });
    fetchData();
  };

  const isModuleLocked = (mod: Module, index: number) => {
    if (user.role !== 'Startup Founder' || isPremium) return false;
    // Use the backend provided flag if available, otherwise fallback to local logic
    if (mod.isLocked !== undefined) return mod.isLocked;
    
    if (index === 0) return false;
    for (let i = 0; i < index; i++) {
      const prev = modules[i];
      if (prev.status !== 'completed') return true;
    }
    return false;
  };

  const getYoutubeEmbedUrl = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const isCourseCompleted = modules.length > 0 && modules.every(m => m.status === 'completed');

  if (selectedModule) {
    return (
      <div className="max-w-[1400px] mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <button 
            onClick={() => setSelectedModule(null)}
            className="flex items-center gap-2 text-brand-primary font-bold hover:gap-3 transition-all group"
          >
            <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Back to Curriculum
          </button>
          
          <div className={cn(
            "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm self-start md:self-center",
            selectedModule.status === 'completed' ? "bg-emerald-100 text-emerald-700" : 
            selectedModule.status === 'pending_review' ? "bg-amber-100 text-amber-700" : 
            selectedModule.status === 'rejected' ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-500"
          )}>
            {selectedModule.status === 'completed' ? 'Verified' : selectedModule.status?.replace('_', ' ') || 'Not Started'}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT PANE: Video & Learning Material */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
              <div className="p-8 md:p-10 border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">{selectedModule.title}</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-3 font-medium text-lg max-w-3xl">{selectedModule.description}</p>
                
                {/* Team Co-pilot presence info mocked since it's hard to poll live members natively, visually impressive */}
                {user.role === 'Startup Founder' && (
                  <div className="mt-6 flex items-center gap-3">
                     <div className="flex -space-x-2">
                       <div className="w-8 h-8 rounded-full bg-indigo-500 border-2 border-white dark:border-slate-800 flex items-center justify-center text-[10px] text-white font-bold animate-pulse shadow-lg ring-2 ring-indigo-500/20">
                          CO
                       </div>
                     </div>
                     <span className="text-xs font-bold text-slate-500"><span className="text-indigo-500">Co-founder</span> is studying this module</span>
                  </div>
                )}
              </div>

              <div className="p-8 md:p-10 space-y-12">
                <section>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                        <BookOpen size={22} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Learning Material</h3>
                    </div>
                  </div>

                  {(selectedModule.youtubeUrl || selectedModule.videoUrl) && (
                    <div className="mb-10 rounded-[2rem] overflow-hidden bg-black aspect-video shadow-2xl border border-slate-200 dark:border-slate-800 relative group">
                      {selectedModule.youtubeUrl ? (
                        <iframe 
                          width="100%" 
                          height="100%" 
                          src={getYoutubeEmbedUrl(selectedModule.youtubeUrl) || ''} 
                          title="YouTube video player" 
                          frameBorder="0" 
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                          allowFullScreen
                        ></iframe>
                      ) : (
                        <video controls className="w-full h-full">
                          <source src={selectedModule.videoUrl} />
                          Your browser does not support the video tag.
                        </video>
                      )}
                    </div>
                  )}

                  <div className="prose prose-slate dark:prose-invert max-w-none prose-lg prose-p:leading-relaxed prose-headings:tracking-tight bg-slate-50/30 dark:bg-slate-900/30 p-8 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                    {selectedModule.content ? (
                      <div dangerouslySetInnerHTML={{ __html: selectedModule.content }} />
                    ) : (
                      <p className="text-slate-400 italic">No content available for this module.</p>
                    )}
                  </div>
                </section>
              </div>
            </Card>

            {/* Submissions are placed here for Mentor or Founder History */}
            {selectedModule.allSubmissions && selectedModule.allSubmissions.length > 0 && (
              <section className="space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Submissions History</h3>
                </div>
                {selectedModule.allSubmissions.map((sub, index) => (
                  <div key={sub.id} className="bg-slate-50 dark:bg-slate-800/50 p-10 rounded-[2rem] border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center",
                          sub.status === 'validated' ? "bg-emerald-100 text-emerald-600" :
                          sub.status === 'rejected' ? "bg-red-100 text-red-600" :
                          "bg-amber-100 text-amber-600"
                        )}>
                          {sub.status === 'validated' ? <CheckCircle size={22} /> : sub.status === 'rejected' ? <X size={22} /> : <Clock size={22} />}
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            Version {selectedModule.allSubmissions!.length - index}
                            <span className="text-xs font-medium text-slate-500 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                              Submitted by: {sub.founderName}
                            </span>
                          </h4>
                          <p className="text-sm text-slate-500 capitalize">{sub.status.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-right">
                        {sub.grade !== null && (
                          <div>
                            <p className="text-sm text-slate-500">Grade</p>
                            <p className="font-bold text-xl text-slate-900 dark:text-white">{sub.grade}/100</p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      {sub.content ? (
                        <div>
                          <AnnotatableSubmission 
                            submission={{
                              id: sub.id,
                              courseId: sub.courseId,
                              courseTitle: '',
                              founderId: user.id,
                              founderName: user.name,
                              content: sub.content,
                              status: sub.status as any,
                              comments: typeof sub.comments === 'string' ? JSON.parse(sub.comments || '[]') : (sub.comments || [])
                            }} 
                            user={user} 
                            onUpdate={() => fetchModules(selectedModule.courseId)} 
                          />
                        </div>
                      ) : null}
                      
                      {sub.submissionFile && (
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Submitted File</p>
                          <a 
                            href={sub.submissionFile} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-brand-primary hover:text-brand-primary/80 font-bold text-sm transition-colors"
                          >
                            <Download size={16} />
                            View/Download File
                          </a>
                        </div>
                      )}

                      {sub.feedback && (
                        <div className="mt-6 p-6 bg-brand-primary/5 border border-brand-primary/20 rounded-2xl">
                          <p className="text-[10px] font-bold text-brand-primary uppercase tracking-widest mb-2">Mentor Feedback</p>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{sub.feedback}</p>
                          {sub.feedbackFile && (
                            <a 
                              href={sub.feedbackFile} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 mt-4 text-brand-primary hover:text-brand-primary/80 font-bold text-sm transition-colors"
                            >
                              <Download size={16} />
                              View Attached Feedback File
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </section>
            )}
          </div>

          {/* RIGHT PANE: Actions, Submissions, Evaluation (Sticky) */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-8 max-h-[90vh] overflow-y-auto no-scrollbar pb-10">
            
            {(selectedModule.feedback || (selectedModule.grade !== undefined && selectedModule.grade !== null)) && (
              <div className="bg-brand-primary/10 p-8 rounded-[2rem] border-2 border-brand-primary/20 shadow-lg shadow-brand-primary/5 flex gap-4">
                <div className="w-12 h-12 rounded-full bg-brand-primary flex items-center justify-center text-slate-900 shrink-0 shadow-sm">
                  <MessageSquare size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-black text-brand-primary uppercase tracking-widest">Mentor Feedback</p>
                    {selectedModule.grade !== undefined && selectedModule.grade !== null && (
                      <span className="px-3 py-1 bg-white dark:bg-slate-900 text-brand-primary rounded-full text-xs font-bold shadow-sm">
                        Grade: {selectedModule.grade}/100
                      </span>
                    )}
                  </div>
                  {selectedModule.feedback && (
                    <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed mt-2">{selectedModule.feedback}</p>
                  )}
                </div>
              </div>
            )}

            {user.role === 'Startup Founder' && (
              <div className="space-y-6">
                {!isPremium && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 p-6 rounded-[2rem] flex items-start gap-4">
                    <div className="p-3 bg-amber-100 dark:bg-amber-800 rounded-xl text-amber-600">
                      <Lock size={24} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-amber-900 dark:text-amber-100">Premium Feature</h4>
                      <p className="text-sm text-amber-700 dark:text-amber-300 mt-1 font-medium">
                        Submissions and mentoring require premium.
                      </p>
                      <button 
                        onClick={() => setIsSubscriptionModalOpen(true)}
                        className="mt-3 text-sm font-black text-amber-600 hover:text-amber-700 transition-colors"
                      >
                        Upgrade Now &rarr;
                      </button>
                    </div>
                  </div>
                )}

                <div className={cn("space-y-6", !isPremium && "opacity-50 pointer-events-none grayscale-[0.5]")}>
                  <Card className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                    <div className="flex items-center gap-3 mb-6 relative z-10">
                      <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center text-brand-accent">
                        <Rocket size={22} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {selectedModule.type === 'evaluation' ? (selectedModule.mcqData && selectedModule.mcqData.length > 0 ? 'Assessment' : 'Request Evaluation') : 'Submit Deliverable'}
                      </h3>
                    </div>
                    <div className="prose prose-slate dark:prose-invert max-w-none prose-p:leading-relaxed mb-8 text-sm font-medium relative z-10" dangerouslySetInnerHTML={{ __html: selectedModule.submissionRequirement || (selectedModule.type === 'evaluation' ? (selectedModule.mcqData && selectedModule.mcqData.length > 0 ? "Please answer the following multiple choice questions." : "Request an evaluation from your mentor.") : "Please upload your deliverable for this module.") }} />
                    
                    <div className="space-y-6 relative z-10">
                      {selectedModule.type === 'evaluation' && selectedModule.mcqData && selectedModule.mcqData.length > 0 && (
                        <div className="space-y-6 mb-8">
                          {selectedModule.mcqData.map((q, qIndex) => (
                            <div key={qIndex} className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
                              <p className="font-bold text-slate-900 dark:text-white mb-4 text-sm">{qIndex + 1}. {q.question}</p>
                              <div className="space-y-3">
                                {q.options.map((opt, optIndex) => (
                                  <label key={optIndex} className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors group">
                                    <input 
                                      type="radio" 
                                      name={`question-${qIndex}`}
                                      checked={mcqAnswers[qIndex] === optIndex}
                                      onChange={() => setMcqAnswers({ ...mcqAnswers, [qIndex]: optIndex })}
                                      className="w-4 h-4 mt-0.5 text-brand-primary border-slate-300 focus:ring-brand-primary"
                                    />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white">{opt}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {selectedModule.type !== 'evaluation' && (
                        <>
                          <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Submission Draft (Auto-saves)</label>
                            <RichTextEditor 
                              value={submissionText}
                              onChange={handleUpdateSubmissionText}
                              placeholder="Type your submission here..."
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Upload File (Optional)</label>
                            <div className="relative group">
                              <input 
                                type="file"
                                className="w-full px-4 py-3 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-sm font-medium text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:uppercase file:tracking-widest file:font-black file:bg-brand-primary file:text-slate-900 hover:border-brand-primary transition-all cursor-pointer"
                                onChange={(e) => setSubmissionFile(e.target.files ? e.target.files[0] : null)}
                              />
                            </div>
                          </div>
                        </>
                      )}
                      <Button 
                        className="w-full py-5 rounded-2xl shadow-xl shadow-brand-primary/20 text-base font-black flex items-center justify-center gap-2 hover:-translate-y-1 transition-all" 
                        disabled={isSubmittingModule || (selectedModule.type !== 'evaluation' && !submissionFile && !submissionText.trim())}
                        onClick={() => handleSubmitModule(selectedModule.id)}
                      >
                        {isSubmittingModule ? (
                          <>
                            <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          selectedModule.status === 'completed' || selectedModule.status === 'pending_review' || selectedModule.status === 'rejected' ? 'Resubmit Deliverable' : selectedModule.type === 'evaluation' ? (selectedModule.mcqData && selectedModule.mcqData.length > 0 ? 'Submit Assessment' : 'Request Evaluation') : 'Submit Deliverable'
                        )}
                      </Button>
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (selectedCourse) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <button 
            onClick={() => setSelectedCourse(null)}
            className="flex items-center gap-2 text-brand-primary font-bold hover:gap-3 transition-all group"
          >
            <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Back to Courses
          </button>
          <div className="flex items-center gap-4">
            {user.role === 'Startup Founder' && isCourseCompleted && (
              <Button onClick={() => setShowCertificate(true)} className="flex items-center gap-2 rounded-xl px-6 bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20">
                <GraduationCap size={20} />
                Claim Certificate
              </Button>
            )}
            {(user.role === 'Mentor' || user.role === 'SOI Staff') && (
              <Button onClick={() => setIsAddingModule(true)} className="flex items-center gap-2 rounded-xl px-6">
                <Plus size={20} />
                Add New Module
              </Button>
            )}
          </div>
        </div>

        <CertificateModal 
          isOpen={showCertificate} 
          onClose={() => setShowCertificate(false)} 
          userName={user.name} 
          courseName={selectedCourse.title} 
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="p-10 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
              <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">{selectedCourse.title}</h1>
              <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-8">{selectedCourse.description}</p>
              <div className="flex flex-wrap items-center gap-6 pt-8 border-t border-slate-50 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400">
                    <UserIcon size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Mentor</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{selectedCourse.mentorName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Curriculum</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{modules.length} Modules</p>
                  </div>
                </div>
              </div>
            </Card>

            {isAddingModule && (
              <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                <form onSubmit={handleAddModule} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Module Title" placeholder="e.g. Market Validation" value={newModule.title} onChange={(e: any) => setNewModule({ ...newModule, title: e.target.value })} required />
                    <Input label="Short Description" placeholder="Brief overview of the module" value={newModule.description} onChange={(e: any) => setNewModule({ ...newModule, description: e.target.value })} required />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Select 
                      label="Module Type" 
                      options={[
                        { value: 'learning', label: 'Learning Material' },
                        { value: 'deliverable', label: 'Deliverable' },
                        { value: 'assessment', label: 'Assessment' },
                        { value: 'evaluation', label: 'Evaluation (Staff/Mentor Only)' }
                      ]}
                      value={newModule.type}
                      onChange={(e: any) => setNewModule({ ...newModule, type: e.target.value as any })}
                    />
                    <Input 
                      label="YouTube Video Link (Optional)" 
                      placeholder="https://www.youtube.com/watch?v=..." 
                      value={newModule.youtubeUrl} 
                      onChange={(e: any) => setNewModule({ ...newModule, youtubeUrl: e.target.value })} 
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Upload Video Material (Optional)</label>
                      <div className="flex items-center gap-3">
                        <input 
                          id="video-material-upload"
                          type="file" 
                          accept="video/*"
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files ? e.target.files[0] : null;
                            if (file) {
                              // Reuse handleAssetUpload logic but for a specific field
                              const uploadVideo = async () => {
                                const formData = new FormData();
                                formData.append('file', file);
                                const res = await fetch('/api/modules/upload-asset', {
                                  method: 'POST',
                                  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                                  body: formData
                                });
                                if (res.ok) {
                                  const data = await res.json();
                                  setNewModule(prev => ({ ...prev, videoUrl: data.fileUrl }));
                                }
                              };
                              uploadVideo();
                            }
                          }}
                        />
                        <Button 
                          type="button"
                          variant="secondary" 
                          className="w-full text-xs px-4 py-3 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200"
                          onClick={() => document.getElementById('video-material-upload')?.click()}
                        >
                          <Video size={16} />
                          {newModule.videoUrl ? 'Video Uploaded' : 'Upload Video File'}
                        </Button>
                        {newModule.videoUrl && (
                          <Button 
                            type="button" 
                            variant="secondary" 
                            className="text-rose-500 p-2 rounded-xl"
                            onClick={() => setNewModule(prev => ({ ...prev, videoUrl: '' }))}
                          >
                            <Trash2 size={16} />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Learning Material (Markdown)</label>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <input 
                          id="asset-upload"
                          type="file" 
                          className="hidden" 
                          onChange={(e) => setAssetFile(e.target.files ? e.target.files[0] : null)}
                        />
                        <Button 
                          type="button"
                          variant="secondary" 
                          className="text-xs px-4 py-2 flex items-center gap-2 rounded-xl"
                          onClick={() => document.getElementById('asset-upload')?.click()}
                        >
                          <FileUp size={16} />
                          Select Media
                        </Button>
                        {assetFile && (
                          <div className="flex items-center gap-3 flex-1">
                            <span className="text-xs font-mono truncate max-w-[200px] text-slate-500">{assetFile.name}</span>
                            <Button 
                              type="button"
                              className="text-xs px-4 py-2 rounded-xl"
                              onClick={handleAssetUpload}
                              disabled={isUploadingAsset}
                            >
                              {isUploadingAsset ? 'Uploading...' : 'Attach to Content'}
                            </Button>
                          </div>
                        )}
                        <div className="flex items-center gap-4 ml-auto text-slate-300">
                          <ImageIcon size={18} />
                          <Video size={18} />
                          <Music size={18} />
                        </div>
                      </div>
                      <RichTextEditor 
                        value={newModule.content}
                        onChange={(val) => setNewModule({ ...newModule, content: val })}
                        placeholder="# Module Content&#10;&#10;Use the attachment tool above to insert media..."
                      />
                    </div>
                  </div>

                  {newModule.type === 'evaluation' && (
                    <div className="space-y-4 bg-brand-primary/5 p-6 rounded-2xl border border-brand-primary/10">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Multiple Choice Questions (MCQ)</label>
                        <Button 
                          type="button" 
                          variant="secondary" 
                          className="text-xs px-4 py-2 rounded-xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 shadow-sm"
                          onClick={() => {
                            setNewModule({
                              ...newModule,
                              mcqData: [...(newModule.mcqData || []), { question: '', options: ['', '', '', ''], correctIndex: 0 }]
                            });
                          }}
                        >
                          + Add Question
                        </Button>
                      </div>
                      
                      {newModule.mcqData && newModule.mcqData.map((q, qIndex) => (
                        <div key={qIndex} className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 space-y-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <Input 
                                placeholder={`Question ${qIndex + 1}`}
                                value={q.question}
                                onChange={(e: any) => {
                                  const newMcqData = [...newModule.mcqData];
                                  newMcqData[qIndex].question = e.target.value;
                                  setNewModule({ ...newModule, mcqData: newMcqData });
                                }}
                              />
                            </div>
                            <Button 
                              type="button" 
                              variant="ghost" 
                              className="text-rose-500 p-2 hover:bg-rose-50 rounded-xl"
                              onClick={() => {
                                const newMcqData = [...newModule.mcqData];
                                newMcqData.splice(qIndex, 1);
                                setNewModule({ ...newModule, mcqData: newMcqData });
                              }}
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 border-l-2 border-slate-100 dark:border-slate-700">
                            {q.options.map((opt, optIndex) => (
                              <div key={optIndex} className="flex items-center gap-3">
                                <input 
                                  type="radio" 
                                  name={`correct-${qIndex}`} 
                                  checked={q.correctIndex === optIndex}
                                  onChange={() => {
                                    const newMcqData = [...newModule.mcqData];
                                    newMcqData[qIndex].correctIndex = optIndex;
                                    setNewModule({ ...newModule, mcqData: newMcqData });
                                  }}
                                  className="w-4 h-4 text-brand-primary border-slate-300 focus:ring-brand-primary"
                                />
                                <Input 
                                  placeholder={`Option ${optIndex + 1}`}
                                  value={opt}
                                  onChange={(e: any) => {
                                    const newMcqData = [...newModule.mcqData];
                                    newMcqData[qIndex].options[optIndex] = e.target.value;
                                    setNewModule({ ...newModule, mcqData: newMcqData });
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      {(!newModule.mcqData || newModule.mcqData.length === 0) && (
                        <p className="text-sm text-slate-500 text-center py-4">No questions added yet. Click "Add Question" to start building the assessment.</p>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Submission Requirement</label>
                    <RichTextEditor 
                      value={newModule.submissionRequirement || ''}
                      onChange={(val) => setNewModule({ ...newModule, submissionRequirement: val })}
                      placeholder="Describe what the startup needs to submit to complete this module..."
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button variant="secondary" className="rounded-xl px-6" onClick={() => { setIsAddingModule(false); setEditingModule(null); }}>Cancel</Button>
                    <Button type="submit" className="rounded-xl px-8">{editingModule ? 'Update Module' : 'Add Module'}</Button>
                  </div>
                </form>
              </Card>
            )}

            <div className="space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Curriculum</h2>
              <div className="space-y-4">
                {modules.map((mod, idx) => {
                  const locked = isModuleLocked(mod, idx);
                  return (
                    <Card 
                      key={mod.id} 
                      className={cn(
                        "p-0 transition-all border-none shadow-md rounded-3xl overflow-hidden group",
                        locked ? "opacity-50 grayscale cursor-not-allowed" : "hover:shadow-xl hover:-translate-y-1 cursor-pointer bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20"
                      )}
                      onClick={() => !locked && setSelectedModule(mod)}
                    >
                      <div className="flex items-stretch">
                        <div className={cn(
                          "w-20 flex flex-col items-center justify-center font-bold text-2xl shrink-0 transition-colors",
                          mod.status === 'completed' ? "bg-emerald-500 text-white" : 
                          locked ? "bg-slate-100 dark:bg-slate-800 text-slate-400" : "bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white group-hover:bg-brand-primary group-hover:text-slate-900"
                        )}>
                          <span className="text-[10px] uppercase tracking-widest mb-1 opacity-70">Step</span>
                          {mod.status === 'completed' ? <CheckCircle size={28} /> : (idx + 1).toString().padStart(2, '0')}
                        </div>
                        <div className="flex-1 p-6">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white">{mod.title}</h3>
                            {locked && <LockIcon size={16} className="text-slate-400" />}
                          </div>
                          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">{mod.description}</p>
                        </div>
                        <div className="px-8 flex items-center border-l border-slate-50 dark:border-slate-800 gap-2">
                          {mod.grade !== undefined && mod.grade !== null && (
                            <div className="flex items-center gap-2 bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                              Grade: {mod.grade}/100
                            </div>
                          )}
                          {mod.status === 'completed' && (
                            <div className="flex items-center gap-2 bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                              <CheckCircle size={12} />
                              Verified
                            </div>
                          )}
                          {mod.status === 'pending_review' && (
                            <div className="flex items-center gap-2 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                              <Clock size={12} />
                              Pending
                            </div>
                          )}
                          {mod.status === 'rejected' && (
                            <div className="flex items-center gap-2 bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                              <AlertCircle size={12} />
                              Rejected
                            </div>
                          )}
                          {(user.role === 'SOI Staff' || (user.role === 'Mentor' && selectedCourse.mentorId === user.id)) && (
                            <div className="flex gap-2 ml-2">
                              <Button variant="ghost" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800" onClick={(e: any) => {
                                e.stopPropagation();
                                setEditingModule(mod);
                                setNewModule({ 
                                  title: mod.title, 
                                  description: mod.description, 
                                  content: mod.content, 
                                  submissionRequirement: mod.submissionRequirement || '', 
                                  type: mod.type, 
                                  orderIndex: mod.orderIndex,
                                  videoUrl: mod.videoUrl || '',
                                  youtubeUrl: mod.youtubeUrl || '',
                                  mcqData: mod.mcqData || []
                                });
                                setIsAddingModule(true);
                              }}>
                                <Edit2 size={16} />
                              </Button>
                              <Button variant="ghost" className="p-2 rounded-xl hover:bg-rose-50 text-rose-500" onClick={(e: any) => {
                                e.stopPropagation();
                                handleDeleteModule(mod.id);
                              }}>
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          )}
                          {!mod.status && !locked && user.role === 'Startup Founder' && (
                            <div className="text-slate-300 group-hover:text-brand-primary transition-colors">
                              <ChevronRight size={24} />
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
              {modules.length === 0 && (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-700">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BookOpen size={28} className="text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium">No modules added to this course yet.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card className="p-8 border-none shadow-lg rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Course Progress</h3>
              <div className="relative h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                <div 
                  className="absolute top-0 left-0 h-full bg-brand-primary transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(99,102,241,0.5)]" 
                  style={{ width: `${modules.length > 0 ? (modules.filter(m => m.status === 'completed').length / modules.length) * 100 : 0}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                  {modules.filter(m => m.status === 'completed').length} of {modules.length} modules
                </p>
                <p className="text-sm font-extrabold text-brand-primary">
                  {Math.round(modules.length > 0 ? (modules.filter(m => m.status === 'completed').length / modules.length) * 100 : 0)}%
                </p>
              </div>
            </Card>

            <Card className="p-8 border-none shadow-lg rounded-[2rem] bg-slate-900 text-white">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <ShieldCheck size={20} className="text-brand-accent" />
                Certification
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                Complete all modules and verify your deliverables to receive your SOI Incubation Certificate.
              </p>
              <Button className="w-full bg-white/10 hover:bg-white/20 text-white border-none rounded-xl" disabled>
                Claim Certificate
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 bg-gradient-to-br from-brand-primary/5 via-indigo-500/5 to-purple-500/5 p-10 md:p-14 rounded-[3rem] border border-white/40 dark:border-slate-800/40 shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-primary/10 rounded-full blur-[100px] -max-w-40 -mt-40 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px] -ml-40 -mb-40 pointer-events-none"></div>
        
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center text-brand-primary border border-brand-primary/20">
               <GraduationCap size={24} />
            </div>
            <span className="text-[10px] font-black text-brand-primary uppercase tracking-[0.3em]">Olympus Curriculum</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tighter mb-4 leading-[1.1]">
            The <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-indigo-500">Incubation</span> Portal
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl font-medium leading-relaxed">
            Accelerate your startup journey with an expert-led curriculum. Complete modules, verify your deliverables, and earn your Bronze Badge.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 relative z-10 w-full md:w-auto mt-6 md:mt-0">
          {user.role === 'Startup Founder' && (
            <Button onClick={() => setShowTeamModal(true)} variant="secondary" className="flex items-center justify-center gap-2 rounded-2xl px-8 py-4 w-full sm:w-auto shadow-sm hover:shadow-md transition-all font-bold text-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
              <Users size={18} className="text-brand-primary" />
              {team ? 'Manage Team' : 'Create Team'}
            </Button>
          )}
          {(user.role === 'Mentor' || user.role === 'SOI Staff') && (
            <Button onClick={() => setIsAddingCourse(true)} className="flex items-center justify-center gap-2 rounded-2xl px-10 py-4 w-full sm:w-auto shadow-xl shadow-brand-primary/20 font-bold text-sm">
              <Plus size={20} />
              Create New Course
            </Button>
          )}
        </div>
      </div>

      {user.role === 'Startup Founder' ? (
        <div className="space-y-12">
          {/* Top-Level Dashboard (Bento Box) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Resume Learning */}
            <Card 
              className="lg:col-span-5 bg-gradient-to-br from-brand-primary/10 to-brand-primary/5 border border-brand-primary/20 rounded-[2.5rem] p-8 flex flex-col justify-between group overflow-hidden relative cursor-pointer shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300" 
              onClick={() => {
                const inProgressCourse = courses.find(c => c.isEnrolled && Number(c.completedModuleCount || 0) < Number(c.moduleCount || 0));
                if (inProgressCourse) {
                  handleEnterCourse(inProgressCourse);
                } else if (courses.length > 0) {
                  handleEnterCourse(courses[0]); 
                }
              }}
            >
               <div className="absolute top-0 right-0 w-40 h-40 bg-brand-primary/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
               <div className="relative z-10">
                 <div className="flex justify-between items-start mb-6">
                   <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-500">
                     <PlayCircle size={28} className="text-brand-primary" />
                   </div>
                   <span className="px-4 py-1.5 bg-brand-primary text-slate-900 text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-sm">Resume</span>
                 </div>
                 <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Jump Back In</h2>
                 <p className="text-slate-600 dark:text-slate-400 font-medium mb-6 leading-relaxed max-w-sm">
                   Pick up right where you left off. The next milestone in your startup's journey awaits.
                 </p>
               </div>
               <div className="relative z-10 flex items-center gap-4 text-brand-primary font-bold group-hover:gap-6 transition-all">
                  Resume Learning <ArrowRight size={20} />
               </div>
            </Card>

            {/* Bronze Badge & Progress */}
            <Card className="lg:col-span-4 bg-slate-900 rounded-[2.5rem] p-8 text-white flex flex-col justify-between border border-slate-800 shadow-xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700 pointer-events-none"></div>
               <div className="relative z-10">
                 <div className="flex justify-between items-start mb-6">
                   <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-inner overflow-hidden relative">
                     <div className="absolute inset-0 bg-brand-accent/20 animate-pulse"></div>
                     <Award size={24} className="text-brand-accent relative z-10" />
                   </div>
                   <div className="text-right">
                     <span className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-500 block mb-1">Overall</span>
                     <span className="text-xl font-black text-brand-primary">
                       {courses.length > 0 ? Math.round((courses.reduce((acc, c) => acc + Number(c.completedModuleCount || 0), 0) / Math.max(courses.reduce((acc, c) => acc + Number(c.moduleCount || 0), 0), 1)) * 100) : 0}%
                     </span>
                   </div>
                 </div>
                 <h3 className="text-2xl font-black mb-2 tracking-tight">Bronze Badge</h3>
                 <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[200px]">
                   Unlock premium access to investors and advanced resources.
                 </p>
               </div>
               <div className="relative z-10 mt-6 flex flex-col gap-3">
                 <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-brand-accent rounded-full transition-all duration-1000 ease-out" 
                     style={{ width: `${courses.length > 0 ? (courses.reduce((acc, c) => acc + Number(c.completedModuleCount || 0), 0) / Math.max(courses.reduce((acc, c) => acc + Number(c.moduleCount || 0), 0), 1)) * 100 : 0}%` }}
                   ></div>
                 </div>
                 <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                   <LockIcon size={14} /> Not Yet Unlocked
                 </div>
               </div>
            </Card>

            {/* Recent Feedback & Team Progress */}
            <Card className="lg:col-span-3 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-6 flex flex-col">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                 <MessageSquare size={14} /> Recent Feedback
               </h3>
               <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                 <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700/50 group hover:border-brand-primary/30 transition-colors">
                   <div className="flex items-center gap-2 mb-2">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Team Insight</span>
                   </div>
                   <p className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                      <Zap size={14} className="text-amber-500" />
                      Collaborator signed in today
                   </p>
                 </div>
                 {/* Only showing mock feedback since real comments aren't fetched globally yet */}
                 <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/50 group">
                   <div className="flex items-center gap-2 mb-2">
                     <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Milestone</span>
                   </div>
                   <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                     A module evaluation was recently verified! Keep up the momentum!
                   </p>
                 </div>
               </div>
            </Card>
          </div>

          {/* Nested Modules List UI */}
          <div className="mt-16 mb-16 max-w-5xl mx-auto space-y-6">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Incubation Modules</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-10 font-medium">Follow the guided trail to refine your idea into a venture-backable startup. Expand each module to view and complete its sub-modules.</p>
            
            <div className="space-y-4">
              {courses.map((course, index) => {
                const isLocked = !isPremium && user.role === 'Startup Founder' && index > 0 && courses.slice(0, index).some(c => {
                  const mCount = Number(c.moduleCount || 0);
                  const cCount = Number(c.completedModuleCount || 0);
                  return c.isEnrolled && mCount > 0 && cCount < mCount;
                });
                const phaseNumber = index + 1;
                const isExpanded = expandedCourseIds.includes(course.id);
                const subModules = courseModules[course.id] || [];

                return (
                  <Card 
                    key={course.id} 
                    className={cn(
                      "p-0 transition-all border-none shadow-sm rounded-3xl overflow-hidden",
                      isLocked ? "bg-slate-50 dark:bg-slate-800/50 opacity-75 grayscale-[0.5]" : "bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800"
                    )}
                  >
                    <div 
                      className={cn("p-6 md:p-8 flex items-center justify-between cursor-pointer transition-colors", !isLocked ? "hover:bg-slate-50 dark:hover:bg-slate-800/50" : "")}
                      onClick={() => {
                        if (!isLocked) {
                          if (!course.isEnrolled) {
                            handleEnroll(course);
                          } else {
                            toggleCourseExpand(course.id);
                          }
                        }
                      }}
                    >
                      <div className="flex items-center gap-6 flex-1">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black text-lg transition-all duration-500 shadow-sm shrink-0",
                          isLocked 
                            ? "bg-slate-100 dark:bg-slate-800 text-slate-400" 
                            : course.completedModuleCount === course.moduleCount && (course.moduleCount || 0) > 0
                              ? "bg-emerald-500 text-white"
                              : "bg-brand-primary/10 text-brand-primary"
                        )}>
                          {isLocked ? <LockIcon size={20} /> : (course.completedModuleCount === course.moduleCount && (course.moduleCount || 0) > 0 ? <CheckCircle size={24} /> : phaseNumber)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-primary">Module {phaseNumber}</h4>
                            {!course.isEnrolled && !isLocked && (
                               <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[9px] font-bold uppercase rounded-md shadow-sm">Not Enrolled</span>
                            )}
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 group-hover:text-brand-primary transition-colors">{course.title}</h3>
                          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 line-clamp-1">{course.description}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 pl-4 border-l border-slate-100 dark:border-slate-800 ml-4 hidden sm:flex">
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Progress</p>
                          <div className="flex items-center gap-3">
                            <div className="w-24 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-brand-primary rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${Math.min(100, Math.max(0, ((Number(course.completedModuleCount) || 0) / (Number(course.moduleCount) || 1)) * 100))}%` }}
                              />
                            </div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{course.completedModuleCount || 0} / {course.moduleCount || 0}</p>
                          </div>
                        </div>
                        {!isLocked && course.isEnrolled && (
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center transition-transform duration-300", isExpanded ? "bg-slate-100 dark:bg-slate-800 rotate-180" : "bg-slate-50 dark:bg-slate-800/50")}>
                            <ChevronDown size={16} className="text-slate-500" />
                          </div>
                        )}
                      </div>
                    </div>

                    {isExpanded && course.isEnrolled && (
                      <div className="bg-slate-50/50 dark:bg-slate-800/30 p-6 md:p-8 border-t border-slate-100 dark:border-slate-800">
                        {subModules.length === 0 ? (
                          <p className="text-sm text-slate-500 text-center py-8">No sub-modules available yet.</p>
                        ) : (
                          <div className="space-y-3">
                            {subModules.map((mod, idx) => {
                              const modLocked = isModuleLocked(mod, idx);
                              return (
                                <div 
                                  key={mod.id} 
                                  className={cn(
                                    "flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 transition-all shadow-sm",
                                    modLocked ? "opacity-50 grayscale cursor-not-allowed" : "cursor-pointer hover:shadow-md hover:border-brand-primary/30"
                                  )}
                                  onClick={() => {
                                    if (!modLocked) {
                                      handleEnterCourse(course);
                                      setSelectedModule(mod);
                                    }
                                  }}
                                >
                                  <div className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0",
                                    mod.status === 'completed' ? "bg-emerald-100 text-emerald-600" : 
                                    modLocked ? "bg-slate-100 dark:bg-slate-800 text-slate-400" : "bg-brand-primary/10 text-brand-primary"
                                  )}>
                                    {mod.status === 'completed' ? <CheckCircle size={18} /> : (idx + 1)}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">{mod.title}</h4>
                                      {modLocked && <LockIcon size={12} className="text-slate-400" />}
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 truncate">{mod.description}</p>
                                  </div>
                                  
                                  <div className="flex items-center gap-2">
                                    {mod.grade !== undefined && mod.grade !== null && (
                                      <span className="px-2 py-1 bg-brand-primary/10 text-brand-primary rounded-md text-[9px] font-bold uppercase tracking-wider hidden md:block">
                                        Grade: {mod.grade}/100
                                      </span>
                                    )}
                                    {mod.status === 'completed' && <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-md text-[9px] font-bold uppercase tracking-wider">Verified</span>}
                                    {mod.status === 'pending_review' && <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-md text-[9px] font-bold uppercase tracking-wider">Pending</span>}
                                    {mod.status === 'rejected' && <span className="px-2 py-1 bg-rose-100 text-rose-700 rounded-md text-[9px] font-bold uppercase tracking-wider">Rejected</span>}
                                    <ArrowRight size={16} className="text-slate-300 group-hover:text-brand-primary" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        <div className="mt-6 flex justify-end">
                           <Button onClick={() => handleEnterCourse(course)} variant="secondary" className="rounded-xl px-6 py-2 shadow-sm font-bold text-xs bg-white dark:bg-slate-900">
                             Open Full Module View
                           </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 dark:bg-slate-800/50 border-l-4 border-brand-primary rounded-r-2xl p-6 text-slate-700 dark:text-slate-300 shadow-sm">
          <p className="font-medium leading-relaxed mb-4">
            Completing the incubation program does more than just refine a concept; it empowers founders to build products that actually sell while establishing a robust business model backed by clear branding and strategic positioning.
          </p>
          <p className="font-medium leading-relaxed">
            Beyond the foundational growth, graduates earn the Bronze Badge, a credible mark of excellence. This credential signals to mentors, investors, and stakeholders that your startup has moved past simple ideation and has been vetted through rigorous, high-quality training.
          </p>
        </div>
      )}

      {isAddingCourse && (
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <form onSubmit={handleAddCourse} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Course Title" placeholder="e.g. Zero to One: Startup Fundamentals" value={newCourse.title} onChange={(e: any) => setNewCourse({ ...newCourse, title: e.target.value })} required />
              <Input label="Description" placeholder="A brief overview of the course goals" value={newCourse.description} onChange={(e: any) => setNewCourse({ ...newCourse, description: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Course Content</label>
              <RichTextEditor 
                value={newCourse.content}
                onChange={(val) => setNewCourse({ ...newCourse, content: val })}
                placeholder="Detailed course syllabus and objectives..."
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" className="rounded-xl px-6" onClick={() => { setIsAddingCourse(false); setEditingCourse(null); setNewCourse({ title: '', description: '', content: '' }); }}>Cancel</Button>
              <Button type="submit" className="rounded-xl px-8">{editingCourse ? 'Update Course' : 'Create Course'}</Button>
            </div>
          </form>
        </Card>
      )}

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] bg-slate-50/50 dark:bg-slate-900/50 transition-colors">
          <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <BookOpen size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">No Courses Available</h3>
          <p className="text-slate-500 font-medium max-w-md mx-auto">
            {user.role === 'Mentor' || user.role === 'SOI Staff' 
              ? "Get started by creating a new incubation course for the founders."
              : "There are currently no courses available in the incubation portal. Check back later!"}
          </p>
          {(user.role === 'Mentor' || user.role === 'SOI Staff') && (
            <Button onClick={() => setIsAddingCourse(true)} className="mt-8 rounded-xl px-8 py-3 shadow-lg shadow-brand-primary/20">
              <Plus size={20} className="mr-2" />
              Create First Course
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course, index) => {
            const isLocked = !isPremium && user.role === 'Startup Founder' && index > 0 && courses.slice(0, index).some(c => {
              const mCount = Number(c.moduleCount || 0);
              const cCount = Number(c.completedModuleCount || 0);
              return c.isEnrolled && mCount > 0 && cCount < mCount;
            });
            return (
            <Card key={course.id} className={cn("flex flex-col border border-white/10 shadow-xl rounded-[2.5rem] bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden transition-all duration-500 group relative", isLocked ? "opacity-75 grayscale-[0.5]" : "hover:shadow-2xl hover:-translate-y-2 hover:border-brand-primary/30")}>

            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -mr-20 -mt-20 transition-transform group-hover:scale-150 duration-700 pointer-events-none"></div>
            <div className="p-10 flex-1 relative z-10 flex flex-col">
              {isLocked && (
                <div className="absolute top-6 right-6 w-10 h-10 bg-slate-800/80 rounded-full flex items-center justify-center text-slate-400 border border-white/10 shadow-sm backdrop-blur-sm">
                  <LockIcon size={16} />
                </div>
              )}
              <div className="w-16 h-16 bg-gradient-to-br from-brand-primary/20 to-brand-primary/5 rounded-2xl flex items-center justify-center text-brand-primary mb-8 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-inner border border-brand-primary/10 shrink-0">
                <BookOpen size={28} strokeWidth={2.5} />
              </div>
              <h3 className="text-2xl font-extrabold text-white mb-3 tracking-tight group-hover:text-brand-primary transition-colors">{course.title}</h3>
              <p className="text-slate-300 mb-8 line-clamp-3 leading-relaxed font-medium flex-1">{course.description}</p>
              
              <div className="mt-auto flex flex-col gap-6">
                {(user.role === 'Startup Founder' || isPremium) && course.isEnrolled && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-slate-300">Progress</span>
                      <span className="font-bold text-white">{course.completedModuleCount || 0} / {course.moduleCount || 0}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-brand-primary rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${Math.min(100, Math.max(0, ((Number(course.completedModuleCount) || 0) / (Number(course.moduleCount) || 1)) * 100))}%` }}
                      />
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-4 pt-6 border-t border-white/10">
                  <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-white/10 flex items-center justify-center text-slate-300 shadow-sm shrink-0">
                    <UserIcon size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Course Mentor</span>
                    <span className="text-sm font-bold text-white leading-tight">{course.mentorName}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-800/50 border-t border-white/10 flex flex-col gap-3 relative z-10">
              <div className="flex gap-3">
                {/* Enrollment/Learning Button for Founders and Premium Users */}
                {(user.role === 'Startup Founder' || isPremium) && (
                  !course.isEnrolled ? (
                    <Button 
                      className="flex-1 rounded-2xl py-4 font-bold shadow-md bg-slate-900 text-brand-primary hover:bg-slate-800" 
                      onClick={() => handleEnroll(course)}
                      disabled={isLocked}
                    >
                      {isLocked ? (
                        <span className="flex items-center justify-center gap-2"><LockIcon size={18} /> Locked</span>
                      ) : (
                        'Enroll in Course'
                      )}
                    </Button>
                  ) : (
                    <Button 
                      className="flex-1 rounded-2xl py-4 font-bold shadow-md bg-brand-primary text-slate-900 hover:bg-brand-primary/90" 
                      onClick={() => handleEnterCourse(course)}
                      disabled={isLocked}
                    >
                      {isLocked ? (
                        <span className="flex items-center justify-center gap-2"><LockIcon size={18} /> Locked</span>
                      ) : (
                        'Start Learning'
                      )}
                    </Button>
                  )
                )}

                {/* Management Button for Staff and Mentors */}
                {(user.role === 'SOI Staff' || user.role === 'Mentor') && (
                  <Button className="flex-1 rounded-2xl py-4 font-bold bg-slate-800 text-white border border-white/10 hover:bg-slate-700 shadow-sm" onClick={() => handleEnterCourse(course)}>
                    Manage Modules
                  </Button>
                )}
              </div>

              {/* Edit/Delete icons for Staff and Mentors */}
              {(user.role === 'SOI Staff' || (user.role === 'Mentor' && course.mentorId === user.id)) && (
                <div className="flex gap-2">
                  <Button variant="ghost" className="flex-1 rounded-2xl px-4 text-slate-300 hover:text-white hover:bg-slate-700/50 flex items-center justify-center gap-2" onClick={() => {
                    setEditingCourse(course);
                    setNewCourse({ title: course.title, description: course.description, content: course.content });
                    setIsAddingCourse(true);
                  }}>
                    <Edit2 size={18} />
                    <span className="text-sm font-bold">Edit Course</span>
                  </Button>
                  {user.role === 'SOI Staff' && (
                    <Button variant="ghost" className="flex-1 rounded-2xl px-4 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 flex items-center justify-center gap-2" onClick={() => handleDeleteCourse(course.id)}>
                      <Trash2 size={18} />
                      <span className="text-sm font-bold">Delete</span>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </Card>
        )})}
      </div>
      )}

      {(user.role === 'Mentor' || user.role === 'SOI Staff') && submissions.length > 0 && (
        <div className="space-y-6 pt-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                <FileText size={22} />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Submissions</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <select
                value={submissionStatusFilter}
                onChange={(e) => setSubmissionStatusFilter(e.target.value)}
                className="px-4 py-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none text-sm dark:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="validated">Validated</option>
                <option value="rejected">Rejected</option>
              </select>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Filter by founder name..."
                  value={submissionFilter}
                  onChange={(e) => setSubmissionFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none text-sm dark:text-white"
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {submissions
              .filter(sub => submissionStatusFilter === 'all' || sub.status === submissionStatusFilter)
              .filter(sub => sub.founderName?.toLowerCase().includes(submissionFilter.toLowerCase()))
              .map(sub => (
              <Card key={sub.id} className="p-8 border-none shadow-xl rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                      <FileText size={32} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-900 dark:text-white">{sub.courseTitle}</h4>
                      <p className="text-sm text-slate-500 font-medium">Module: <span className="text-slate-900 dark:text-white">{sub.moduleTitle || 'Final Submission'}</span></p>
                      <p className="text-xs text-brand-primary font-bold uppercase tracking-widest mt-1">From: {sub.founderName}</p>
                      {sub.groupMembers && sub.groupMembers.length > 0 && (
                        <p className="text-xs text-slate-500 font-bold tracking-widest mt-1">Group: {sub.groupMembers.join(', ')}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm",
                      sub.status === 'pending' ? "bg-amber-100 text-amber-700" : 
                      sub.status === 'validated' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    )}>
                      {sub.status}
                    </span>
                    {sub.grade !== undefined && sub.grade !== null && (
                      <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm bg-brand-primary/10 text-brand-primary">
                        Grade: {sub.grade}/100
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl mb-8 border border-slate-100 dark:border-slate-800">
                  {sub.content && (
                    <div className="mb-4">
                      <AnnotatableSubmission submission={sub} user={user} onUpdate={fetchData} />
                    </div>
                  )}
                  {sub.submissionFile && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">File Attachment</p>
                      <a 
                        href={sub.submissionFile} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-brand-primary hover:text-brand-primary/80 font-bold text-sm transition-colors"
                      >
                        <Download size={16} />
                        Download Deliverable
                      </a>
                    </div>
                  )}
                </div>

                {sub.status === 'pending' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Grade (Optional)</label>
                        <input 
                          type="number"
                          min="0"
                          max="100"
                          className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                          placeholder="e.g., 85"
                          id={`grade-${sub.id}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Review Feedback</label>
                        <textarea 
                          className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl h-24 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                          placeholder="Add constructive feedback for the founder to help them improve..."
                          id={`feedback-${sub.id}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Attach Feedback File (Optional)</label>
                        <div className="flex items-center gap-4">
                          <input type="file" className="hidden" id={`feedback-file-input-${sub.id}`} onChange={(e) => handleFeedbackFileUpload(e, sub.id)} />
                          <Button 
                            type="button" 
                            variant="secondary" 
                            onClick={() => document.getElementById(`feedback-file-input-${sub.id}`)?.click()}
                            disabled={isUploadingFeedback === sub.id}
                          >
                            {isUploadingFeedback === sub.id ? 'Uploading...' : 'Upload File'}
                          </Button>
                          <input type="hidden" id={`feedback-file-${sub.id}`} />
                          <span className="text-xs text-slate-500" id={`feedback-file-name-${sub.id}`}></span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <Button 
                        className="flex-1 py-4 rounded-2xl font-bold bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20" 
                        onClick={() => {
                          const feedback = (document.getElementById(`feedback-${sub.id}`) as HTMLTextAreaElement).value;
                          const feedbackFile = (document.getElementById(`feedback-file-${sub.id}`) as HTMLInputElement).value;
                          const gradeVal = (document.getElementById(`grade-${sub.id}`) as HTMLInputElement).value;
                          const grade = gradeVal ? parseInt(gradeVal) : undefined;
                          handleReview(sub.id, 'validated', feedback || 'Excellent work!', feedbackFile, grade);
                        }}
                      >
                        Approve & Validate
                      </Button>
                      <Button 
                        variant="secondary" 
                        className="flex-1 py-4 rounded-2xl font-bold border-rose-200 text-rose-600 hover:bg-rose-50" 
                        onClick={() => {
                          const feedback = (document.getElementById(`feedback-${sub.id}`) as HTMLTextAreaElement).value;
                          const feedbackFile = (document.getElementById(`feedback-file-${sub.id}`) as HTMLInputElement).value;
                          const gradeVal = (document.getElementById(`grade-${sub.id}`) as HTMLInputElement).value;
                          const grade = gradeVal ? parseInt(gradeVal) : undefined;
                          handleReview(sub.id, 'rejected', feedback || 'Needs more detail.', feedbackFile, grade);
                        }}
                      >
                        Request Revision
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {showTeamModal && (
        <Modal title={team ? "Manage Team" : "Create Team"} onClose={() => setShowTeamModal(false)}>
          {!team ? (
            <div className="space-y-6">
              <p className="text-sm text-slate-500 dark:text-slate-400">Collaborate with your cofounders. In an Incubation Team, you will all share the same module progress and can submit deliverables on behalf of the startup.</p>
              <Input 
                label="Startup Name" 
                placeholder="Enter your startup name" 
                value={teamName} 
                onChange={(e: any) => setTeamName(e.target.value)} 
              />
              <Button 
                onClick={async () => {
                  try {
                    await api.post('/api/incubation/team', { name: teamName });
                    toast.success('Team created!');
                    fetchTeam();
                  } catch (e: any) {
                    toast.error(e.response?.data?.error || 'Failed to create team');
                  }
                }}
                className="w-full text-sm font-bold"
              >
                Assemble Team
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="font-bold text-slate-900 dark:text-white mb-2">{team.name}</h4>
                <div className="space-y-2 mt-4">
                  {team.members?.map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">{m.name} {m.id === team.creatorId ? '(Creator)' : ''}</p>
                        <p className="text-xs text-slate-500">{m.email}</p>
                      </div>
                      {team.creatorId === user.id && m.id !== user.id && (
                        <button 
                          onClick={async () => {
                            try {
                              await api.delete(`/api/incubation/team/member/${m.id}`);
                              toast.success('Member removed');
                              fetchTeam();
                            } catch (e) {
                              toast.error('Failed to remove member');
                            }
                          }}
                          className="text-xs text-rose-500 hover:text-rose-600 font-bold"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-700 relative overflow-visible">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Invite a Cofounder</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input 
                      type="text" 
                      placeholder="Search for a cofounder by name..." 
                      value={teamSearchQuery} 
                      onChange={(e: any) => setTeamSearchQuery(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary text-sm dark:bg-slate-900 dark:text-white"
                    />
                    {teamSearchQuery && (
                      <div className="absolute top-full left-0 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
                        {allUsers.filter(u => u.name.toLowerCase().includes(teamSearchQuery.toLowerCase()) || u.email?.toLowerCase().includes(teamSearchQuery.toLowerCase())).slice(0, 5).map(u => (
                          <button
                            key={u.id}
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex flex-col items-start focus:outline-none focus:bg-slate-50 dark:focus:bg-slate-700/50"
                            onClick={() => {
                              setInviteEmail(u.email || '');
                              setTeamSearchQuery(u.name);
                            }}
                          >
                            <span className="text-sm font-bold text-slate-900 dark:text-white">{u.name}</span>
                            <span className="text-xs text-slate-500">{u.email}</span>
                          </button>
                        ))}
                        {allUsers.filter(u => u.name.toLowerCase().includes(teamSearchQuery.toLowerCase()) || u.email?.toLowerCase().includes(teamSearchQuery.toLowerCase())).length === 0 && (
                          <div className="px-4 py-3 text-sm text-slate-500">No users found</div>
                        )}
                      </div>
                    )}
                  </div>
                  <Button 
                    onClick={async () => {
                      if (!inviteEmail) return toast.error('Please select a user from the dropdown');
                      try {
                        await api.post('/api/incubation/team/invite', { email: inviteEmail });
                        toast.success('Team member added!');
                        setInviteEmail('');
                        setTeamSearchQuery('');
                        fetchTeam();
                      } catch (e: any) {
                        toast.error(e.response?.data?.error || 'Failed to add member');
                      }
                    }}
                    className="text-sm px-4"
                  >
                    Add
                  </Button>
                </div>
              </div>
              {team.creatorId === user.id && (
                <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700 text-right">
                  <button 
                    onClick={async () => {
                      try {
                        await api.delete('/api/incubation/team');
                        toast.success('Team disbanded');
                        fetchTeam();
                        setShowTeamModal(false);
                      } catch (e) {
                        toast.error('Failed to disband');
                      }
                    }}
                    className="text-xs text-rose-500 font-bold hover:underline"
                  >
                    Disband Team
                  </button>
                </div>
              )}
            </div>
          )}
        </Modal>
      )}

    </div>
  );
}

function OpportunitiesView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [countryFilter, setCountryFilter] = useState('All');
  const [newOpp, setNewOpp] = useState({ 
    title: '', 
    description: '', 
    content: '', 
    deadline: '', 
    thumbnail: '', 
    formUrl: '', 
    websiteUrl: '',
    country: ''
  });

  const fetchOpps = async () => {
    const data = await api.get('/api/opportunities');
    setOpps(data);
  };

  useEffect(() => { fetchOpps(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOpp) {
      await api.put(`/api/opportunities/${editingOpp.id}`, newOpp);
    } else {
      await api.post('/api/opportunities', newOpp);
    }
    setIsAdding(false);
    setEditingOpp(null);
    setNewOpp({ 
      title: '', 
      description: '', 
      content: '', 
      deadline: '', 
      thumbnail: '', 
      formUrl: '', 
      websiteUrl: '',
      country: ''
    });
    fetchOpps();
  };

  const startEdit = (opp: Opportunity) => {
    setEditingOpp(opp);
    setNewOpp({
      title: opp.title,
      description: opp.description,
      content: opp.content || '',
      deadline: opp.deadline,
      thumbnail: opp.thumbnail || '',
      formUrl: opp.formUrl || '',
      websiteUrl: opp.websiteUrl || '',
      country: opp.country || ''
    });
    setIsAdding(true);
  };

  const filteredOpps = opps.filter(o => countryFilter === 'All' || o.country === countryFilter);
  const countries = ['All', ...Array.from(new Set(opps.map(o => o.country).filter(Boolean)))];

  const handleDelete = (id: number) => {
    toast('Delete this opportunity?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/opportunities/${id}`);
          fetchOpps();
        }
      }
    });
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Opportunities</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Grants, competitions, and programs for your startup.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 px-4 py-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
            <Filter size={16} className="text-slate-400" />
            <select 
              className="bg-transparent border-none outline-none text-sm font-bold text-slate-700 dark:text-slate-300 pr-8"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
            >
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {user.role === 'SOI Staff' && (
            <Button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-xl px-8 py-6 text-base">
              <Plus size={24} />
              Add Opportunity
            </Button>
          )}
        </div>
      </div>

      {isAdding && (
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input label="Title" placeholder="e.g. Global Tech Challenge 2024" value={newOpp.title} onChange={(e: any) => setNewOpp({ ...newOpp, title: e.target.value })} required />
              <Input label="Country" placeholder="e.g. Nigeria, Global" value={newOpp.country} onChange={(e: any) => setNewOpp({ ...newOpp, country: e.target.value })} required />
              <Input label="Deadline" type="date" value={newOpp.deadline} onChange={(e: any) => setNewOpp({ ...newOpp, deadline: e.target.value })} required />
            </div>
            <Input label="Short Description" placeholder="Brief summary for the card view" value={newOpp.description} onChange={(e: any) => setNewOpp({ ...newOpp, description: e.target.value })} required />
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Full Details</label>
              <RichTextEditor 
                value={newOpp.content}
                onChange={(val) => setNewOpp({ ...newOpp, content: val })}
                placeholder="Detailed information about the opportunity..."
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input label="Thumbnail URL" value={newOpp.thumbnail} onChange={(e: any) => setNewOpp({ ...newOpp, thumbnail: e.target.value })} placeholder="https://..." />
              <Input label="Special Form URL" value={newOpp.formUrl} onChange={(e: any) => setNewOpp({ ...newOpp, formUrl: e.target.value })} placeholder="https://..." />
              <Input label="Website URL" value={newOpp.websiteUrl} onChange={(e: any) => setNewOpp({ ...newOpp, websiteUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" className="rounded-xl px-6" onClick={() => {
                setIsAdding(false);
                setEditingOpp(null);
                setNewOpp({ title: '', description: '', content: '', deadline: '', thumbnail: '', formUrl: '', websiteUrl: '', country: '' });
              }}>Cancel</Button>
              <Button type="submit" className="rounded-xl px-8">{editingOpp ? 'Update Opportunity' : 'Add Opportunity'}</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredOpps.map(opp => (
          <Card key={opp.id} className="overflow-hidden flex flex-col border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group cursor-pointer" onClick={() => setSelectedOpp(opp)}>
            {opp.thumbnail ? (
              <div className="h-56 w-full overflow-hidden relative">
                <img 
                  src={opp.thumbnail} 
                  alt={opp.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <span className="text-white font-bold flex items-center gap-2">
                    View Details <ArrowRight size={18} />
                  </span>
                </div>
              </div>
            ) : (
              <div className="h-56 w-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-300">
                <Briefcase size={64} />
              </div>
            )}
            <div className="p-10 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors leading-tight">{opp.title}</h3>
                {user.role === 'SOI Staff' && (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); startEdit(opp); }} 
                      className="text-slate-400 hover:text-brand-primary hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-xl transition-colors"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(opp.id); }} 
                      className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 p-2 rounded-xl transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-slate-500 dark:text-slate-400 mb-8 line-clamp-3 leading-relaxed">{opp.description}</p>
              <div className="mt-auto flex items-center justify-between pt-6 border-t border-slate-50 dark:border-slate-800">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-rose-500 font-bold text-xs uppercase tracking-widest">
                    <Calendar size={16} />
                    Deadline: {opp.deadline}
                  </div>
                  {opp.country && (
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                      <Globe size={14} />
                      {opp.country}
                    </div>
                  )}
                </div>
                <div className="text-brand-primary font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                  Details <ChevronRight size={16} />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {selectedOpp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-white/10"
            >
              <div className="relative h-80 shrink-0 group">
                {selectedOpp.thumbnail ? (
                  <img src={selectedOpp.thumbnail} alt={selectedOpp.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full bg-brand-primary flex items-center justify-center text-slate-900">
                    <Briefcase size={80} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
                <button 
                  onClick={() => setSelectedOpp(null)}
                  className="absolute top-6 right-6 bg-white/10 hover:bg-white/20 text-white p-3 rounded-2xl backdrop-blur-xl border border-white/20 transition-all z-10"
                >
                  <X size={24} />
                </button>
                <div className="absolute bottom-10 left-10 right-10">
                  <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-[0.2em] mb-3">
                    <Calendar size={16} />
                    Deadline: {selectedOpp.deadline}
                  </div>
                  <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">{selectedOpp.title}</h2>
                </div>
              </div>
              
              <div className="p-10 md:p-14 overflow-y-auto custom-scrollbar">
                <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed font-medium">{selectedOpp.description}</p>
                
                {selectedOpp.content && (
                  <div className="prose prose-slate dark:prose-invert max-w-none mb-12">
                    <div className="markdown-body" dangerouslySetInnerHTML={{ __html: selectedOpp.content }} />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-6 pt-10 border-t border-slate-100 dark:border-slate-800">
                  {selectedOpp.formUrl && (
                    <Button 
                      className="flex-1 py-5 rounded-2xl flex items-center justify-center gap-3 text-lg font-bold shadow-xl shadow-brand-primary/20"
                      onClick={() => window.open(selectedOpp.formUrl, '_blank')}
                    >
                      <ExternalLink size={22} />
                      Apply Now
                    </Button>
                  )}
                  {selectedOpp.websiteUrl && (
                    <Button 
                      variant="secondary"
                      className="flex-1 py-5 rounded-2xl flex items-center justify-center gap-3 text-lg font-bold border-slate-200 dark:border-slate-700"
                      onClick={() => window.open(selectedOpp.websiteUrl, '_blank')}
                    >
                      <Globe size={22} />
                      Visit Website
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EventModal({ isOpen, onClose, onSave, event }: { isOpen: boolean, onClose: () => void, onSave: () => void, event?: Event }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'event' as 'event' | 'workshop',
    date: '',
    startTime: '',
    endTime: '',
    location: '',
    maxParticipants: 0,
    country: ''
  });

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description,
        type: event.type,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        location: event.location,
        maxParticipants: event.maxParticipants || 0,
        country: event.country || ''
      });
    } else {
      setFormData({
        title: '',
        description: '',
        type: 'event',
        date: '',
        startTime: '',
        endTime: '',
        location: '',
        maxParticipants: 0,
        country: ''
      });
    }
  }, [event, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (event) {
      await api.patch(`/api/events/${event.id}`, formData);
    } else {
      await api.post('/api/events', formData);
    }
    onSave();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {event ? 'Edit' : 'Create'} {formData.type === 'event' ? 'Event' : 'Workshop'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Title</label>
              <input 
                required
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Description</label>
              <textarea 
                required
                rows={4}
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all resize-none"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Type</label>
              <select 
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as any })}
              >
                <option value="event">Event</option>
                <option value="workshop">Workshop</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Date</label>
              <input 
                type="date"
                required
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Start Time</label>
              <input 
                type="time"
                required
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.startTime}
                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">End Time</label>
              <input 
                type="time"
                required
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.endTime}
                onChange={e => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Location</label>
              <input 
                required
                placeholder="Online or Physical Address"
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Country</label>
              <input 
                required
                placeholder="e.g. Nigeria, Global"
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.country}
                onChange={e => setFormData({ ...formData, country: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Max Participants (0 for unlimited)</label>
              <input 
                type="number"
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={formData.maxParticipants}
                onChange={e => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <div className="pt-4">
            <Button type="submit" className="w-full py-4 rounded-2xl font-bold shadow-xl shadow-brand-primary/20">
              {event ? 'Update' : 'Create'} {formData.type === 'event' ? 'Event' : 'Workshop'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function RegistrationManager({ isOpen, onClose, event }: { isOpen: boolean, onClose: () => void, event: Event }) {
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);

  const fetchRegistrations = async () => {
    const data = await api.get(`/api/events/${event.id}/registrations`);
    setRegistrations(data);
  };

  useEffect(() => {
    if (isOpen) fetchRegistrations();
  }, [isOpen, event.id]);

  const handleStatus = async (regId: number, status: string) => {
    await api.patch(`/api/events/registrations/${regId}`, { status });
    fetchRegistrations();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[2.5rem] w-full max-w-3xl overflow-hidden shadow-2xl"
      >
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Manage Registrations</h2>
            <p className="text-slate-500 text-sm font-medium mt-1">{event.title}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {registrations.length === 0 ? (
            <div className="text-center py-12">
              <Users size={48} className="mx-auto mb-4 text-slate-200" />
              <p className="text-slate-500 font-bold">No registrations yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {registrations.map(reg => (
                <div key={reg.id} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold text-xl">
                      {reg.userName ? reg.userName[0] : '?'}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{reg.userName}</p>
                      <p className="text-xs text-slate-500 font-medium">{reg.userEmail} • {reg.userRole}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {reg.status === 'pending' ? (
                      <>
                        <button 
                          onClick={() => handleStatus(reg.id, 'accepted')}
                          className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
                        >
                          <Check size={20} />
                        </button>
                        <button 
                          onClick={() => handleStatus(reg.id, 'rejected')}
                          className="p-3 bg-rose-500 text-white rounded-2xl shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-all"
                        >
                          <X size={20} />
                        </button>
                      </>
                    ) : (
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                        reg.status === 'accepted' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                      )}>
                        {reg.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function AgendaView({ events, user }: { events: Event[], user: User }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <Card className="p-8 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all border border-slate-100 dark:border-slate-800">
            <ChevronLeft size={20} />
          </button>
          <button onClick={nextMonth} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all border border-slate-100 dark:border-slate-800">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-slate-100 dark:bg-slate-800 rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="bg-slate-50 dark:bg-slate-800/50 p-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {day}
          </div>
        ))}
        {calendarDays.map(day => {
          const dayEvents = events.filter(e => isSameDay(parseDate(e.date), day));
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isToday = isSameDay(day, new Date());

          return (
            <div 
              key={day.toString()} 
              className={cn(
                "min-h-[140px] p-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 transition-all",
                !isCurrentMonth && "opacity-30",
                isToday && "bg-brand-primary/5"
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={cn(
                  "text-sm font-bold",
                  isToday ? "text-brand-primary" : "text-slate-500"
                )}>
                  {format(day, 'd')}
                </span>
              </div>
              <div className="space-y-1.5">
                {dayEvents.map(event => (
                  <div 
                    key={event.id}
                    className={cn(
                      "p-2 rounded-xl text-[10px] font-bold truncate cursor-pointer transition-all hover:scale-[1.02]",
                      event.type === 'workshop' 
                        ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30" 
                        : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30"
                    )}
                    title={`${event.title} (${event.startTime})`}
                  >
                    {event.startTime} {event.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function EventsView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'agenda'>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | undefined>();
  const [isRegManagerOpen, setIsRegManagerOpen] = useState(false);
  const [eventToManage, setEventToManage] = useState<Event | null>(null);
  const [countryFilter, setCountryFilter] = useState('All');

  const fetchEvents = async () => {
    const data = await api.get('/api/events');
    setEvents(data);
  };

  useEffect(() => { fetchEvents(); }, []);

  const filteredEvents = events.filter(e => countryFilter === 'All' || e.country === countryFilter);
  const countries = ['All', ...Array.from(new Set(events.map(e => e.country).filter(Boolean)))];

  const handleSignup = async (eventId: number) => {
    if (!isPremium) {
      setIsSubscriptionModalOpen(true);
      return;
    }
    try {
      await api.post(`/api/events/${eventId}/signup`, {});
      toast.success('Signup request sent! The organizer will review your request.');
      fetchEvents();
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      toast.error(err.message || 'Signup failed');
    }
  };

  const handleDeleteEvent = (eventId: number) => {
    toast('Are you sure you want to delete this event?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          try {
            await api.delete(`/api/events/${eventId}`);
            fetchEvents();
          } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
            toast.error(err.message || 'Failed to delete event');
          }
        }
      }
    });
  };

  const canCreate = user.role === 'Mentor' || user.role === 'SOI Staff';

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Events & Workshops</h1>
          <p className="text-slate-500 font-medium">Discover opportunities to learn, network, and grow.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 px-4 py-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
            <Filter size={16} className="text-slate-400" />
            <select 
              className="bg-transparent border-none outline-none text-sm font-bold text-slate-700 dark:text-slate-300 pr-8"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
            >
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-800 flex gap-1 shadow-sm">
            <button 
              onClick={() => setViewMode('list')}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                viewMode === 'list' ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" : "text-slate-400 hover:text-slate-600"
              )}
            >
              List
            </button>
            <button 
              onClick={() => setViewMode('agenda')}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                viewMode === 'agenda' ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" : "text-slate-400 hover:text-slate-600"
              )}
            >
              Agenda
            </button>
          </div>
          {canCreate && (
            <Button 
              onClick={() => { setSelectedEvent(undefined); setIsModalOpen(true); }}
              className="px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-brand-primary/20"
            >
              <Plus size={20} />
              Create Event
            </Button>
          )}
        </div>
      </div>

      {viewMode === 'agenda' ? (
        <AgendaView events={filteredEvents} user={user} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredEvents.length === 0 ? (
            <div className="col-span-full py-24 text-center bg-slate-50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
              <Calendar size={64} className="mx-auto mb-6 text-slate-200" />
              <p className="text-slate-500 font-bold text-xl">No upcoming events scheduled.</p>
            </div>
          ) : (
            filteredEvents.map(event => (
              <Card key={event.id} className="p-0 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden group hover:shadow-2xl transition-all duration-500">
                <div className="p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                      event.type === 'workshop' ? "bg-indigo-100 text-indigo-600" : "bg-emerald-100 text-emerald-600"
                    )}>
                      {event.type}
                    </div>
                    {canCreate && (event.creatorId === user.id || user.role === 'SOI Staff') && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => { setSelectedEvent(event); setIsModalOpen(true); }}
                          className="p-2 text-slate-400 hover:text-brand-primary transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteEvent(event.id)}
                          className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                        <button 
                          onClick={() => { setEventToManage(event); setIsRegManagerOpen(true); }}
                          className="p-2 text-slate-400 hover:text-brand-primary transition-colors relative"
                        >
                          <Users size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4 group-hover:text-brand-primary transition-colors">{event.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium leading-relaxed mb-8 line-clamp-3">{event.description}</p>
                  
                  <div className="space-y-4 mb-10">
                    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                      <Calendar size={18} className="text-brand-primary" />
                      <span className="text-sm font-bold">{format(parseDate(event.date), 'EEEE, MMMM do, yyyy')}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                      <Clock size={18} className="text-brand-primary" />
                      <span className="text-sm font-bold">{event.startTime} - {event.endTime}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                      <MapPin size={18} className="text-brand-primary" />
                      <span className="text-sm font-bold truncate">{event.location}</span>
                    </div>
                    {event.country && (
                      <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                        <Globe size={18} className="text-brand-primary" />
                        <span className="text-sm font-bold truncate">{event.country}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-8 border-t border-slate-50 dark:border-slate-800/50">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {[1,2,3].map(i => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                            {i}
                          </div>
                        ))}
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {event.participantCount} {event.maxParticipants ? `/ ${event.maxParticipants}` : ''} Joined
                      </span>
                    </div>
                    
                    {event.userRegistrationStatus ? (
                      <span className={cn(
                        "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest",
                        event.userRegistrationStatus === 'accepted' ? "bg-emerald-100 text-emerald-600" : 
                        event.userRegistrationStatus === 'pending' ? "bg-amber-100 text-amber-600" : "bg-rose-100 text-rose-600"
                      )}>
                        {event.userRegistrationStatus}
                      </span>
                    ) : (
                      <Button 
                        onClick={() => handleSignup(event.id)}
                        disabled={event.maxParticipants ? event.participantCount >= event.maxParticipants : false}
                        className="px-8 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-brand-primary/20"
                      >
                        Sign Up
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      <EventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchEvents} 
        event={selectedEvent} 
      />

      {eventToManage && (
        <RegistrationManager 
          isOpen={isRegManagerOpen} 
          onClose={() => setIsRegManagerOpen(false)} 
          event={eventToManage} 
        />
      )}
    </div>
  );
}

function LegalLibraryView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [items, setItems] = useState<LegalItem[]>([]);
  const [country, setCountry] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LegalItem | null>(null);
  const [newItem, setNewItem] = useState({ country: 'Nigeria', title: '', description: '', type: 'Government', thumbnail: '', documentUrl: '' });
  const [isUploadingThumb, setIsUploadingThumb] = useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  const fetchItems = async () => {
    const data = await api.get(`/api/legal?country=${country}`);
    setItems(data);
  };

  useEffect(() => { 
    const timer = setTimeout(() => {
      fetchItems();
    }, 500);
    return () => clearTimeout(timer);
  }, [country]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/legal', newItem);
    setIsAdding(false);
    setNewItem({ country, title: '', description: '', type: 'Government', thumbnail: '', documentUrl: '' });
    fetchItems();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'thumbnail' | 'documentUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (type === 'thumbnail') setIsUploadingThumb(true);
    else setIsUploadingDoc(true);
    
    const data = new FormData();
    data.append('file', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });
      const result = await res.json();
      if (result.url) setNewItem({ ...newItem, [type]: result.url });
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Upload failed', err);
    } finally {
      if (type === 'thumbnail') setIsUploadingThumb(false);
      else setIsUploadingDoc(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Legal Library</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Startup ecosystem glossary and actor directory.</p>
        </div>
        {user.role === 'SOI Staff' && (
          <Button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-xl px-8 py-6 text-base">
            <Plus size={24} />
            Add Entry
          </Button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Filter by country..." 
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-full pl-12 pr-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all shadow-sm font-bold text-slate-700 dark:text-white"
          list="countries-list"
        />
        <datalist id="countries-list">
          {COUNTRIES.map(c => <option key={c} value={c} />)}
        </datalist>
      </div>

      {isAdding && (
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Country</label>
                <select 
                  className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm appearance-none"
                  value={newItem.country}
                  onChange={(e) => setNewItem({...newItem, country: e.target.value})}
                >
                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <Select label="Type" options={[{value: 'Government', label: 'Government'}, {value: 'Private', label: 'Private'}, {value: 'NGO', label: 'NGO'}]} value={newItem.type} onChange={(e: any) => setNewItem({...newItem, type: e.target.value})} />
            </div>
            <Input label="Title" placeholder="e.g. Startup Act 2.0" value={newItem.title} onChange={(e: any) => setNewItem({...newItem, title: e.target.value})} required />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Thumbnail (URL or Upload)</label>
                <div className="flex gap-2">
                  <Input placeholder="Image URL" value={newItem.thumbnail || ''} onChange={(e: any) => setNewItem({ ...newItem, thumbnail: e.target.value })} className="flex-1" />
                  <div className="relative">
                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={(e) => handleFileUpload(e, 'thumbnail')} disabled={isUploadingThumb} />
                    <Button type="button" variant="secondary" disabled={isUploadingThumb}>{isUploadingThumb ? '...' : 'Upload'}</Button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Document (URL or Upload)</label>
                <div className="flex gap-2">
                  <Input placeholder="Document URL" value={newItem.documentUrl || ''} onChange={(e: any) => setNewItem({ ...newItem, documentUrl: e.target.value })} className="flex-1" />
                  <div className="relative">
                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.doc,.docx" onChange={(e) => handleFileUpload(e, 'documentUrl')} disabled={isUploadingDoc} />
                    <Button type="button" variant="secondary" disabled={isUploadingDoc}>{isUploadingDoc ? '...' : 'Upload'}</Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Description</label>
              <RichTextEditor 
                value={newItem.description}
                onChange={(val) => setNewItem({...newItem, description: val})}
                placeholder="Detailed description of the legal actor or term..."
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" className="rounded-xl px-6" onClick={() => setIsAdding(false)}>Cancel</Button>
              <Button type="submit" className="rounded-xl px-8">Add Entry</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {items.map(item => (
          <Card key={item.id} className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group cursor-pointer overflow-hidden relative" onClick={() => setSelectedItem(item)}>
            {item.thumbnail ? (
              <div className="absolute top-0 left-0 w-full h-32 bg-slate-100 dark:bg-slate-800">
                <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover opacity-30 group-hover:opacity-50 transition-opacity" referrerPolicy="no-referrer" />
              </div>
            ) : null}
            <div className={cn("relative z-10", item.thumbnail ? "mt-16" : "")}>
              <div className="flex items-center justify-between mb-8">
                <span className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm",
                  item.type === 'Government' ? "bg-blue-100 text-blue-700" : 
                  item.type === 'Private' ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"
                )}>
                  {item.type}
                </span>
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-brand-primary transition-colors shadow-sm bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                  <Shield size={20} />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 group-hover:text-brand-primary transition-colors">{item.title}</h3>
              <div className="text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: item.description }} />
            </div>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[3rem] w-full max-w-3xl max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl"
            >
              <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start sticky top-0 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 backdrop-blur-md z-10">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm",
                      selectedItem.type === 'Government' ? "bg-blue-100 text-blue-700" : 
                      selectedItem.type === 'Private' ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {selectedItem.type}
                    </span>
                    <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      {selectedItem.country}
                    </span>
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white leading-tight">{selectedItem.title}</h2>
                </div>
                <button onClick={() => setSelectedItem(null)} className="p-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500">
                  <X size={24} />
                </button>
              </div>
              <div className="p-10">
                {selectedItem.documentUrl && (
                  <div className="mb-8 flex gap-4">
                    <Button 
                      onClick={() => {
                        if (!isPremium) {
                          setIsSubscriptionModalOpen(true);
                          return;
                        }
                        window.open(selectedItem.documentUrl!, '_blank');
                      }} 
                      className={cn(
                        "flex items-center gap-2 rounded-xl px-6 py-3",
                        !isPremium && "opacity-50 grayscale"
                      )}
                    >
                      {isPremium ? <ExternalLink size={20} /> : <Lock size={20} />}
                      View Document
                    </Button>
                    <Button 
                      variant="secondary" 
                      onClick={() => {
                        if (!isPremium) {
                          setIsSubscriptionModalOpen(true);
                          return;
                        }
                        downloadFile(selectedItem.documentUrl!, selectedItem.title);
                      }} 
                      className={cn(
                        "flex items-center gap-2 rounded-xl px-6 py-3",
                        !isPremium && "opacity-50 grayscale"
                      )}
                    >
                      {isPremium ? <Download size={20} /> : <Lock size={20} />}
                      Download Document
                    </Button>
                  </div>
                )}
                <div className="prose prose-slate dark:prose-invert max-w-none prose-lg prose-p:leading-relaxed">
                  <div dangerouslySetInnerHTML={{ __html: selectedItem.description }} />
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MentorsView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [availableMentorUsers, setAvailableMentorUsers] = useState<any[]>([]);
  const [newMentor, setNewMentor] = useState({ userId: '', name: '', bio: '', bookingLink: '', avatar: '' });
  const [isRating, setIsRating] = useState(false);
  const [ratingData, setRatingData] = useState({ rating: 5, comment: '' });

  const fetchMentors = async () => {
    const data = await api.get('/api/mentors');
    setMentors(data);
  };

  const fetchMentorUsers = async () => {
    if (user.role === 'SOI Staff') {
      const data = await api.get('/api/users/by-role/Mentor');
      setAvailableMentorUsers(data);
    }
  };

  useEffect(() => { 
    fetchMentors(); 
    if (user.role === 'SOI Staff') fetchMentorUsers();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/mentors', {
      ...newMentor,
      userId: parseInt(newMentor.userId)
    });
    setIsAdding(false);
    setNewMentor({ userId: '', name: '', bio: '', bookingLink: '', avatar: '' });
    fetchMentors();
  };

  const handleDelete = (id: number) => {
    toast('Are you sure you want to remove this mentor?', {
      action: {
        label: 'Remove',
        onClick: async () => {
          try {
            await api.delete(`/api/mentors/${id}`);
            fetchMentors();
          } catch (e: any) { if (e?.message === 'PREMIUM_REQUIRED') return;
            console.error("Failed to delete mentor", e);
          }
        }
      }
    });
  };

  const handleRateMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;
    await api.post(`/api/mentors/${selectedMentor.id}/rate`, ratingData);
    setIsRating(false);
    setRatingData({ rating: 5, comment: '' });
    fetchMentors();
    // Update selected mentor with new rating locally or re-fetch
    const updatedMentors = await api.get('/api/mentors');
    const updatedSelected = updatedMentors.find((m: Mentor) => m.id === selectedMentor.id);
    if (updatedSelected) setSelectedMentor(updatedSelected);
    toast.success('Rating submitted successfully!');
  };

  const handleBookSession = async (mentor: Mentor) => {
    if (!isPremium) {
      setIsSubscriptionModalOpen(true);
      return;
    }
    if (user.role === 'Startup Founder') {
      // Log the booking intent
      try {
        await api.post(`/api/mentors/${mentor.id}/book`, {});
      } catch (e: any) { if (e?.message === 'PREMIUM_REQUIRED') return;
        console.error("Failed to log booking", e);
      }
    }
    window.open(mentor.bookingLink, '_blank');
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Mentors List</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Connect with industry experts for personalized guidance.</p>
        </div>
        {user.role === 'SOI Staff' && (
          <Button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-xl px-8 py-6 text-base">
            <Plus size={24} />
            Add Mentor
          </Button>
        )}
      </div>

      <div className="bg-blue-50 dark:bg-slate-900/20 border border-blue-100 dark:border-blue-800 rounded-2xl p-6 flex items-start gap-4">
        <Info className="text-blue-500 shrink-0 mt-1" size={24} />
        <p className="text-blue-800 dark:text-blue-200 text-sm md:text-base leading-relaxed">
          <strong>Disclaimer:</strong> Each mentor updates their availability once a week. Please make sure that once you book a session, you honor it by attending. Mentors are available to accompany you through the various stages of the incubation program.
        </p>
      </div>

      {isAdding && (
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <form onSubmit={handleAdd} className="space-y-6">
            <Select 
              label="Select Mentor Profile"
              options={[
                { value: '', label: 'Select a user...' },
                ...availableMentorUsers.map(u => ({ value: u.id.toString(), label: `${u.name} (${u.email})` }))
              ]}
              value={newMentor.userId}
              onChange={(e: any) => {
                const selected = availableMentorUsers.find(u => u.id.toString() === e.target.value);
                setNewMentor({
                  ...newMentor,
                  userId: e.target.value,
                  name: selected?.name || '',
                  avatar: selected?.avatar || ''
                });
              }}
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Display Name" value={newMentor.name} onChange={(e: any) => setNewMentor({...newMentor, name: e.target.value})} required />
              <Input label="Booking Link" placeholder="Calendly, SavvyCal, etc." value={newMentor.bookingLink} onChange={(e: any) => setNewMentor({...newMentor, bookingLink: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Bio</label>
              <textarea 
                className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl h-32 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                placeholder="Professional background and areas of expertise..."
                value={newMentor.bio}
                onChange={(e) => setNewMentor({...newMentor, bio: e.target.value})}
                required
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" className="rounded-xl px-6" onClick={() => setIsAdding(false)}>Cancel</Button>
              <Button type="submit" className="rounded-xl px-8">Add Mentor</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {mentors.map(mentor => (
          <Card key={mentor.id} className="p-10 text-center border border-slate-100 dark:border-slate-800/60 shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl hover:-translate-y-2 hover:border-brand-primary/30 transition-all duration-500 group cursor-pointer relative overflow-hidden" onClick={() => setSelectedMentor(mentor)}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -mr-20 -mt-20 transition-transform group-hover:scale-150 duration-700 pointer-events-none"></div>
            {user.role === 'SOI Staff' && (
              <button 
                onClick={(e) => { e.stopPropagation(); handleDelete(mentor.id); }}
                className="absolute top-4 right-4 p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 z-10"
                title="Delete Mentor"
              >
                <Trash2 size={20} />
              </button>
            )}
            <div className="relative z-10">
              <div className="w-32 h-32 rounded-[2rem] bg-gradient-to-br from-brand-primary/20 to-brand-primary/5 p-1 mx-auto mb-8 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-inner border border-brand-primary/10">
                <div className="w-full h-full rounded-[1.8rem] overflow-hidden bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 flex items-center justify-center text-brand-primary font-bold text-4xl shadow-sm">
                  {mentor.avatar ? (
                    <img 
                      src={mentor.avatar} 
                      alt={mentor.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    mentor.name ? mentor.name[0] : '?'
                  )}
                </div>
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight group-hover:text-brand-primary transition-colors flex items-center justify-center gap-2">
                {mentor.name}
                <UserBadgeIcon badge={mentor.badge} />
              </h3>
              <div className="flex items-center justify-center gap-2 mb-6">
                <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full border border-amber-100 dark:border-amber-900/50">
                  <Star size={16} className="text-amber-400 fill-amber-400" />
                  <span className="text-sm font-bold text-amber-700 dark:text-amber-400">{mentor.rating ? Number(mentor.rating).toFixed(1) : 'New'}</span>
                </div>
                {mentor.reviewCount ? <span className="text-xs text-slate-400 font-bold tracking-widest uppercase">({mentor.reviewCount} Reviews)</span> : null}
              </div>
              <p className="text-slate-500 dark:text-slate-400 mb-8 line-clamp-2 leading-relaxed h-12 font-medium">{mentor.bio}</p>
              <Button 
                className="w-full rounded-2xl py-4 font-bold shadow-md bg-slate-900 text-brand-primary hover:bg-slate-800 flex items-center justify-center gap-2 transition-all group-hover:shadow-lg group-hover:shadow-brand-primary/20"
                onClick={(e: React.MouseEvent) => { e.stopPropagation(); handleBookSession(mentor); }}
              >
                <Calendar size={20} />
                Book a Session
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <AnimatePresence>
        {selectedMentor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-slate-900/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-[3rem] w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl max-h-[90vh] border border-white/10"
            >
              <div className="relative h-40 bg-brand-primary shrink-0">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-primary to-indigo-700"></div>
                <button 
                  onClick={() => { setSelectedMentor(null); setIsRating(false); }}
                  className="absolute top-6 right-6 bg-white/10 hover:bg-white/20 text-white p-3 rounded-2xl backdrop-blur-xl border border-white/20 transition-all z-10"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="px-10 md:px-14 pb-14 -mt-20 flex flex-col items-center text-center overflow-y-auto custom-scrollbar">
                <div className="w-40 h-40 rounded-[2.5rem] border-8 border-white dark:border-slate-900 shadow-2xl overflow-hidden bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 mb-8 relative z-10 flex items-center justify-center text-brand-primary font-bold text-5xl">
                  {selectedMentor.avatar ? (
                    <img 
                      src={selectedMentor.avatar} 
                      alt={selectedMentor.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    selectedMentor.name ? selectedMentor.name[0] : '?'
                  )}
                </div>
                
                <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight flex items-center justify-center gap-3">
                  {selectedMentor.name}
                  <UserBadgeIcon badge={selectedMentor.badge} />
                </h2>
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-900/20 px-4 py-1.5 rounded-full">
                    <Star size={20} className="text-amber-400 fill-amber-400" />
                    <span className="text-lg font-bold text-amber-700 dark:text-amber-400">{selectedMentor.rating ? Number(selectedMentor.rating).toFixed(1) : 'New'}</span>
                  </div>
                  {selectedMentor.reviewCount ? <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">({selectedMentor.reviewCount} reviews)</span> : null}
                </div>

                <div className="px-6 py-2 bg-brand-primary/10 text-brand-primary text-xs font-bold uppercase tracking-[0.2em] rounded-full mb-10 border border-brand-primary/20">
                  Verified Mentor
                </div>
                
                <p className="text-xl text-slate-600 dark:text-slate-400 mb-12 leading-relaxed font-medium">
                  {selectedMentor.bio}
                </p>

                <div className="w-full space-y-4">
                  <Button 
                    className="w-full py-5 rounded-2xl flex items-center justify-center gap-3 text-xl font-bold shadow-xl shadow-brand-primary/20"
                    onClick={() => handleBookSession(selectedMentor)}
                  >
                    <Calendar size={24} />
                    Book a Session
                  </Button>

                  {user.role === 'Startup Founder' && !isRating && (
                    <Button 
                      variant="secondary"
                      className="w-full py-5 rounded-2xl flex items-center justify-center gap-3 text-xl font-bold border-slate-200 dark:border-slate-700"
                      onClick={() => setIsRating(true)}
                    >
                      <Star size={24} />
                      Rate Mentor
                    </Button>
                  )}

                  {isRating && (
                    <Card className="p-8 bg-slate-50 dark:bg-slate-800/50 border-none rounded-[2rem] text-left w-full animate-in fade-in zoom-in duration-500">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Rate your experience</h3>
                      <form onSubmit={handleRateMentor} className="space-y-6">
                        <div className="flex items-center gap-4 justify-center mb-4">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRatingData({ ...ratingData, rating: star })}
                              className="focus:outline-none transition-transform hover:scale-125"
                            >
                              <Star 
                                size={40} 
                                className={cn(
                                  "transition-all duration-300",
                                  star <= ratingData.rating ? "text-amber-400 fill-amber-400 drop-shadow-md" : "text-slate-200 dark:text-slate-700"
                                )} 
                              />
                            </button>
                          ))}
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Feedback</label>
                          <textarea 
                            className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl h-32 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                            placeholder="Share your thoughts about the session..."
                            value={ratingData.comment}
                            onChange={(e) => setRatingData({ ...ratingData, comment: e.target.value })}
                            required
                          />
                        </div>
                        <div className="flex justify-end gap-3">
                          <Button type="button" variant="ghost" className="rounded-xl px-6" onClick={() => setIsRating(false)}>Cancel</Button>
                          <Button type="submit" className="rounded-xl px-8">Submit Rating</Button>
                        </div>
                      </form>
                    </Card>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MentorCMS({ user }: { user: User }) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [submissionFilter, setSubmissionFilter] = useState('');
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState('all');
  const [bookings, setBookings] = useState<any[]>([]);

  const fetchSubmissions = async () => {
    const data = await api.get('/api/submissions/mentor');
    setSubmissions(data);
  };

  const fetchBookings = async () => {
    const data = await api.get('/api/mentors/bookings');
    setBookings(data);
  };

  useEffect(() => {
    fetchSubmissions();
    fetchBookings();
  }, []);

  const handleReview = async (id: number, status: string, feedback: string, feedbackFile?: string, grade?: number) => {
    await api.patch(`/api/submissions/${id}`, { status, feedback, feedbackFile, grade });
    fetchSubmissions();
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Mentor Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage your course submissions and session requests.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {/* Submissions Column */}
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                <FileText size={22} />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Submissions</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <select
                value={submissionStatusFilter}
                onChange={(e) => setSubmissionStatusFilter(e.target.value)}
                className="px-4 py-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none text-sm dark:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="validated">Validated</option>
                <option value="rejected">Rejected</option>
              </select>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Filter by founder name..." 
                  value={submissionFilter}
                  onChange={(e) => setSubmissionFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none text-sm dark:text-white"
                />
              </div>
            </div>
          </div>
          
          {submissions
            .filter(sub => submissionStatusFilter === 'all' || sub.status === submissionStatusFilter)
            .filter(sub => sub.founderName?.toLowerCase().includes(submissionFilter.toLowerCase())).length === 0 ? (
            <Card className="p-14 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 rounded-[2.5rem]">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-6">
                <CheckCircle size={32} />
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">All caught up! No pending submissions.</p>
            </Card>
          ) : (
            <div className="space-y-6">
              {submissions
                .filter(sub => submissionStatusFilter === 'all' || sub.status === submissionStatusFilter)
                .filter(sub => sub.founderName?.toLowerCase().includes(submissionFilter.toLowerCase())).map(sub => (
                <Card key={sub.id} className="p-8 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                  <div className="flex items-start justify-between mb-8">
                    <div>
                      <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{sub.courseTitle}</h4>
                      <p className="text-sm text-slate-500 font-medium">Module: <span className="text-slate-900 dark:text-white">{sub.moduleTitle || 'Final Submission'}</span></p>
                      <div className="flex flex-col gap-2 mt-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                            <UserIcon size={12} />
                          </div>
                          <p className="text-xs font-bold text-brand-primary uppercase tracking-widest">Student: {sub.founderName}</p>
                        </div>
                        {sub.groupMembers && sub.groupMembers.length > 0 && (
                          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                            <Users size={14} />
                            <p className="text-xs font-bold tracking-widest flex-1">Group: {sub.groupMembers.join(', ')}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm",
                        sub.status === 'pending' ? "bg-amber-100 text-amber-700" : 
                        sub.status === 'validated' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                      )}>
                        {sub.status}
                      </span>
                      {sub.grade !== undefined && sub.grade !== null && (
                        <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm bg-brand-primary/10 text-brand-primary">
                          Grade: {sub.grade}/100
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl mb-8 border border-slate-100 dark:border-slate-800">
                    {sub.content && (
                      <div className="mb-4">
                        <AnnotatableSubmission submission={sub} user={user} onUpdate={fetchSubmissions} />
                      </div>
                    )}
                    {sub.submissionFile && (
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">File Attachment</p>
                        <a 
                          href={sub.submissionFile} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 text-brand-primary hover:text-brand-secondary transition-colors font-bold text-lg"
                        >
                          <Download size={24} />
                          Download Submitted File
                        </a>
                      </div>
                    )}
                  </div>

                  {sub.status === 'pending' && (
                    <div className="space-y-6 pt-6 border-t border-slate-50 dark:border-slate-800">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Grade (Optional)</label>
                          <input 
                            type="number"
                            min="0"
                            max="100"
                            className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                            placeholder="e.g., 85"
                            id={`grade-${sub.id}`}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Review Feedback</label>
                          <textarea 
                            className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl h-24 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                            placeholder="Provide constructive feedback..."
                            id={`feedback-${sub.id}`}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Attach Feedback File (Optional)</label>
                          <div className="flex items-center gap-4">
                            <input type="file" className="hidden" id={`mentor-feedback-file-input-${sub.id}`} onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const formData = new FormData();
                              formData.append('file', file);
                              fetch('/api/modules/upload-asset', {
                                method: 'POST',
                                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                                body: formData
                              }).then(res => res.json()).then(data => {
                                const input = document.getElementById(`mentor-feedback-file-${sub.id}`) as HTMLInputElement;
                                if (input) input.value = data.fileUrl;
                                toast.success("Feedback file uploaded successfully");
                              }).catch(() => toast.error("Failed to upload feedback file"));
                            }} />
                            <Button 
                              type="button" 
                              variant="secondary" 
                              onClick={() => document.getElementById(`mentor-feedback-file-input-${sub.id}`)?.click()}
                            >
                              Upload File
                            </Button>
                            <input type="hidden" id={`mentor-feedback-file-${sub.id}`} />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <Button 
                          className="flex-1 py-4 rounded-2xl font-bold bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20" 
                          onClick={() => {
                            const feedback = (document.getElementById(`feedback-${sub.id}`) as HTMLTextAreaElement).value;
                            const feedbackFile = (document.getElementById(`mentor-feedback-file-${sub.id}`) as HTMLInputElement).value;
                            const gradeVal = (document.getElementById(`grade-${sub.id}`) as HTMLInputElement).value;
                            const grade = gradeVal ? parseInt(gradeVal) : undefined;
                            handleReview(sub.id, 'validated', feedback || 'Excellent work!', feedbackFile, grade);
                          }}
                        >
                          Approve
                        </Button>
                        <Button 
                          variant="secondary" 
                          className="flex-1 py-4 rounded-2xl font-bold border-rose-200 text-rose-600 hover:bg-rose-50" 
                          onClick={() => {
                            const feedback = (document.getElementById(`feedback-${sub.id}`) as HTMLTextAreaElement).value;
                            const feedbackFile = (document.getElementById(`mentor-feedback-file-${sub.id}`) as HTMLInputElement).value;
                            const gradeVal = (document.getElementById(`grade-${sub.id}`) as HTMLInputElement).value;
                            const grade = gradeVal ? parseInt(gradeVal) : undefined;
                            handleReview(sub.id, 'rejected', feedback || 'Needs more detail.', feedbackFile, grade);
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Bookings Column */}
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center text-brand-accent">
              <Calendar size={22} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Session Requests</h2>
          </div>
          
          {bookings.length === 0 ? (
            <Card className="p-14 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 rounded-[2.5rem]">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-6">
                <Users size={32} />
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">No session requests at the moment.</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {bookings.map((booking: any) => (
                <Card key={booking.id} className="p-8 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-brand-accent/10 flex items-center justify-center text-brand-accent font-extrabold text-2xl shadow-inner">
                        {booking.founderName ? booking.founderName[0] : '?'}
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-accent transition-colors">{booking.founderName}</h4>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">{booking.founderEmail}</p>
                      </div>
                    </div>
                    <span className="px-4 py-1.5 bg-brand-accent/10 text-brand-accent text-[10px] font-bold rounded-full uppercase tracking-widest border border-brand-accent/20">
                      {booking.status}
                    </span>
                  </div>
                  <div className="mt-8 pt-8 border-t border-slate-50 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                      <Clock size={16} />
                      Requested {parseDate(booking.createdAt).toLocaleDateString()}
                    </div>
                    <Button 
                      variant="secondary" 
                      className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold border-brand-accent/20 text-brand-accent hover:bg-brand-accent/5" 
                      onClick={() => window.open(`mailto:${booking.founderEmail}`)}
                    >
                      Contact Founder
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SalesCRM({ user, groupId }: { user: User, groupId: number }) {
  const [leads, setLeads] = useState<SalesLead[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [isManagingProducts, setIsManagingProducts] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', company: '', email: '', notes: '', productId: '' });
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '' });
  const [selectedLead, setSelectedLead] = useState<SalesLead | null>(null);

  const fetchLeads = async () => {
    const data = await api.get(`/api/groups/${groupId}/sales-leads`);
    setLeads(data);
  };

  const fetchProducts = async () => {
    const data = await api.get(`/api/groups/${groupId}/products`);
    setProducts(data);
  };

  useEffect(() => { 
    fetchLeads(); 
    fetchProducts();
  }, [groupId]);

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/groups/${groupId}/sales-leads`, { 
      ...newLead, 
      status: 'lead',
      productId: newLead.productId ? parseInt(newLead.productId) : null
    });
    setIsAddingLead(false);
    setNewLead({ name: '', company: '', email: '', notes: '', productId: '' });
    fetchLeads();
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name) return;
    await api.post(`/api/groups/${groupId}/products`, {
      name: newProduct.name,
      description: newProduct.description,
      price: newProduct.price ? parseFloat(newProduct.price) : null
    });
    setNewProduct({ name: '', description: '', price: '' });
    fetchProducts();
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await api.delete(`/api/products/${id}`);
      fetchProducts();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete product. It might be associated with leads.");
    }
  };

  const updateLeadStatus = async (leadId: number, status: string) => {
    await api.patch(`/api/sales-leads/${leadId}`, { status });
    fetchLeads();
  };

  const stages = [
    { id: 'lead', label: 'Lead', color: 'bg-slate-400' },
    { id: 'contacted', label: 'Contacted', color: 'bg-blue-400' },
    { id: 'proposal', label: 'Proposal', color: 'bg-amber-400' },
    { id: 'closed_won', label: 'Closed Won', color: 'bg-emerald-500' },
    { id: 'closed_lost', label: 'Closed Lost', color: 'bg-rose-500' }
  ] as const;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Sales CRM</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your sales pipeline, clients, and leads.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setIsManagingProducts(!isManagingProducts)} className="flex items-center gap-2 rounded-2xl px-6 py-3 shadow-sm hover:shadow-md transition-all">
            <Package size={20} />
            Manage Products
          </Button>
          <Button onClick={() => setIsAddingLead(true)} className="flex items-center gap-2 rounded-2xl px-6 py-3 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all hover:-translate-y-0.5 active:translate-y-0">
            <Plus size={20} />
            Add Lead
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isManagingProducts && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-8 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 mb-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  <Package size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Manage Products</h3>
                  <p className="text-sm text-slate-500">Add or remove products you are selling to leads.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                  <form onSubmit={handleAddProduct} className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl">
                    <h4 className="font-bold text-slate-900 dark:text-white">Add New Product</h4>
                    <Input label="Product Name" placeholder="e.g. Premium Plan" value={newProduct.name} onChange={(e: any) => setNewProduct({ ...newProduct, name: e.target.value })} required />
                    <Input label="Description" placeholder="Brief details..." value={newProduct.description} onChange={(e: any) => setNewProduct({ ...newProduct, description: e.target.value })} />
                    <Input label="Price ($)" type="number" step="0.01" placeholder="99.00" value={newProduct.price} onChange={(e: any) => setNewProduct({ ...newProduct, price: e.target.value })} />
                    <Button type="submit" className="w-full rounded-xl py-3 mt-2">Add Product</Button>
                  </form>
                </div>
                <div className="lg:col-span-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {products.length === 0 ? (
                      <div className="col-span-full p-8 text-center text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                        No products added yet.
                      </div>
                    ) : products.map(product => (
                      <div key={product.id} className="p-5 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 border border-slate-100 dark:border-slate-700 rounded-2xl flex justify-between items-start shadow-sm">
                        <div>
                          <h5 className="font-bold text-slate-900 dark:text-white">{product.name}</h5>
                          {product.description && <p className="text-xs text-slate-500 mt-1">{product.description}</p>}
                          {product.price && <p className="text-sm font-medium text-brand-primary mt-2">${product.price}</p>}
                        </div>
                        <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddingLead && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-8 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 mb-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  <Plus size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add New Sales Lead</h3>
                  <p className="text-sm text-slate-500">Capture lead details to start tracking their progress.</p>
                </div>
              </div>
              <form onSubmit={handleAddLead} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="Contact Name" placeholder="e.g. John Smith" value={newLead.name} onChange={(e: any) => setNewLead({ ...newLead, name: e.target.value })} required />
                  <Input label="Company" placeholder="e.g. Acme Corp" value={newLead.company} onChange={(e: any) => setNewLead({ ...newLead, company: e.target.value })} required />
                  <Input label="Email Address" type="email" placeholder="john@acme.com" value={newLead.email} onChange={(e: any) => setNewLead({ ...newLead, email: e.target.value })} required />
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Product Interested In</label>
                    <select 
                      value={newLead.productId} 
                      onChange={(e) => setNewLead({ ...newLead, productId: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all outline-none"
                    >
                      <option value="">-- Select a Product --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <Input label="Notes" placeholder="Context about the lead..." value={newLead.notes} onChange={(e: any) => setNewLead({ ...newLead, notes: e.target.value })} />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="secondary" className="rounded-xl px-8 py-3" onClick={() => setIsAddingLead(false)}>Cancel</Button>
                  <Button type="submit" className="rounded-xl px-10 py-3 shadow-lg shadow-brand-primary/20">Add to CRM</Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 overflow-x-auto pb-8 no-scrollbar">
        {stages.map(stage => (
          <div key={stage.id} className="flex flex-col gap-6 min-w-[280px]">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800/50">
              <div className="flex items-center gap-3">
                <div className={cn("w-2.5 h-2.5 rounded-full shadow-sm", stage.color)} />
                <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-[10px]">
                  {stage.label}
                </h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                {leads.filter(l => l.status === stage.id).length}
              </span>
            </div>
            
            <div className="space-y-4 min-h-[500px] p-2 rounded-3xl bg-slate-50/30 dark:bg-slate-900/20 border-2 border-dashed border-slate-100 dark:border-slate-800/30">
              {leads.filter(l => l.status === stage.id).map(lead => (
                <Card 
                  key={lead.id} 
                  className="p-6 border-none shadow-md hover:shadow-xl transition-all rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 group relative overflow-hidden border-l-4 border-l-transparent hover:border-l-brand-primary"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold text-sm group-hover:bg-brand-primary group-hover:text-slate-900 transition-all duration-500">
                      {lead.company?.charAt(0) || '?'}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
                      {stage.id !== 'lead' && (
                        <button 
                          onClick={() => updateLeadStatus(lead.id, stages[stages.findIndex(s => s.id === stage.id) - 1].id)} 
                          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-primary transition-colors"
                        >
                          <ChevronLeft size={12} />
                        </button>
                      )}
                      {stage.id !== 'closed_won' && stage.id !== 'closed_lost' && (
                        <button 
                          onClick={() => updateLeadStatus(lead.id, stages[stages.findIndex(s => s.id === stage.id) + 1].id)} 
                          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-primary transition-colors"
                        >
                          <ChevronRight size={12} />
                        </button>
                      )}
                      <button onClick={async () => {
                        await api.delete(`/api/sales-leads/${lead.id}`);
                        fetchLeads();
                      }} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1 group-hover:text-brand-primary transition-colors">{lead.name}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">{lead.company}</p>
                  
                  {lead.productName && (
                    <div className="mb-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-primary/10 text-brand-primary text-xs font-bold">
                      <Package size={12} />
                      {lead.productName}
                    </div>
                  )}
                  
                  <div className="pt-4 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      <Calendar size={12} />
                      {parseDate(lead.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                    <button onClick={() => setSelectedLead(lead)} className="text-[10px] font-bold text-brand-primary uppercase tracking-wider hover:underline">Details</button>
                  </div>
                </Card>
              ))}
              {leads.filter(l => l.status === stage.id).length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-[10px] font-bold text-slate-300 dark:text-slate-700 uppercase tracking-widest">Empty Stage</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedLead && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedLead(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedLead.name}</h3>
                  <p className="text-sm text-slate-500">{selectedLead.company}</p>
                </div>
                <button onClick={() => setSelectedLead(null)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Email</label>
                    <p className="text-slate-900 dark:text-white">{selectedLead.email}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Product</label>
                    <p className="text-slate-900 dark:text-white">{selectedLead.productName || 'None'}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</label>
                    <p className="text-slate-900 dark:text-white capitalize">{selectedLead.status.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Created</label>
                    <p className="text-slate-900 dark:text-white">{parseDate(selectedLead.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Notes</label>
                  <textarea
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white min-h-[100px]"
                    value={selectedLead.notes || ''}
                    onChange={(e) => setSelectedLead({ ...selectedLead, notes: e.target.value })}
                    placeholder="Add notes..."
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Follow Up Date</label>
                  <input
                    type="date"
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    value={selectedLead.followUpDate ? selectedLead.followUpDate.split('T')[0] : ''}
                    onChange={(e) => setSelectedLead({ ...selectedLead, followUpDate: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Comments</label>
                  <textarea
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white min-h-[100px]"
                    value={selectedLead.comments || ''}
                    onChange={(e) => setSelectedLead({ ...selectedLead, comments: e.target.value })}
                    placeholder="Add comments..."
                  />
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50">
                <Button variant="secondary" onClick={() => setSelectedLead(null)}>Cancel</Button>
                <Button onClick={async () => {
                  await api.patch(`/api/sales-leads/${selectedLead.id}`, {
                    notes: selectedLead.notes,
                    followUpDate: selectedLead.followUpDate,
                    comments: selectedLead.comments
                  });
                  fetchLeads();
                  setSelectedLead(null);
                }}>Save Changes</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InvestorCRM({ user, groupId }: { user: User, groupId: number }) {
  const [leads, setLeads] = useState<InvestorLead[]>([]);
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', company: '', email: '', notes: '' });
  const [selectedLead, setSelectedLead] = useState<InvestorLead | null>(null);

  const fetchLeads = async () => {
    const data = await api.get(`/api/groups/${groupId}/investor-leads`);
    setLeads(data);
  };

  useEffect(() => { fetchLeads(); }, [groupId]);

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post(`/api/groups/${groupId}/investor-leads`, { ...newLead, status: 'leads' });
    setIsAddingLead(false);
    setNewLead({ name: '', company: '', email: '', notes: '' });
    fetchLeads();
  };

  const updateLeadStatus = async (leadId: number, status: string) => {
    await api.patch(`/api/investor-leads/${leadId}`, { status });
    fetchLeads();
  };

  const stages = [
    { id: 'leads', label: 'Leads', color: 'bg-slate-400' },
    { id: 'first_meeting', label: 'First Meeting', color: 'bg-blue-500' },
    { id: 'due_diligence', label: 'Due Diligence', color: 'bg-amber-500' },
    { id: 'committed', label: 'Committed', color: 'bg-emerald-500' }
  ] as const;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Investor CRM</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track your fundraising progress and manage investor relations.</p>
        </div>
        <Button onClick={() => setIsAddingLead(true)} className="flex items-center gap-2 rounded-2xl px-6 py-3 shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/30 transition-all hover:-translate-y-0.5 active:translate-y-0">
          <Plus size={20} />
          Add Lead
        </Button>
      </div>

      <AnimatePresence>
        {isAddingLead && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-8 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 mb-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                  <Plus size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Add New Investor Lead</h3>
                  <p className="text-sm text-slate-500">Capture investor details to start tracking your fundraising pipeline.</p>
                </div>
              </div>
              <form onSubmit={handleAddLead} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="Investor Name" placeholder="e.g. Jane Doe" value={newLead.name} onChange={(e: any) => setNewLead({ ...newLead, name: e.target.value })} required />
                  <Input label="Firm / Company" placeholder="e.g. Sequoia Capital" value={newLead.company} onChange={(e: any) => setNewLead({ ...newLead, company: e.target.value })} required />
                  <Input label="Email Address" type="email" placeholder="jane@sequoia.com" value={newLead.email} onChange={(e: any) => setNewLead({ ...newLead, email: e.target.value })} required />
                  <Input label="Notes" placeholder="Any initial thoughts?" value={newLead.notes} onChange={(e: any) => setNewLead({ ...newLead, notes: e.target.value })} />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button variant="secondary" className="rounded-xl px-8 py-3" onClick={() => setIsAddingLead(false)}>Cancel</Button>
                  <Button type="submit" className="rounded-xl px-10 py-3 shadow-lg shadow-brand-primary/20">Add to CRM</Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 overflow-x-auto pb-8 no-scrollbar">
        {stages.map(stage => (
          <div key={stage.id} className="flex flex-col gap-6 min-w-[280px]">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800/50">
              <div className="flex items-center gap-3">
                <div className={cn("w-2.5 h-2.5 rounded-full shadow-sm", stage.color)} />
                <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-[10px]">
                  {stage.label}
                </h3>
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                {leads.filter(l => l.status === stage.id).length}
              </span>
            </div>
            
            <div className="space-y-4 min-h-[500px] p-2 rounded-3xl bg-slate-50/30 dark:bg-slate-900/20 border-2 border-dashed border-slate-100 dark:border-slate-800/30">
              {leads.filter(l => l.status === stage.id).map(lead => (
                <Card 
                  key={lead.id} 
                  className="p-6 border-none shadow-md hover:shadow-xl transition-all rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 group relative overflow-hidden border-l-4 border-l-transparent hover:border-l-brand-primary"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold text-sm group-hover:bg-brand-primary group-hover:text-slate-900 transition-all duration-500">
                      {lead.company?.charAt(0) || '?'}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toast('Are you sure you want to delete this lead?', {
                            action: {
                              label: 'Delete',
                              onClick: async () => {
                                await api.delete(`/api/investor-leads/${lead.id}`);
                                fetchLeads();
                              }
                            }
                          });
                        }}
                        className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-rose-400 hover:text-rose-600 transition-colors"
                        title="Delete Lead"
                      >
                        <Trash2 size={12} />
                      </button>
                      {stage.id !== 'leads' && (
                        <button 
                          onClick={() => updateLeadStatus(lead.id, stages[stages.findIndex(s => s.id === stage.id) - 1].id)} 
                          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-primary transition-colors"
                        >
                          <ChevronLeft size={12} />
                        </button>
                      )}
                      {stage.id !== 'committed' && (
                        <button 
                          onClick={() => updateLeadStatus(lead.id, stages[stages.findIndex(s => s.id === stage.id) + 1].id)} 
                          className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-primary transition-colors"
                        >
                          <ChevronRight size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1 group-hover:text-brand-primary transition-colors">{lead.name}</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">{lead.company}</p>
                  
                  <div className="pt-4 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      <Calendar size={12} />
                      {parseDate(lead.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                    <button onClick={() => setSelectedLead(lead)} className="text-[10px] font-bold text-brand-primary uppercase tracking-widest hover:underline">Details</button>
                  </div>
                </Card>
              ))}
              {leads.filter(l => l.status === stage.id).length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-[10px] font-bold text-slate-300 dark:text-slate-700 uppercase tracking-widest">Empty Stage</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedLead && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedLead(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedLead.name}</h3>
                  <p className="text-sm text-slate-500">{selectedLead.company}</p>
                </div>
                <button onClick={() => setSelectedLead(null)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Email</label>
                    <p className="text-slate-900 dark:text-white">{selectedLead.email}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</label>
                    <p className="text-slate-900 dark:text-white capitalize">{selectedLead.status.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Created</label>
                    <p className="text-slate-900 dark:text-white">{parseDate(selectedLead.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Notes</label>
                  <textarea
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white min-h-[100px]"
                    value={selectedLead.notes || ''}
                    onChange={(e) => setSelectedLead({ ...selectedLead, notes: e.target.value })}
                    placeholder="Add notes..."
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Follow Up Date</label>
                  <input
                    type="date"
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    value={selectedLead.followUpDate ? selectedLead.followUpDate.split('T')[0] : ''}
                    onChange={(e) => setSelectedLead({ ...selectedLead, followUpDate: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Comments</label>
                  <textarea
                    className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white min-h-[100px]"
                    value={selectedLead.comments || ''}
                    onChange={(e) => setSelectedLead({ ...selectedLead, comments: e.target.value })}
                    placeholder="Add comments..."
                  />
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50">
                <Button variant="secondary" onClick={() => setSelectedLead(null)}>Cancel</Button>
                <Button onClick={async () => {
                  await api.patch(`/api/investor-leads/${selectedLead.id}`, {
                    notes: selectedLead.notes,
                    followUpDate: selectedLead.followUpDate,
                    comments: selectedLead.comments
                  });
                  fetchLeads();
                  setSelectedLead(null);
                }}>Save Changes</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AccelerationView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('All');
  const [isAdding, setIsAdding] = useState(false);
  const [editingInv, setEditingInv] = useState<Investor | null>(null);
  const [newInv, setNewInv] = useState({ name: '', type: 'VC', description: '', platformUrl: '', thumbnail: '', country: '' });
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchInvestors = async () => {
    const data = await api.get('/api/investors');
    setInvestors(data);
  };

  useEffect(() => { fetchInvestors(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingInv) {
      await api.put(`/api/investors/${editingInv.id}`, newInv);
    } else {
      await api.post('/api/investors', newInv);
    }
    setIsAdding(false);
    setEditingInv(null);
    setNewInv({ name: '', type: 'VC', description: '', platformUrl: '', thumbnail: '', country: '' });
    fetchInvestors();
  };

  const handleDelete = (id: number) => {
    toast('Are you sure you want to delete this investor?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/investors/${id}`);
          fetchInvestors();
        }
      }
    });
  };

  const startEdit = (inv: Investor) => {
    setEditingInv(inv);
    setNewInv({
      name: inv.name,
      type: inv.type,
      description: inv.description,
      platformUrl: inv.platformUrl,
      thumbnail: inv.thumbnail || '',
      country: inv.country || ''
    });
    setIsAdding(true);
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    const data = new FormData();
    data.append('file', file);
    
    try {
      const res = await fetch('/api/modules/upload-asset', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });
      
      if (!res.ok) throw new Error('Upload failed');
      
      const result = await res.json();
      setNewInv({ ...newInv, thumbnail: result.fileUrl });
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      toast.error('Failed to upload thumbnail');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAutoGenerate = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Search the web for 5 real investment entities (VCs or Banks) that invest in startups. Do NOT include Angel Investors.
        Return ONLY a JSON array of objects with the following keys:
        - name (string)
        - type (string, MUST BE either 'VC' or 'Bank')
        - description (string, short overview of investment focus)
        - platformUrl (string, website URL)
        - thumbnail (string, a relevant logo image URL)
        - country (string, country name or 'Global')
        
        Ensure diversified outputs (e.g., Europe, Africa, Middle East, Asia).
        Do not include any markdown formatting like \`\`\`json, just the raw JSON array.`,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });
      
      let jsonStr = response.text || "[]";
      const startIdx = jsonStr.indexOf('[');
      const endIdx = jsonStr.lastIndexOf(']');
      if (startIdx !== -1 && endIdx !== -1) {
        jsonStr = jsonStr.substring(startIdx, endIdx + 1);
      }
      const generatedInvestors = JSON.parse(jsonStr);
      
      for (const inv of generatedInvestors) {
        if (!inv.thumbnail || !inv.thumbnail.startsWith('http')) {
          inv.thumbnail = `https://picsum.photos/seed/${encodeURIComponent(inv.name || 'investor')}/800/600`;
        }
        await api.post('/api/investors', inv);
      }
      
      fetchInvestors();
    } catch (err) {
      console.error("Failed to auto-generate investors", err);
      toast.error("Failed to auto-generate investors. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const filteredInvestors = investors.filter(i => {
    const matchesTab = filter === 'All' || i.type === filter;
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry = countryFilter === 'All' || i.country === countryFilter;
    return matchesTab && matchesSearch && matchesCountry;
  });

  const countries = ['All', ...Array.from(new Set(investors.map(i => i.country).filter(Boolean)))];

  if (!isPremium) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mb-6">
          <Lock size={40} className="text-brand-primary" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Acceleration Portal</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8">
          Access our exclusive database of venture capital firms, angel investors, and funding opportunities. Upgrade to SOI Premium to start your fundraising journey.
        </p>
        <Button 
          onClick={() => setIsSubscriptionModalOpen(true)}
          className="px-8 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-brand-primary/20"
        >
          Upgrade Now
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Acceleration Portal</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Find the right funding partners for your next stage.</p>
        </div>
        {user.role === 'SOI Staff' && (
          <div className="flex items-center gap-3">
            <Button onClick={handleAutoGenerate} disabled={isGenerating} variant="secondary" className="flex items-center gap-2 rounded-xl px-6 py-6 text-base">
              {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              Auto-Generate
            </Button>
            <Button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-xl px-8 py-6 text-base">
              <Plus size={24} />
              Add Investor
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar w-full md:w-auto">
          {['All', 'VC', 'Angel Investor', 'Bank'].map(t => (
            <button 
              key={t}
              onClick={() => setFilter(t)}
              className={cn(
                "px-8 py-3 rounded-2xl text-sm font-bold whitespace-nowrap transition-all border-2",
                filter === t 
                  ? "bg-brand-primary border-brand-primary text-slate-900 shadow-lg shadow-brand-primary/20" 
                  : "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-brand-primary/30"
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm font-bold text-slate-700 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800">
            <Filter size={16} className="text-slate-400" />
            <select 
              className="bg-transparent border-none outline-none text-sm font-bold text-slate-700 dark:text-slate-300 pr-4"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
            >
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {isAdding && (
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Input label="Name" placeholder="e.g. Atlas Ventures" value={newInv.name} onChange={(e: any) => setNewInv({...newInv, name: e.target.value})} required />
              <Select label="Type" options={[{value: 'VC', label: 'VC'}, {value: 'Angel Investor', label: 'Angel Investor'}, {value: 'Bank', label: 'Bank'}]} value={newInv.type} onChange={(e: any) => setNewInv({...newInv, type: e.target.value})} />
              <Input label="Country" placeholder="e.g. Global, USA, UK" value={newInv.country} onChange={(e: any) => setNewInv({...newInv, country: e.target.value})} />
            </div>
            <Input label="Description" placeholder="Brief overview of investment focus" value={newInv.description} onChange={(e: any) => setNewInv({...newInv, description: e.target.value})} required />
            <Input label="Platform URL" placeholder="https://..." value={newInv.platformUrl} onChange={(e: any) => setNewInv({...newInv, platformUrl: e.target.value})} required />
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Thumbnail</label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center border border-slate-200 dark:border-slate-700">
                  {newInv.thumbnail ? (
                    <img src={newInv.thumbnail} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon size={24} className="text-slate-400" />
                  )}
                </div>
                <div className="flex-1">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-brand-primary/10 file:text-brand-primary hover:file:bg-brand-primary/20"
                  />
                  {isUploading && <p className="text-xs text-brand-primary mt-1 font-bold">Uploading...</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="secondary" className="rounded-xl px-6" onClick={() => {
                setIsAdding(false);
                setEditingInv(null);
                setNewInv({ name: '', type: 'VC', description: '', platformUrl: '', thumbnail: '', country: '' });
              }}>Cancel</Button>
              <Button type="submit" className="rounded-xl px-8" disabled={isUploading}>{editingInv ? 'Update Investor' : 'Add Investor'}</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredInvestors.map(inv => (
          <Card key={inv.id} className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group flex flex-col overflow-hidden relative">
            {inv.thumbnail ? (
              <div className="absolute top-0 left-0 w-full h-32 bg-slate-100 dark:bg-slate-800">
                <img src={inv.thumbnail} alt={inv.name} className="w-full h-full object-cover opacity-30 group-hover:opacity-50 transition-opacity" referrerPolicy="no-referrer" />
              </div>
            ) : null}
            <div className={cn("flex-1 relative z-10", inv.thumbnail ? "mt-16" : "")}>
              <div className="flex items-center justify-between mb-8">
                <span className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm",
                  inv.type === 'VC' ? "bg-indigo-100 text-indigo-700" : 
                  inv.type === 'Angel Investor' ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                )}>
                  {inv.type}
                </span>
                <div className="flex items-center gap-2">
                  {user.role === 'SOI Staff' && (
                    <>
                      <button 
                        onClick={(e) => { e.stopPropagation(); startEdit(inv); }}
                        className="p-2 rounded-lg bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 text-slate-400 hover:text-brand-primary transition-colors shadow-sm"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(inv.id); }}
                        className="p-2 rounded-lg bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 text-slate-400 hover:text-red-500 transition-colors shadow-sm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                  <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-brand-primary transition-colors overflow-hidden shadow-sm bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                    <TrendingUp size={20} />
                  </div>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 group-hover:text-brand-primary transition-colors leading-tight">{inv.name}</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-10 leading-relaxed">{inv.description}</p>
            </div>
            <Button 
              variant="secondary" 
              className="w-full py-4 rounded-2xl font-bold border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 group-hover:bg-brand-primary group-hover:text-slate-900 group-hover:border-brand-primary transition-all relative z-10"
              onClick={() => window.open(inv.platformUrl, '_blank')}
            >
              Visit Platform
              <ExternalLink size={18} />
            </Button>
          </Card>
        ))}
      </div>

      {user.role === 'Investor' && (
        <div className="mt-16 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
              <Briefcase size={22} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Promising Startups Portfolio</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-8 border-none shadow-md rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border-l-[6px] border-l-emerald-500">
              <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-1">EcoFlow Solutions</h4>
              <p className="text-slate-500 dark:text-slate-400 font-medium">Sustainable energy for remote areas.</p>
            </Card>
            <Card className="p-8 border-none shadow-md rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border-l-[6px] border-l-brand-primary">
              <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-1">FinTech Africa</h4>
              <p className="text-slate-500 dark:text-slate-400 font-medium">Micro-lending platform for small businesses.</p>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

function ToolboxView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isAddingCompany, setIsAddingCompany] = useState(false);
  const [newService, setNewService] = useState({ name: '' });
  const [newCompany, setNewCompany] = useState({ name: '', description: '', providerId: '', price: 0, thumbnail: '', country: '' });
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);
  const [requestingService, setRequestingService] = useState<Company | null>(null);
  const [providerServices, setProviderServices] = useState<ProviderService[]>([]);
  const [selectedProviderServices, setSelectedProviderServices] = useState<number[]>([]);
  const [requestMessage, setRequestMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'services' | 'douzan' | 'documents'>('douzan');
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [countrySearch, setCountrySearch] = useState('');
  const [showLanding, setShowLanding] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [profileTab, setProfileTab] = useState('basics');
  
  // Modal States for Document Generation
  const [confirmModal, setConfirmModal] = useState<{isOpen: boolean, type: 'pitch-deck' | 'one-pager' | 'business-plan' | 'financial-projection' | 'bundle' | null, cost?: number, message?: string}>({isOpen: false, type: null});
  const [alertModal, setAlertModal] = useState<{isOpen: boolean, message: string}>({isOpen: false, message: ''});

  // Document Library State
  const [documents, setDocuments] = useState<ToolboxDocument[]>([]);
  const [isAddingDoc, setIsAddingDoc] = useState(false);
  const [newDoc, setNewDoc] = useState({ title: '', description: '', documentUrl: '' });
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);

  // Edit States
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [isUploadingCompanyThumb, setIsUploadingCompanyThumb] = useState(false);

  // Douzan Wizard State
  const [step, setStep] = useState(1);
  const [couponCode, setCouponCode] = useState('');
  const [startupData, setStartupData] = useState({
    name: '',
    tagline: '',
    description: '',
    mission: '',
    vision: '',
    problem: '',
    solution: '',
    targetAudience: '',
    marketSize: '',
    competitors: '',
    businessModel: '',
    revenueStreams: '',
    marketingStrategy: '',
    teamHighlights: '',
    stakeholders: '',
    financials: '',
    fundingAsk: '',
    useOfFunds: '',
    projectedRevenueY1: '',
    projectedRevenueY2: '',
    projectedRevenueY3: '',
    projectedExpensesY1: '',
    projectedExpensesY2: '',
    projectedExpensesY3: '',
    breakEvenPoint: '',
    uniqueValueProposition: '',
    customerAcquisitionChannels: '',
    partnerships: '',
    risksAndMitigation: '',
    milestones: '',
    exitStrategy: ''
  });
  const [designConfig, setDesignConfig] = useState({
    primaryColor: '#D0F532',
    font: 'Inter',
    theme: 'Modern',
    logoUrl: ''
  });
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingLogo(true);
    const data = new FormData();
    data.append('file', file);
    
    try {
      const res = await fetch('/api/modules/upload-asset', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });
      
      if (!res.ok) throw new Error('Upload failed');
      
      const result = await res.json();
      setDesignConfig({ ...designConfig, logoUrl: result.fileUrl });
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      toast.error('Failed to upload logo');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const validateProfileTab = (tab: string) => {
    let requiredFields: string[] = [];
    if (tab === 'basics') {
      requiredFields = ['name', 'tagline', 'description', 'mission', 'vision'];
    } else if (tab === 'problem') {
      requiredFields = ['problem', 'solution', 'uniqueValueProposition'];
    } else if (tab === 'market') {
      requiredFields = ['targetAudience', 'marketSize', 'competitors', 'marketingStrategy', 'customerAcquisitionChannels', 'partnerships'];
    } else if (tab === 'financials') {
      requiredFields = ['businessModel', 'revenueStreams', 'projectedRevenueY1', 'projectedRevenueY2', 'projectedRevenueY3', 'projectedExpensesY1', 'projectedExpensesY2', 'projectedExpensesY3', 'fundingAsk', 'useOfFunds', 'breakEvenPoint'];
    } else if (tab === 'team') {
      requiredFields = ['teamHighlights', 'milestones', 'stakeholders', 'exitStrategy', 'risksAndMitigation'];
    }

    const missingFields = requiredFields.filter(field => !startupData[field as keyof typeof startupData]);
    
    if (missingFields.length > 0) {
      toast.error(`Please fill out all fields in this section before proceeding.`);
      return false;
    }
    return true;
  };

  const handleGeneratePreviews = async () => {
    if (selectedDocs.length === 0) return;
    setIsGenerating(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
        Act as a professional startup consultant. Based on the following startup profile, generate content for: ${selectedDocs.join(', ')}.
        
        Startup Profile:
        ${JSON.stringify(startupData, null, 2)}
        
        Return a JSON object with keys matching the requested documents (e.g., "pitch-deck", "one-pager", "business-plan").
        
        For "pitch-deck", provide an array of slides, where each slide has a "title" and "content" (bullet points or short paragraphs).
        For "one-pager", provide sections like "Overview", "Problem", "Solution", "Market", "Team", "Ask".
        For "business-plan", provide sections like "Executive Summary", "Company Overview", "Products/Services", "Market Analysis", "Strategy", "Financial Plan".
        For "financial-projection", provide a structured breakdown of "Revenue Projections", "Expense Forecast", "Profitability Analysis", and "Key Financial Ratios" for 3 years.
        
        Ensure the tone is professional, persuasive, and investor-ready. Use the qualitative data provided to tell a compelling story.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      let text = response.text || '{}';
      const startIdx = text.indexOf('{');
      const endIdx = text.lastIndexOf('}');
      if (startIdx !== -1 && endIdx !== -1) {
        text = text.substring(startIdx, endIdx + 1);
      }
      const content = JSON.parse(text);
      setGeneratedContent(content);
      setStep(4); // Move to Preview Step
    } catch (error: any) { if (error?.message === 'PREMIUM_REQUIRED') return;
      console.error("Generation failed:", error);
      toast.error("Failed to generate previews. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadPDF = async (elementId: string, filename: string, format: 'a4' | 'landscape') => {
    const element = document.getElementById(elementId);
    if (!element) return;

    // @ts-ignore
    const opt = {
      margin: 10,
      filename: filename,
      image: { type: 'jpeg' as const, quality: 1 },
      html2canvas: { scale: 4, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: format === 'landscape' ? 'a4' : 'a4', orientation: format === 'landscape' ? 'landscape' as const : 'portrait' as const }
    };

    // @ts-ignore
    const html2pdfModule = await import('html2pdf.js');
    const html2pdf = html2pdfModule.default || html2pdfModule;
    // @ts-ignore
    await html2pdf().set(opt).from(element).save();
  };

  const handlePurchaseDocs = () => {
    const totalCost = isPremium ? 0 : selectedDocs.length * 4;
    const confirmMessage = isPremium 
      ? `Download your premium documents?` 
      : couponCode 
        ? `Apply coupon and download documents?` 
        : `Unlock high-quality downloads for $${totalCost}?`;
      
    setConfirmModal({ isOpen: true, type: 'bundle', cost: totalCost, message: confirmMessage });
  };

  const toggleDocSelection = (id: string) => {
    if (selectedDocs.includes(id)) {
      setSelectedDocs(selectedDocs.filter(d => d !== id));
    } else {
      setSelectedDocs([...selectedDocs, id]);
    }
  };

  const handleGenerateDocument = (type: 'pitch-deck' | 'one-pager' | 'business-plan' | 'financial-projection') => {
    const cost = isPremium ? 0 : 4;
    setConfirmModal({ isOpen: true, type, cost });
  };

  const confirmGenerateDocument = async () => {
    const type = confirmModal.type;
    const cost = confirmModal.cost || 4;
    if (!type) return;
    
    setConfirmModal({ isOpen: false, type: null });
    setIsGenerating(true);
    try {
      if (type === 'bundle') {
        const res = await api.post('/api/toolbox/purchase', {
          amount: cost,
          item: `Douzan Bundle: ${selectedDocs.join(', ')}`,
          coupon: couponCode
        });
        
        if (res.newBalance !== undefined) {
          window.dispatchEvent(new CustomEvent('refresh-wallet'));
        }
        
        setAlertModal({ isOpen: true, message: 'Payment successful! Downloading your documents...' });
        
        // Trigger Downloads sequentially to avoid overwhelming the browser
        if (selectedDocs.includes('pitch-deck')) {
          await downloadPDF('preview-pitch-deck', 'Pitch_Deck.pdf', 'landscape');
        }
        if (selectedDocs.includes('one-pager')) {
          await downloadPDF('preview-one-pager', 'One_Pager.pdf', 'a4');
        }
        if (selectedDocs.includes('business-plan')) {
          await downloadPDF('preview-business-plan', 'Business_Plan.pdf', 'a4');
        }
        if (selectedDocs.includes('financial-projection')) {
          await downloadPDF('preview-financial-projection', 'Financial_Projection.pdf', 'a4');
        }

        setTimeout(() => {
          setAlertModal({ isOpen: true, message: `All documents downloaded!` });
          setStep(1);
          setGeneratedContent(null);
          setSelectedDocs([]);
        }, 1500);
      } else {
        const res = await api.post('/api/toolbox/purchase', {
          amount: cost,
          item: `Document Builder: ${type}`,
          coupon: couponCode
        });
        
        if (res.newBalance !== undefined) {
          window.dispatchEvent(new CustomEvent('refresh-wallet'));
        }
        
        setAlertModal({ isOpen: true, message: 'Document generated successfully! Downloading...' });
        
        if (type === 'pitch-deck') {
          await downloadPDF('preview-pitch-deck', 'Pitch_Deck.pdf', 'landscape');
        } else if (type === 'one-pager') {
          await downloadPDF('preview-one-pager', 'One_Pager.pdf', 'a4');
        } else if (type === 'business-plan') {
          await downloadPDF('preview-business-plan', 'Business_Plan.pdf', 'a4');
        } else if (type === 'financial-projection') {
          await downloadPDF('preview-financial-projection', 'Financial_Projection.pdf', 'a4');
        }

        setTimeout(() => {
           setAlertModal({ isOpen: true, message: `Your ${type.replace('-', ' ')} is ready!` });
        }, 1500);
      }
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      setAlertModal({ isOpen: true, message: err.message || 'Insufficient balance. Please top up your wallet.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const fetchServices = async () => {
    const data = await api.get('/api/services');
    setServices(data);
  };

  const fetchCompanies = async (id: number) => {
    const url = selectedCountry 
      ? `/api/companies?serviceId=${id}&country=${encodeURIComponent(selectedCountry)}`
      : `/api/companies?serviceId=${id}`;
    const data = await api.get(url);
    setCompanies(data);
  };

  const fetchProviders = async () => {
    if (user.role === 'SOI Staff') {
      const data = await api.get('/api/service-providers');
      setAvailableProviders(data);
    }
  };

  const fetchDocuments = async () => {
    const data = await api.get('/api/toolbox-documents');
    setDocuments(data);
  };

  useEffect(() => { 
    fetchServices(); 
    fetchDocuments();
    if (user.role === 'SOI Staff') fetchProviders();
  }, []);

  useEffect(() => {
    if (selectedService && selectedCountry) {
      fetchCompanies(selectedService);
    }
  }, [selectedCountry]);

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingService) {
      await api.put(`/api/services/${editingService.id}`, { name: newService.name });
      setEditingService(null);
    } else {
      await api.post('/api/services', newService);
    }
    setIsAdding(false);
    setNewService({ name: '' });
    fetchServices();
  };

  const handleDeleteService = (id: number) => {
    toast('Are you sure you want to delete this category? All service providers in it will also be deleted.', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/services/${id}`);
          if (selectedService === id) {
            setSelectedService(null);
            setCompanies([]);
          }
          fetchServices();
        }
      }
    });
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;
    
    const payload = { 
      ...newCompany, 
      serviceId: selectedService,
      providerId: newCompany.providerId ? parseInt(newCompany.providerId) : undefined
    };

    if (editingCompany) {
      await api.put(`/api/companies/${editingCompany.id}`, payload);
      setEditingCompany(null);
    } else {
      await api.post('/api/companies', payload);
    }
    
    setIsAddingCompany(false);
    setNewCompany({ name: '', description: '', providerId: '', price: 0, thumbnail: '', country: '' });
    if (selectedService) fetchCompanies(selectedService);
  };

  const handleDeleteCompany = (id: number) => {
    toast('Are you sure you want to delete this service provider?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/companies/${id}`);
          if (selectedService) fetchCompanies(selectedService);
        }
      }
    });
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/toolbox-documents', newDoc);
    setIsAddingDoc(false);
    setNewDoc({ title: '', description: '', documentUrl: '' });
    fetchDocuments();
  };

  const handleDeleteDocument = (id: number) => {
    toast('Are you sure you want to delete this document?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/toolbox-documents/${id}`);
          fetchDocuments();
        }
      }
    });
  };

  const handleCompanyThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCompanyThumb(true);
    const data = new FormData();
    data.append('file', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });
      const result = await res.json();
      if (result.url) setNewCompany({ ...newCompany, thumbnail: result.url } as any);
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Upload failed', err);
    } finally {
      setIsUploadingCompanyThumb(false);
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingDoc(true);
    const data = new FormData();
    data.append('file', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });
      const result = await res.json();
      if (result.url) setNewDoc({ ...newDoc, documentUrl: result.url });
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Upload failed', err);
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const handleInquireClick = async (company: Company) => {
    setRequestingService(company);
    setSelectedProviderServices([]);
    if (company.providerId) {
      try {
        const services = await api.get(`/api/provider-services/${company.providerId}`);
        setProviderServices(services);
      } catch (err) {
        console.error("Failed to fetch provider services", err);
      }
    }
  };

  const handleRequestService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestingService || !requestingService.providerId) return;
    
    if (selectedProviderServices.length > 0) {
      // Purchase selected services
      try {
        const res = await api.post(`/api/companies/${requestingService.id}/inquire`, {
          serviceIds: selectedProviderServices
        });
        window.dispatchEvent(new CustomEvent('refresh-wallet'));
        toast.success(`Successfully purchased services for $${res.totalCost}!`);
        setRequestingService(null);
        setSelectedProviderServices([]);
        setRequestMessage('');
      } catch (err: any) {
        toast.error(err.message || 'Failed to purchase services. Check your wallet balance.');
      }
    } else {
      // Just send a message
      await api.post('/api/service-requests', {
        providerId: requestingService.providerId,
        serviceName: requestingService.name,
        message: requestMessage
      });
      setRequestingService(null);
      setRequestMessage('');
      toast.success('Request sent successfully!');
    }
  };

  const handlePurchase = (company: Company) => {
    if (!company.providerId) return;
    toast(`Purchase ${company.name} for $${company.price}?`, {
      action: {
        label: 'Purchase',
        onClick: async () => {
          try {
            const res = await api.post('/api/wallet/purchase', {
              providerId: company.providerId,
              amount: company.price,
              serviceName: company.name
            });
            if (res.newBalance !== undefined) {
              window.dispatchEvent(new CustomEvent('refresh-wallet'));
            }
            toast.success('Purchase successful!');
          } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
            toast.error(err.message || 'Purchase failed. Check your balance.');
          }
        }
      }
    });
  };

  const renderContent = (content: any): React.ReactNode => {
    if (typeof content === 'string') return content;
    if (typeof content === 'number') return content.toString();
    if (Array.isArray(content)) {
      return (
        <ul className="list-disc pl-4 space-y-1">
          {content.map((item, i) => (
            <li key={i}>{renderContent(item)}</li>
          ))}
        </ul>
      );
    }
    if (typeof content === 'object' && content !== null) {
      if (content.title && content.content) {
        return (
          <div className="mb-2">
            <strong>{content.title}</strong>
            <div className="mt-1">{renderContent(content.content)}</div>
          </div>
        );
      }
      return Object.entries(content).map(([k, v], i) => (
        <div key={i} className="mb-2">
          <strong>{k}:</strong> {renderContent(v)}
        </div>
      ));
    }
    return '';
  };

  if (showLanding) {
    return (
      <div className="space-y-8 pb-12 animate-in fade-in duration-1000">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 text-white shadow-2xl border border-slate-800">
          {/* Abstract Background Elements */}
          <div className="absolute top-0 right-0 -mt-32 -mr-32 w-[40rem] h-[40rem] bg-gradient-to-br from-brand-primary/30 to-purple-500/30 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -mb-32 -ml-32 w-[30rem] h-[30rem] bg-gradient-to-tr from-blue-500/20 to-emerald-500/20 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative z-10 p-12 md:p-20 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8">
                <span className="text-sm font-bold tracking-wide text-slate-300 uppercase">Introducing The Toolbox</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                Your ultimate <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">growth</span> engine.
              </h1>
              <p className="text-xl text-slate-400 mb-10 leading-relaxed max-w-xl">
                Access AI-powered document generation, a curated marketplace of vetted service providers, and a comprehensive library of essential startup resources.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={() => setShowLanding(false)}
                  className="bg-brand-primary text-slate-900 hover:bg-brand-secondary px-8 py-4 rounded-2xl font-bold text-lg shadow-[0_0_40px_-10px_rgba(var(--brand-primary),0.5)] transition-all hover:scale-105 flex items-center gap-2"
                >
                  Enter the Toolbox
                  <ArrowRight size={20} />
                </Button>
              </div>
            </div>
            
            {/* Hero Visual */}
            <div className="hidden lg:block relative w-full max-w-md">
              <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/20 to-purple-500/20 rounded-[2rem] blur-2xl transform rotate-6"></div>
              <div className="relative bg-slate-800/50 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] shadow-2xl transform -rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="flex items-center gap-4 mb-6 border-b border-white/10 pb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-primary to-purple-500 flex items-center justify-center">
                    <Wand2 size={24} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">Douzan AI</h4>
                    <p className="text-xs text-slate-400">Generating Pitch Deck...</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="h-2 bg-white/10 rounded-full w-3/4"></div>
                  <div className="h-2 bg-white/10 rounded-full w-full"></div>
                  <div className="h-2 bg-white/10 rounded-full w-5/6"></div>
                  <div className="h-2 bg-white/10 rounded-full w-4/5"></div>
                  <div className="h-2 bg-white/10 rounded-full w-2/3"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bento Grid Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1: Large */}
          <Card className="md:col-span-2 p-10 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all group overflow-hidden relative cursor-pointer" onClick={() => { setActiveTab('douzan'); setShowLanding(false); }}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 dark:bg-brand-primary/10 rounded-full blur-3xl -mr-20 -mt-20 transition-transform group-hover:scale-150 duration-700"></div>
            <div className="relative z-10 h-full flex flex-col justify-between">
              <div>
                <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mb-8 group-hover:scale-110 transition-transform duration-500 shadow-sm">
                  <Wand2 size={32} />
                </div>
                <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">Douzan AI</h3>
                <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
                  Generate investor-ready pitch decks, business plans, and financial projections in minutes using our proprietary AI engine tailored for startups.
                </p>
              </div>
              <div className="mt-8 flex items-center text-brand-primary font-bold group-hover:gap-2 transition-all">
                Try Douzan AI <ArrowRight size={20} className="ml-2" />
              </div>
            </div>
          </Card>

          {/* Feature 2: Tall */}
          <Card className="p-10 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all group overflow-hidden relative cursor-pointer" onClick={() => { setActiveTab('services'); setShowLanding(false); }}>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/5 dark:bg-purple-500/10 rounded-full blur-3xl -ml-10 -mb-10 transition-transform group-hover:scale-150 duration-700"></div>
            <div className="relative z-10 h-full flex flex-col">
              <div className="w-16 h-16 bg-purple-50 dark:bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-500 mb-8 group-hover:scale-110 transition-transform duration-500 shadow-sm">
                <Briefcase size={32} />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">Service Marketplace</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed flex-grow">
                Connect with vetted regional service providers for legal, marketing, technical, and operational needs.
              </p>
              <div className="mt-8 flex items-center text-purple-500 font-bold group-hover:gap-2 transition-all">
                Explore Services <ArrowRight size={20} className="ml-2" />
              </div>
            </div>
          </Card>

          {/* Feature 3: Wide */}
          <Card className="md:col-span-3 p-10 border-none shadow-xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all group overflow-hidden relative cursor-pointer" onClick={() => { setActiveTab('documents'); setShowLanding(false); }}>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl transition-transform group-hover:scale-110 duration-700"></div>
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-500/10 rounded-3xl flex items-center justify-center text-emerald-500 shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-sm">
                <FileText size={40} />
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-3 tracking-tight">Document Library</h3>
                <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  Access a curated repository of essential legal templates, guides, frameworks, and business documents to ensure your startup is built on a solid foundation.
                </p>
                <div className="mt-4 flex items-center text-emerald-500 font-bold group-hover:gap-2 transition-all">
                  Browse Library <ArrowRight size={20} className="ml-2" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Toolbox</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Professional tools and services to help your business grow.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl">
            <button 
              onClick={() => {
                if (!isPremium) {
                  setIsSubscriptionModalOpen(true);
                  return;
                }
                setActiveTab('douzan');
              }}
              className={cn(
                "px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                activeTab === 'douzan' 
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" 
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              {!isPremium && <Lock size={14} />}
              Douzan Tools
            </button>
            <button 
              onClick={() => setActiveTab('services')}
              className={cn(
                "px-6 py-2.5 rounded-lg text-sm font-bold transition-all",
                activeTab === 'services' 
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" 
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              Services Marketplace
            </button>
            <button 
              onClick={() => setActiveTab('documents')}
              className={cn(
                "px-6 py-2.5 rounded-lg text-sm font-bold transition-all",
                activeTab === 'documents' 
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" 
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              Document Library
            </button>
          </div>

          {user.role === 'SOI Staff' && activeTab === 'services' && (
            <Button onClick={() => { setEditingService(null); setNewService({ name: '' }); setIsAdding(true); }} className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm">
              <Plus size={18} />
              Add Category
            </Button>
          )}
          {user.role === 'SOI Staff' && activeTab === 'documents' && (
            <Button onClick={() => setIsAddingDoc(true)} className="flex items-center gap-2 rounded-xl px-6 py-3 text-sm">
              <Plus size={18} />
              Add Document
            </Button>
          )}
        </div>
      </div>

      {activeTab === 'douzan' ? (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Wizard Progress */}
          <div className="flex items-center justify-between max-w-3xl mx-auto mb-12 relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 dark:bg-slate-800 -z-10"></div>
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all border-4",
                step >= s 
                  ? "bg-brand-primary border-brand-primary text-slate-900" 
                  : "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border-slate-200 dark:border-slate-700 text-slate-400"
              )}>
                {s}
              </div>
            ))}
          </div>

          {step === 1 && (
            <Card className="max-w-4xl mx-auto p-10 rounded-[2.5rem] border-none shadow-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold">Step 1: Startup Profile</h2>
                <div className="flex gap-2">
                  {['basics', 'problem', 'market', 'financials', 'team'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setProfileTab(t)}
                      className={cn(
                        "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
                        profileTab === t 
                          ? "bg-brand-primary text-slate-900 shadow-md" 
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-8 min-h-[400px]">
                {profileTab === 'basics' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Startup Name" placeholder="What's your company called?" value={startupData.name} onChange={(e: any) => setStartupData({...startupData, name: e.target.value})} />
                      <Input label="Tagline" placeholder="Your startup in one punchy sentence" value={startupData.tagline} onChange={(e: any) => setStartupData({...startupData, tagline: e.target.value})} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-500 ml-1">Elevator Pitch</label>
                      <textarea 
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-24 focus:ring-2 ring-brand-primary/20 transition-all" 
                        placeholder="Describe your startup as if you were in an elevator with an investor..."
                        value={startupData.description} 
                        onChange={(e) => setStartupData({...startupData, description: e.target.value})} 
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 ml-1">Mission Statement</label>
                        <textarea 
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-20 focus:ring-2 ring-brand-primary/20 transition-all" 
                          placeholder="Why does your company exist beyond making money?"
                          value={startupData.mission} 
                          onChange={(e) => setStartupData({...startupData, mission: e.target.value})} 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 ml-1">Vision Statement</label>
                        <textarea 
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-20 focus:ring-2 ring-brand-primary/20 transition-all" 
                          placeholder="Where do you see the company in 5-10 years?"
                          value={startupData.vision} 
                          onChange={(e) => setStartupData({...startupData, vision: e.target.value})} 
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {profileTab === 'problem' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 ml-1">The Problem (Pain Points)</label>
                        <textarea 
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-32 focus:ring-2 ring-brand-primary/20 transition-all" 
                          placeholder="What specific, deep pain are your customers feeling? Why is the current way of doing things broken?"
                          value={startupData.problem} 
                          onChange={(e) => setStartupData({...startupData, problem: e.target.value})} 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 ml-1">The Solution (Your Innovation)</label>
                        <textarea 
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-32 focus:ring-2 ring-brand-primary/20 transition-all" 
                          placeholder="How exactly do you solve this pain? What is your 'secret sauce' or unique approach?"
                          value={startupData.solution} 
                          onChange={(e) => setStartupData({...startupData, solution: e.target.value})} 
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-500 ml-1">Unique Value Proposition</label>
                      <textarea 
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-20 focus:ring-2 ring-brand-primary/20 transition-all" 
                        value={startupData.uniqueValueProposition} 
                        onChange={(e) => setStartupData({...startupData, uniqueValueProposition: e.target.value})} 
                        placeholder="In one sentence, why should a customer choose you over everyone else?" 
                      />
                    </div>
                  </motion.div>
                )}

                {profileTab === 'market' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Ideal Customer Profile" placeholder="Who is your perfect first customer?" value={startupData.targetAudience} onChange={(e: any) => setStartupData({...startupData, targetAudience: e.target.value})} />
                      <Input label="Market Opportunity (TAM/SAM/SOM)" placeholder="e.g. $10B Total, $500M Serviceable" value={startupData.marketSize} onChange={(e: any) => setStartupData({...startupData, marketSize: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Competitive Landscape" placeholder="Who are the main players you're up against?" value={startupData.competitors} onChange={(e: any) => setStartupData({...startupData, competitors: e.target.value})} />
                      <Input label="Go-to-Market Strategy" placeholder="How will you get your first 1,000 users?" value={startupData.marketingStrategy} onChange={(e: any) => setStartupData({...startupData, marketingStrategy: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Acquisition Channels" value={startupData.customerAcquisitionChannels} onChange={(e: any) => setStartupData({...startupData, customerAcquisitionChannels: e.target.value})} placeholder="e.g. LinkedIn Ads, Direct Sales, Viral Loops" />
                      <Input label="Strategic Partnerships" value={startupData.partnerships} onChange={(e: any) => setStartupData({...startupData, partnerships: e.target.value})} placeholder="Who can help you scale faster?" />
                    </div>
                  </motion.div>
                )}

                {profileTab === 'financials' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Business Model" placeholder="How do you make money? (SaaS, Marketplace, etc.)" value={startupData.businessModel} onChange={(e: any) => setStartupData({...startupData, businessModel: e.target.value})} />
                      <Input label="Revenue Streams" placeholder="List your primary sources of income" value={startupData.revenueStreams} onChange={(e: any) => setStartupData({...startupData, revenueStreams: e.target.value})} />
                    </div>
                    
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl space-y-4">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">3-Year Projections</h4>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400">Year 1 Revenue</label>
                          <Input placeholder="$" value={startupData.projectedRevenueY1} onChange={(e: any) => setStartupData({...startupData, projectedRevenueY1: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400">Year 2 Revenue</label>
                          <Input placeholder="$" value={startupData.projectedRevenueY2} onChange={(e: any) => setStartupData({...startupData, projectedRevenueY2: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400">Year 3 Revenue</label>
                          <Input placeholder="$" value={startupData.projectedRevenueY3} onChange={(e: any) => setStartupData({...startupData, projectedRevenueY3: e.target.value})} />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400">Year 1 Expenses</label>
                          <Input placeholder="$" value={startupData.projectedExpensesY1} onChange={(e: any) => setStartupData({...startupData, projectedExpensesY1: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400">Year 2 Expenses</label>
                          <Input placeholder="$" value={startupData.projectedExpensesY2} onChange={(e: any) => setStartupData({...startupData, projectedExpensesY2: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold uppercase text-slate-400">Year 3 Expenses</label>
                          <Input placeholder="$" value={startupData.projectedExpensesY3} onChange={(e: any) => setStartupData({...startupData, projectedExpensesY3: e.target.value})} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Funding Ask ($)" placeholder="How much are you looking to raise?" value={startupData.fundingAsk} onChange={(e: any) => setStartupData({...startupData, fundingAsk: e.target.value})} />
                      <Input label="Use of Funds" placeholder="Where will the investment go? (Hiring, R&D, etc.)" value={startupData.useOfFunds} onChange={(e: any) => setStartupData({...startupData, useOfFunds: e.target.value})} />
                    </div>
                    <Input label="Break-Even Point" placeholder="When do you expect to become profitable?" value={startupData.breakEvenPoint} onChange={(e: any) => setStartupData({...startupData, breakEvenPoint: e.target.value})} />
                  </motion.div>
                )}

                {profileTab === 'team' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 ml-1">Team Superpowers</label>
                        <textarea 
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-24 focus:ring-2 ring-brand-primary/20 transition-all" 
                          placeholder="What makes your team uniquely qualified to win? Past exits? Domain expertise?"
                          value={startupData.teamHighlights} 
                          onChange={(e) => setStartupData({...startupData, teamHighlights: e.target.value})} 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-500 ml-1">Key Milestones</label>
                        <textarea 
                          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-24 focus:ring-2 ring-brand-primary/20 transition-all" 
                          placeholder="What have you achieved so far? What are the next big goals?"
                          value={startupData.milestones} 
                          onChange={(e) => setStartupData({...startupData, milestones: e.target.value})} 
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Advisors & Stakeholders" placeholder="Who is backing you?" value={startupData.stakeholders} onChange={(e: any) => setStartupData({...startupData, stakeholders: e.target.value})} />
                      <Input label="Exit Strategy" placeholder="What's the end game? (Acquisition, IPO)" value={startupData.exitStrategy} onChange={(e: any) => setStartupData({...startupData, exitStrategy: e.target.value})} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-500 ml-1">Risks & Mitigation</label>
                      <textarea 
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-20 focus:ring-2 ring-brand-primary/20 transition-all" 
                        value={startupData.risksAndMitigation} 
                        onChange={(e) => setStartupData({...startupData, risksAndMitigation: e.target.value})} 
                        placeholder="What keeps you up at night? How are you preparing for it?" 
                      />
                    </div>
                  </motion.div>
                )}
              </div>
              
              <div className="flex justify-between pt-10 border-t border-slate-100 dark:border-slate-800 mt-10">
                <div className="flex gap-2">
                   {profileTab !== 'basics' && (
                     <Button variant="ghost" onClick={() => {
                       const tabs = ['basics', 'problem', 'market', 'financials', 'team'];
                       const idx = tabs.indexOf(profileTab);
                       setProfileTab(tabs[idx-1]);
                     }}>Previous Section</Button>
                   )}
                </div>
                <div className="flex gap-3">
                  {profileTab !== 'team' ? (
                    <Button onClick={() => {
                      if (!validateProfileTab(profileTab)) return;
                      const tabs = ['basics', 'problem', 'market', 'financials', 'team'];
                      const idx = tabs.indexOf(profileTab);
                      setProfileTab(tabs[idx+1]);
                    }} className="px-8 py-3 rounded-xl">Next Section</Button>
                  ) : (
                    <Button onClick={() => {
                      if (!validateProfileTab(profileTab)) return;
                      setStep(2);
                    }} className="px-8 py-3 rounded-xl">Next: Design & Branding</Button>
                  )}
                </div>
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card className="max-w-3xl mx-auto p-10 rounded-[2.5rem] border-none shadow-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
              <h2 className="text-2xl font-bold mb-6">Step 2: Design & Branding</h2>
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="font-bold text-sm">Primary Color</label>
                    <div className="flex gap-3 flex-wrap">
                      {['#D0F532', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#06B6D4', '#84CC16'].map(c => (
                        <button 
                          key={c} 
                          onClick={() => setDesignConfig({...designConfig, primaryColor: c})}
                          className={cn("w-10 h-10 rounded-full border-2 transition-all", designConfig.primaryColor === c ? "border-slate-900 dark:border-white scale-110" : "border-transparent")}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="font-bold text-sm">Theme Style</label>
                    <div className="flex gap-3">
                      {['Modern', 'Classic', 'Minimal'].map(t => (
                        <button 
                          key={t}
                          onClick={() => setDesignConfig({...designConfig, theme: t})}
                          className={cn(
                            "px-4 py-2 rounded-xl text-sm font-bold border-2 transition-all",
                            designConfig.theme === t 
                              ? "border-brand-primary bg-brand-primary/10 text-brand-primary" 
                              : "border-slate-100 dark:border-slate-800 text-slate-500"
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="font-bold text-sm">Typography</label>
                    <select 
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                      value={designConfig.font}
                      onChange={(e) => setDesignConfig({...designConfig, font: e.target.value})}
                    >
                      <option value="Inter">Inter (Clean Sans)</option>
                      <option value="Roboto">Roboto (Modern)</option>
                      <option value="Merriweather">Merriweather (Serif)</option>
                      <option value="Poppins">Poppins (Geometric)</option>
                      <option value="Playfair Display">Playfair Display (Elegant)</option>
                      <option value="Montserrat">Montserrat (Bold Sans)</option>
                      <option value="Lora">Lora (Contemporary Serif)</option>
                      <option value="Open Sans">Open Sans (Friendly)</option>
                      <option value="Oswald">Oswald (Condensed)</option>
                      <option value="Nunito">Nunito (Rounded)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-4">
                    <label className="font-bold text-sm">Logo <span className="text-red-500">*</span></label>
                    <Input label="Logo URL" placeholder="https://..." value={designConfig.logoUrl} onChange={(e: any) => setDesignConfig({...designConfig, logoUrl: e.target.value})} />
                    <div className="relative">
                      <div className="flex items-center gap-4 p-4 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                        <div className="w-12 h-12 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 rounded-lg flex items-center justify-center text-slate-400 shadow-sm">
                          {designConfig.logoUrl ? (
                            <img src={designConfig.logoUrl} className="w-8 h-8 object-contain" alt="Logo" />
                          ) : (
                            <ImageIcon size={24} />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-500 mb-1">Or upload image</p>
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-brand-primary/10 file:text-brand-primary hover:file:bg-brand-primary/20"
                          />
                        </div>
                        {isUploadingLogo && <div className="w-4 h-4 border-2 border-brand-primary border-t-transparent rounded-full animate-spin"></div>}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-6">
                  <Button variant="secondary" onClick={() => setStep(1)} className="px-8 py-3 rounded-xl">Back</Button>
                  <Button onClick={() => {
                    if (!designConfig.logoUrl) {
                      toast.error("Please upload or provide a URL for your startup logo before proceeding.");
                      return;
                    }
                    setStep(3);
                  }} className="px-8 py-3 rounded-xl">Next: Select Docs</Button>
                </div>
              </div>
            </Card>
          )}

          {step === 3 && (
            <Card className="max-w-3xl mx-auto p-10 rounded-[2.5rem] border-none shadow-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
              <h2 className="text-2xl font-bold mb-6">Step 3: Select Documents</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {[
                  { id: 'pitch-deck', name: 'Pitch Deck', icon: Presentation, price: 4 },
                  { id: 'one-pager', name: 'One Pager', icon: FileText, price: 4 },
                  { id: 'business-plan', name: 'Business Plan', icon: Briefcase, price: 4 },
                  { id: 'financial-projection', name: 'Financial Projection', icon: TrendingUp, price: 4 }
                ].map((doc) => (
                  <div 
                    key={doc.id}
                    onClick={() => toggleDocSelection(doc.id)}
                    className={cn(
                      "p-6 rounded-2xl border-2 cursor-pointer transition-all relative overflow-hidden",
                      selectedDocs.includes(doc.id) 
                        ? "border-brand-primary bg-brand-primary/5" 
                        : "border-slate-100 dark:border-slate-800 hover:border-slate-200"
                    )}
                  >
                    {selectedDocs.includes(doc.id) && (
                      <div className="absolute top-3 right-3 text-brand-primary">
                        <CheckCircle size={20} />
                      </div>
                    )}
                    <doc.icon size={32} className={cn("mb-4", selectedDocs.includes(doc.id) ? "text-brand-primary" : "text-slate-400")} />
                    <h3 className="font-bold text-lg mb-1">{doc.name}</h3>
                    <p className="text-slate-500 text-sm font-mono">${doc.price}.00</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-6">
                <Button variant="secondary" onClick={() => setStep(2)} className="px-8 py-3 rounded-xl">Back</Button>
                <Button 
                  onClick={handleGeneratePreviews} 
                  disabled={selectedDocs.length === 0 || isGenerating}
                  className="px-8 py-3 rounded-xl"
                >
                  {isGenerating ? 'Generating Previews...' : 'Next: Generate Previews'}
                </Button>
              </div>
            </Card>
          )}

          {step >= 4 && generatedContent && (
            <Card className="max-w-6xl mx-auto p-10 rounded-[2.5rem] border-none shadow-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
              <h2 className="text-2xl font-bold mb-6">Step 4: Document Previews</h2>
              <p className="text-slate-500 mb-8">Review your generated documents. Unlock to download high-quality PDFs.</p>
              
              <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
                {selectedDocs.map(doc => (
                  <button
                    key={doc}
                    onClick={() => {
                      // Logic to switch view if needed, for now just showing all stacked or use tabs
                      // But let's just render them all with headers
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-sm capitalize whitespace-nowrap"
                  >
                    {doc.replace('-', ' ')}
                  </button>
                ))}
              </div>

              <div className="space-y-12">
                {selectedDocs.includes('pitch-deck') && generatedContent['pitch-deck'] && (
                  <div className="space-y-4 relative">
                    <h3 className="text-xl font-bold capitalize">Pitch Deck Preview</h3>
                    <div className="relative overflow-hidden max-h-[600px] rounded-xl border border-slate-200 shadow-lg">
                      <div id="preview-pitch-deck" className="bg-white text-slate-900">
                        {/* Title Slide */}
                        <div className="aspect-video flex flex-col items-center justify-center text-center p-12 relative" style={{ backgroundColor: designConfig.primaryColor }}>
                          {designConfig.logoUrl && <img src={designConfig.logoUrl} className="h-24 mb-8 object-contain" />}
                          <h1 className="text-6xl font-extrabold mb-6" style={{ fontFamily: designConfig.font }}>{startupData.name}</h1>
                          <p className="text-3xl opacity-90 max-w-4xl mx-auto">{startupData.tagline}</p>
                        </div>
                        
                        {/* Content Slides */}
                        {generatedContent['pitch-deck'].map((slide: any, idx: number) => (
                          <div key={idx} className="aspect-video p-12 flex flex-col relative" style={{ pageBreakBefore: 'always' }}>
                            <div className="border-b-4 pb-6 mb-8" style={{ borderColor: designConfig.primaryColor }}>
                              <h2 className="text-5xl font-bold" style={{ fontFamily: designConfig.font }}>{slide.title}</h2>
                            </div>
                            <div className="flex-1 text-2xl leading-relaxed prose max-w-none">
                              {renderContent(slide.content)}
                            </div>
                            <div className="absolute bottom-8 left-12 right-12 flex justify-between items-center text-slate-400 text-lg border-t pt-4">
                              <span>{startupData.name}</span>
                              {designConfig.logoUrl && <img src={designConfig.logoUrl} className="h-8 object-contain opacity-50" />}
                              <span>{idx + 2}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Blur Overlay (Outside the PDF target) */}
                      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-white via-white/90 to-transparent backdrop-blur-[4px] z-10 flex items-end justify-center pb-12">
                        <div className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2">
                          <Lock size={18} />
                          <span>Unlock full Pitch Deck</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedDocs.includes('one-pager') && generatedContent['one-pager'] && (
                  <div className="space-y-4 relative">
                    <h3 className="text-xl font-bold capitalize">One Pager Preview</h3>
                    <div className="relative overflow-hidden max-h-[800px] rounded-xl border border-slate-200 shadow-lg">
                      <div id="preview-one-pager" className="w-full max-w-[210mm] aspect-[210/297] mx-auto bg-white text-slate-900 p-8 rounded-none relative text-xs">
                        <div className="flex justify-between items-start border-b-2 pb-4 mb-4" style={{ borderColor: designConfig.primaryColor }}>
                          <div>
                            <h1 className="text-2xl font-bold" style={{ color: designConfig.primaryColor, fontFamily: designConfig.font }}>{startupData.name}</h1>
                            <p className="text-slate-500">{startupData.tagline}</p>
                          </div>
                          {designConfig.logoUrl && <img src={designConfig.logoUrl} className="h-10 object-contain" />}
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-bold mb-1 uppercase text-[10px] text-slate-400">Problem</h4>
                            <div className="mb-4 prose prose-sm max-w-none">{renderContent(generatedContent['one-pager'].Problem || startupData.problem)}</div>
                            
                            <h4 className="font-bold mb-1 uppercase text-[10px] text-slate-400">Solution</h4>
                            <div className="mb-4 prose prose-sm max-w-none">{renderContent(generatedContent['one-pager'].Solution || startupData.solution)}</div>
                          </div>
                          <div>
                            <h4 className="font-bold mb-1 uppercase text-[10px] text-slate-400">Market</h4>
                            <div className="mb-4 prose prose-sm max-w-none">{renderContent(generatedContent['one-pager'].Market || startupData.marketSize)}</div>

                            <h4 className="font-bold mb-1 uppercase text-[10px] text-slate-400">Team</h4>
                            <div className="mb-4 prose prose-sm max-w-none">{renderContent(generatedContent['one-pager'].Team || startupData.teamHighlights)}</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Blur Overlay */}
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white via-white/90 to-transparent backdrop-blur-[4px] z-10 flex items-end justify-center pb-12">
                        <div className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2">
                          <Lock size={18} />
                          <span>Unlock full One Pager</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedDocs.includes('business-plan') && generatedContent['business-plan'] && (
                  <div className="space-y-4 relative">
                    <h3 className="text-xl font-bold capitalize">Business Plan Preview</h3>
                    <div className="relative overflow-hidden max-h-[800px] rounded-xl border border-slate-200 shadow-lg">
                      <div id="preview-business-plan" className="w-full max-w-[210mm] mx-auto bg-white text-slate-900 p-12 rounded-none relative text-sm">
                        <div className="text-center mb-12 mt-12">
                          {designConfig.logoUrl && <img src={designConfig.logoUrl} className="h-16 mx-auto mb-6 object-contain" />}
                          <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: designConfig.font }}>{startupData.name}</h1>
                          <h2 className="text-xl text-slate-500 uppercase tracking-widest">Business Plan</h2>
                          <div className="w-20 h-1 mx-auto mt-6" style={{ backgroundColor: designConfig.primaryColor }}></div>
                        </div>

                        <div className="space-y-8">
                          {Object.entries(generatedContent['business-plan']).map(([section, content]: [string, any], idx) => (
                            <div key={idx} className="space-y-4" style={{ pageBreakInside: 'avoid' }}>
                              <h3 className="font-bold text-xl border-b pb-2" style={{ borderColor: designConfig.primaryColor }}>{section}</h3>
                              <div className="text-justify prose prose-sm max-w-none">{renderContent(content)}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Blur Overlay */}
                      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-white via-white/90 to-transparent backdrop-blur-[4px] z-10 flex items-end justify-center pb-12">
                        <div className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2">
                          <Lock size={18} />
                          <span>Unlock full Business Plan</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedDocs.includes('financial-projection') && generatedContent['financial-projection'] && (
                  <div className="space-y-4 relative">
                    <h3 className="text-xl font-bold capitalize">Financial Projection Preview</h3>
                    <div className="relative overflow-hidden max-h-[800px] rounded-xl border border-slate-200 shadow-lg">
                      <div id="preview-financial-projection" className="w-full max-w-[210mm] mx-auto bg-white text-slate-900 p-10 rounded-none relative text-xs">
                        <div className="flex justify-between items-center mb-8 border-b pb-4">
                          <div>
                            <h1 className="text-2xl font-bold" style={{ color: designConfig.primaryColor, fontFamily: designConfig.font }}>Financial Projections</h1>
                            <p className="text-slate-500">{startupData.name} • 3-Year Forecast</p>
                          </div>
                          {designConfig.logoUrl && <img src={designConfig.logoUrl} className="h-10 object-contain" />}
                        </div>

                        <div className="space-y-8">
                          {Object.entries(generatedContent['financial-projection']).map(([section, content]: [string, any], idx) => (
                            <div key={idx} className="space-y-4" style={{ pageBreakInside: 'avoid' }}>
                              <h3 className="font-bold text-lg border-b pb-2" style={{ borderColor: designConfig.primaryColor }}>{section}</h3>
                              <div className="prose prose-sm max-w-none">{renderContent(content)}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Blur Overlay */}
                      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-white via-white/90 to-transparent backdrop-blur-[4px] z-10 flex items-end justify-center pb-12">
                        <div className="bg-slate-900 text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center gap-2">
                          <Lock size={18} />
                          <span>Unlock full Financial Projection</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-8 border-t border-slate-100 dark:border-slate-800 mt-8">
                <Button variant="secondary" onClick={() => setStep(3)} className="px-8 py-3 rounded-xl">Back</Button>
                <Button onClick={() => setStep(5)} className="px-8 py-3 rounded-xl">Next: Unlock & Download</Button>
              </div>
            </Card>
          )}

          {step === 5 && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <Card className="w-full max-w-xl p-10 rounded-[2.5rem] border-none shadow-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CreditCard size={32} />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Order Summary</h2>
                  <p className="text-slate-500">Review your order before purchasing</p>
                </div>

                <div className="space-y-4 mb-8 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl">
                  {selectedDocs.map(docId => (
                    <div key={docId} className="flex justify-between items-center">
                      <span className="font-medium capitalize">{docId.replace('-', ' ')}</span>
                      <span className="font-mono font-bold">$4.00</span>
                    </div>
                  ))}
                  <div className="h-px bg-slate-200 dark:bg-slate-700 my-2"></div>
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span>${(selectedDocs.length * 4).toFixed(2)}</span>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Have a coupon code?</label>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
                      placeholder="Enter code here"
                    />
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button variant="secondary" onClick={() => setStep(4)} className="px-8 py-3 rounded-xl">Back</Button>
                  <Button 
                    onClick={handlePurchaseDocs} 
                    disabled={isGenerating}
                    className="px-8 py-3 rounded-xl flex-1 ml-4 shadow-lg shadow-brand-primary/20"
                  >
                    {isGenerating ? 'Processing...' : (couponCode ? 'Apply Coupon & Download' : `Pay $${selectedDocs.length * 4} & Download`)}
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </div>
      ) : activeTab === 'documents' ? (
        <div className="space-y-8">
          {isAddingDoc && (
            <Card className="p-8 border-none shadow-xl rounded-[2rem] bg-slate-50 dark:bg-slate-800/50">
              <form onSubmit={handleAddDocument} className="space-y-6">
                <Input label="Document Title" value={newDoc.title} onChange={(e: any) => setNewDoc({ ...newDoc, title: e.target.value })} required />
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">Description</label>
                  <RichTextEditor value={newDoc.description} onChange={(val) => setNewDoc({ ...newDoc, description: val })} />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Document File (URL or Upload)</label>
                  <div className="flex gap-2">
                    <Input placeholder="Document URL" value={newDoc.documentUrl} onChange={(e: any) => setNewDoc({ ...newDoc, documentUrl: e.target.value })} className="flex-1" required />
                    <div className="relative">
                      <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.doc,.docx" onChange={handleDocUpload} disabled={isUploadingDoc} />
                      <Button type="button" variant="secondary" disabled={isUploadingDoc}>{isUploadingDoc ? '...' : 'Upload'}</Button>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="ghost" className="rounded-xl" onClick={() => setIsAddingDoc(false)}>Cancel</Button>
                  <Button type="submit" className="rounded-xl px-8">Add Document</Button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map(doc => (
              <Card key={doc.id} className="p-6 border-none shadow-lg rounded-[2rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 flex flex-col h-full">
                <div className="flex-1">
                  <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary mb-4">
                    <FileText size={24} />
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{doc.title}</h4>
                  <div className="text-slate-500 dark:text-slate-400 text-sm mb-6 prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: doc.description }} />
                </div>
                <div className="flex gap-2 mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button 
                    variant="outline" 
                    className="flex-1 rounded-xl"
                    onClick={() => window.open(doc.documentUrl, '_blank')}
                  >
                    <ExternalLink size={16} className="mr-2" />
                    View
                  </Button>
                  <Button 
                    variant="secondary" 
                    className="flex-1 rounded-xl"
                    onClick={() => downloadFile(doc.documentUrl, doc.title)}
                  >
                    <Download size={16} className="mr-2" />
                    Download
                  </Button>
                  {user.role === 'SOI Staff' && (
                    <Button variant="secondary" className="px-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleDeleteDocument(doc.id)}>
                      <Trash2 size={16} />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
            {documents.length === 0 && !isAddingDoc && (
              <div className="col-span-full text-center py-24 bg-slate-50/50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-6">
                  <FileText size={32} />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No documents available yet.</p>
              </div>
            )}
          </div>
        </div>
      ) : !selectedCountry ? (
        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-brand-primary/10 rounded-[2.5rem] flex items-center justify-center text-brand-primary mx-auto mb-6 shadow-xl shadow-brand-primary/5">
              <Globe size={40} className="animate-pulse" />
            </div>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Select Your Marketplace</h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto">Choose a country to browse local service providers and specialized business solutions tailored for your region.</p>
          </div>

          <div className="mb-8 max-w-md mx-auto relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Search size={20} />
            </div>
            <input 
              type="text"
              placeholder="Search countries..."
              className="w-full pl-12 pr-4 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
            />
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto p-4 custom-scrollbar bg-slate-50/50 dark:bg-slate-800/30 rounded-[3rem] border border-slate-100 dark:border-slate-800">
            {COUNTRIES.filter(c => c.toLowerCase().includes(countrySearch.toLowerCase())).map(country => (
              <button
                key={country}
                onClick={() => setSelectedCountry(country)}
                className="group p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-3xl hover:border-brand-primary hover:shadow-2xl hover:shadow-brand-primary/10 transition-all duration-300 text-left flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-brand-primary group-hover:text-slate-900 transition-colors">
                  <MapPin size={20} />
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-brand-primary transition-colors">{country}</span>
              </button>
            ))}
            {COUNTRIES.filter(c => c.toLowerCase().includes(countrySearch.toLowerCase())).length === 0 && (
              <div className="col-span-full py-24 text-center">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-4">
                  <Search size={32} />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No countries found matching "{countrySearch}"</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in duration-500">
          <div className="flex items-center justify-between mb-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center text-brand-primary">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Browsing Marketplace</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedCountry}</h3>
              </div>
            </div>
            <Button variant="secondary" className="text-xs py-2 px-4 rounded-xl" onClick={() => { setSelectedCountry(null); setSelectedService(null); setCompanies([]); }}>
              Change Country
            </Button>
          </div>

          {isAdding && (
            <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
              <form onSubmit={handleAddService} className="space-y-6">
                <Input label="Category Name" placeholder="e.g. Legal, Marketing, Cloud Services" value={newService.name} onChange={(e: any) => setNewService({ name: e.target.value })} required />
                <div className="flex justify-end gap-3">
                  <Button variant="secondary" className="rounded-xl px-6" onClick={() => setIsAdding(false)}>Cancel</Button>
                  <Button type="submit" className="rounded-xl px-8">Add Category</Button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <LayoutGrid size={18} className="text-slate-400" />
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Categories</h3>
              </div>
              <div className="space-y-3">
                {services.map(s => (
                  <div key={s.id} className="flex items-center gap-2">
                    <button 
                      onClick={() => { setSelectedService(s.id); fetchCompanies(s.id); }}
                      className={cn(
                        "flex-1 text-left px-6 py-5 rounded-[1.5rem] text-sm font-bold transition-all flex items-center justify-between group",
                        selectedService === s.id 
                          ? "bg-brand-primary text-slate-900 shadow-xl shadow-brand-primary/20" 
                          : "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-brand-primary/30 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      )}
                    >
                      {s.name}
                      <ChevronRight size={18} className={cn("transition-transform", selectedService === s.id ? "translate-x-1" : "group-hover:translate-x-1")} />
                    </button>
                    {user.role === 'SOI Staff' && (
                      <div className="flex flex-col gap-1">
                        <button onClick={() => { setEditingService(s); setNewService({ name: s.name }); setIsAdding(true); }} className="p-2 text-slate-400 hover:text-brand-primary bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-lg shadow-sm">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => handleDeleteService(s.id)} className="p-2 text-slate-400 hover:text-red-500 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 rounded-lg shadow-sm">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase size={18} className="text-slate-400" />
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Service Providers</h3>
                </div>
                {selectedService && user.role === 'SOI Staff' && (
                  <Button variant="secondary" className="text-xs py-2 px-4 rounded-xl flex items-center gap-2 border-slate-200" onClick={() => setIsAddingCompany(true)}>
                    <Plus size={16} /> Add Provider
                  </Button>
                )}
              </div>

              {isAddingCompany && (
                <Card className="p-8 border-none shadow-xl rounded-[2rem] bg-slate-50 dark:bg-slate-800/50">
                  <form onSubmit={handleAddCompany} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Input label="Provider Name" value={newCompany.name} onChange={(e: any) => setNewCompany({ ...newCompany, name: e.target.value })} required />
                      <Input label="Price ($)" type="number" value={(newCompany as any).price || ''} onChange={(e: any) => setNewCompany({ ...newCompany, price: parseFloat(e.target.value) } as any)} required />
                      <Select 
                        label="Link to User Account"
                        options={[
                          { value: '', label: 'None (External Provider)' },
                          ...availableProviders.map(p => ({ value: p.id.toString(), label: `${p.name} (${p.email})` }))
                        ]}
                        value={newCompany.providerId}
                        onChange={(e: any) => setNewCompany({ ...newCompany, providerId: e.target.value })}
                      />
                      <Select 
                        label="Country"
                        options={[
                          { value: '', label: 'Select Country' },
                          ...COUNTRIES.map(c => ({ value: c, label: c }))
                        ]}
                        value={newCompany.country}
                        onChange={(e: any) => setNewCompany({ ...newCompany, country: e.target.value })}
                        required
                      />
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Thumbnail (URL or Upload)</label>
                        <div className="flex gap-2">
                          <Input placeholder="Image URL" value={newCompany.thumbnail || ''} onChange={(e: any) => setNewCompany({ ...newCompany, thumbnail: e.target.value } as any)} className="flex-1" />
                          <div className="relative">
                            <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={handleCompanyThumbnailUpload} disabled={isUploadingCompanyThumb} />
                            <Button type="button" variant="secondary" disabled={isUploadingCompanyThumb}>{isUploadingCompanyThumb ? '...' : 'Upload'}</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Input label="Description" placeholder="What services do they offer?" value={newCompany.description} onChange={(e: any) => setNewCompany({ ...newCompany, description: e.target.value })} required />
                    <div className="flex justify-end gap-3">
                      <Button variant="ghost" className="rounded-xl" onClick={() => setIsAddingCompany(false)}>Cancel</Button>
                      <Button type="submit" className="rounded-xl px-8">{editingCompany ? 'Update Provider' : 'Add Provider'}</Button>
                    </div>
                  </form>
                </Card>
              )}

              {requestingService && (
                <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border-2 border-brand-primary/20 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                      <MessageSquare size={24} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Request Service</h3>
                      <p className="text-slate-500 font-medium">Sending to {requestingService.name}</p>
                    </div>
                  </div>
                  <form onSubmit={handleRequestService} className="space-y-6">
                    {providerServices.length > 0 && (
                      <div className="space-y-4 mb-6">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Select Services to Purchase</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {providerServices.map(service => (
                            <div 
                              key={service.id} 
                              className={cn(
                                "p-4 rounded-2xl border-2 cursor-pointer transition-all",
                                selectedProviderServices.includes(service.id) 
                                  ? "border-brand-primary bg-brand-primary/5" 
                                  : "border-slate-100 dark:border-slate-800 hover:border-brand-primary/30"
                              )}
                              onClick={() => {
                                if (selectedProviderServices.includes(service.id)) {
                                  setSelectedProviderServices(selectedProviderServices.filter(id => id !== service.id));
                                } else {
                                  setSelectedProviderServices([...selectedProviderServices, service.id]);
                                }
                              }}
                            >
                              <div className="flex justify-between items-start mb-1">
                                <h4 className="font-bold text-slate-900 dark:text-white">{service.name}</h4>
                                <span className="font-extrabold text-emerald-600">${service.price.toFixed(2)}</span>
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{service.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Message to Provider (Optional if purchasing services)</label>
                      <textarea 
                        className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl h-40 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                        placeholder="Describe your project needs, timeline, and budget..."
                        value={requestMessage}
                        onChange={(e) => setRequestMessage(e.target.value)}
                        required={selectedProviderServices.length === 0}
                      />
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="secondary" type="button" className="rounded-xl px-6" onClick={() => setRequestingService(null)}>Cancel</Button>
                      <Button type="submit" className="rounded-xl px-8 shadow-lg shadow-brand-primary/20">
                        {selectedProviderServices.length > 0 ? `Purchase Selected ($${providerServices.filter(s => selectedProviderServices.includes(s.id)).reduce((sum, s) => sum + s.price, 0).toFixed(2)})` : 'Send Request'}
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              {selectedService ? (
                companies.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6">
                    {companies.map(c => (
                      <Card key={c.id} className="p-8 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 group hover:shadow-xl transition-all duration-500 flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-6 text-center sm:text-left">
                          <div className="w-16 h-16 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-brand-primary transition-colors shadow-inner overflow-hidden">
                            {c.thumbnail ? (
                              <img src={c.thumbnail} alt={c.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <Building2 size={28} />
                            )}
                          </div>
                          <div>
                            <h4 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors">{c.name}</h4>
                            <p className="text-slate-500 dark:text-slate-400 font-medium">{c.description}</p>
                            <p className="text-emerald-600 font-black mt-1">${c.price.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 w-full sm:w-auto">
                          <div className="flex gap-2">
                            {c.providerId ? (
                              <>
                                <Button 
                                  variant="outline"
                                  className="flex-1 sm:flex-none px-6 py-4 rounded-2xl font-bold" 
                                  onClick={() => handleInquireClick(c)}
                                >
                                  Inquire
                                </Button>
                                <Button 
                                  className="flex-1 sm:flex-none px-8 py-4 rounded-2xl font-bold shadow-lg shadow-brand-primary/10 bg-emerald-600 hover:bg-emerald-700" 
                                  onClick={() => handlePurchase(c)}
                                >
                                  Proceed with Payment
                                </Button>
                              </>
                            ) : (
                              <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800 text-slate-400 text-xs font-bold uppercase tracking-widest rounded-xl border border-slate-100 dark:border-slate-700">
                                External Provider
                              </div>
                            )}
                          </div>
                          {user.role === 'SOI Staff' && (
                            <div className="flex gap-2 justify-end">
                              <button onClick={() => { setEditingCompany(c); setNewCompany({ name: c.name, description: c.description, providerId: c.providerId?.toString() || '', price: c.price, thumbnail: c.thumbnail, country: c.country } as any); setIsAddingCompany(true); }} className="p-2 text-slate-400 hover:text-brand-primary bg-slate-50 dark:bg-slate-800 rounded-lg shadow-sm">
                                <Edit2 size={14} />
                              </button>
                              <button onClick={() => handleDeleteCompany(c.id)} className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 dark:bg-slate-800 rounded-lg shadow-sm">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-24 bg-slate-50/50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-6">
                      <Search size={32} />
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No companies listed for this category yet.</p>
                  </div>
                )
              ) : (
                <div className="text-center py-32 bg-slate-50/50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <div className="w-20 h-20 bg-brand-primary/5 rounded-[2.5rem] flex items-center justify-center text-brand-primary/30 mx-auto mb-8">
                    <ArrowLeft size={40} />
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">Select a Category</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Choose a category from the left to explore available providers.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {confirmModal.isOpen && (
        <Modal title="Confirm Generation" onClose={() => setConfirmModal({ isOpen: false, type: null })}>
          <div className="p-6">
            <p className="text-slate-700 dark:text-slate-300 mb-6">
              {confirmModal.message || `Generate ${confirmModal.type?.replace('-', ' ')} for $${confirmModal.cost || 4}? This will be deducted from your wallet.`}
            </p>
            <div className="flex justify-end gap-4">
              <button 
                className="px-4 py-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200" 
                onClick={() => setConfirmModal({ isOpen: false, type: null })}
              >
                Cancel
              </button>
              <button 
                className="px-6 py-2 bg-slate-900 text-brand-primary rounded-xl font-bold hover:bg-slate-800 transition-all" 
                onClick={confirmGenerateDocument}
              >
                Confirm
              </button>
            </div>
          </div>
        </Modal>
      )}

      {alertModal.isOpen && (
        <Modal title="Notification" onClose={() => setAlertModal({ isOpen: false, message: '' })}>
          <div className="p-6">
            <p className="text-slate-700 dark:text-slate-300 mb-6">
              {alertModal.message}
            </p>
            <div className="flex justify-end">
              <button 
                className="px-6 py-2 bg-brand-primary text-white rounded-xl font-bold hover:bg-brand-primary/90 transition-all" 
                onClick={() => setAlertModal({ isOpen: false, message: '' })}
              >
                OK
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function ServiceProviderCMS({ user }: { user: User }) {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);

  const fetchRequests = async () => {
    const data = await api.get('/api/service-requests');
    setRequests(data);
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleStatusUpdate = async (id: number, status: string) => {
    await api.patch(`/api/service-requests/${id}`, { status });
    fetchRequests();
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Service Provider CMS</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage requests from startups for your services.</p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <Inbox size={22} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Incoming Requests</h2>
        </div>

        {requests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {requests.map(req => (
              <Card key={req.id} className="p-8 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 flex flex-col group">
                <div className="flex items-start justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-brand-primary transition-colors">
                      <UserIcon size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors">{req.serviceName}</h3>
                      <p className="text-sm text-slate-500 font-medium">From: <span className="text-slate-900 dark:text-white">{req.founderName}</span></p>
                    </div>
                  </div>
                  <span className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm",
                    req.status === 'pending' ? "bg-amber-100 text-amber-700" :
                    req.status === 'accepted' ? "bg-emerald-100 text-emerald-700" :
                    req.status === 'rejected' ? "bg-rose-100 text-rose-700" : "bg-brand-primary/10 text-brand-primary"
                  )}>
                    {req.status}
                  </span>
                </div>
                
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl mb-8 border border-slate-100 dark:border-slate-800 flex-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Request Message</p>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{req.message}</p>
                </div>

                <div className="flex flex-col gap-4 mt-auto">
                  <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-2">
                    <Clock size={14} />
                    Received {parseDate(req.createdAt).toLocaleDateString()}
                  </div>
                  
                  {req.status === 'pending' && (
                    <div className="flex gap-4">
                      <Button 
                        className="flex-1 py-4 rounded-2xl font-bold bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20" 
                        onClick={() => handleStatusUpdate(req.id, 'accepted')}
                      >
                        Accept
                      </Button>
                      <Button 
                        variant="secondary" 
                        className="flex-1 py-4 rounded-2xl font-bold border-rose-200 text-rose-600 hover:bg-rose-50" 
                        onClick={() => handleStatusUpdate(req.id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                  {req.status === 'accepted' && (
                    <Button 
                      className="w-full py-4 rounded-2xl font-bold shadow-lg shadow-brand-primary/20" 
                      onClick={() => handleStatusUpdate(req.id, 'completed')}
                    >
                      Mark as Completed
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-slate-50/50 dark:bg-slate-900/50 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-6">
              <Inbox size={32} />
            </div>
            <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">No requests yet. Your incoming requests will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function BadgeRequestForm({ user }: { user: User }) {
  const [badgeType, setBadgeType] = useState('bronze');
  const [information, setInformation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');
    try {
      await api.post('/api/badge-requests', { badgeType, information });
      setMessage('Badge request submitted successfully!');
      setInformation('');
    } catch (err: any) {
      setMessage(err.message || 'Failed to submit badge request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const badgeOptions = [
    { id: 'bronze', name: 'Bronze', desc: 'Finished all courses', color: 'bg-amber-700/10 text-amber-700 border-amber-700/20' },
    { id: 'silver', name: 'Silver', desc: 'Built a product', color: 'bg-slate-400/10 text-slate-500 border-slate-400/20' },
    { id: 'gold', name: 'Gold', desc: 'Making sales & profitable', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' },
    { id: 'platinum', name: 'Platinum', desc: 'Reached zebra valuation', color: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20' }
  ];

  return (
    <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 mt-10 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
      
      <div className="p-8 sm:p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-gradient-to-br from-brand-primary/20 to-brand-accent/20 rounded-2xl flex items-center justify-center text-brand-primary shadow-inner border border-white/50 dark:border-slate-700/50">
            <Award size={32} className="drop-shadow-sm" />
          </div>
          <div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Request a Badge</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Apply for verified credentials to display on your profile.</p>
          </div>
        </div>
      </div>

      <div className="p-8 sm:p-10 space-y-10 relative z-10">
        {(user.badge || user.pendingBadge) && (
          <div className="p-6 bg-gradient-to-r from-brand-primary/10 to-transparent rounded-3xl border border-brand-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Your Current Status</h3>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {user.badge ? `You currently hold the ${user.badge.charAt(0).toUpperCase() + user.badge.slice(1)} badge.` : 'You have no active badges.'}
                </p>
                {user.pendingBadge && (
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-500 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                     Pending request for: {user.pendingBadge.charAt(0).toUpperCase() + user.pendingBadge.slice(1)}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
              {user.badge && <UserBadgeIcon badge={user.badge} />}
              {user.pendingBadge && !user.badge && <UserBadgeIcon badge={user.pendingBadge} isPending={true} />}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {badgeOptions.map((opt) => (
             <div 
               key={opt.id}
               className={cn(
                 "p-6 rounded-[2rem] border-2 transition-all cursor-pointer flex flex-col items-center text-center relative overflow-hidden group",
                 badgeType === opt.id 
                   ? "border-brand-primary bg-brand-primary/5 shadow-md shadow-brand-primary/10" 
                   : "border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 hover:border-brand-primary/30"
               )}
               onClick={() => setBadgeType(opt.id)}
             >
               {badgeType === opt.id && (
                 <div className="absolute top-4 right-4 text-brand-primary">
                   <CheckCircle size={20} className="fill-brand-primary text-white dark:text-slate-900" />
                 </div>
               )}
               <div className={cn("w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110", opt.color)}>
                 <UserBadgeIcon badge={opt.id as any} />
               </div>
               <h4 className="text-lg font-black text-slate-900 dark:text-white mb-2">{opt.name}</h4>
               <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{opt.desc}</p>
             </div>
          ))}
        </div>

        <div className="p-8 bg-slate-50/80 dark:bg-slate-800/80 rounded-[2rem] border border-slate-100 dark:border-slate-800/50">
           <div className="flex items-start gap-4">
             <div className="mt-1 text-brand-primary">
               <ShieldCheck size={24} />
             </div>
             <div>
               <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Ecosystem Verification</h4>
               <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed">
                 Badges signal your startup's maturity to investors, mentors, and partners across the platform. A verified badge unlocks premium networking matching, dedicated showcase opportunities, and drastically increases investor engagement.
               </p>
             </div>
           </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="space-y-3">
            <label className="text-sm font-black text-slate-900 dark:text-white tracking-widest uppercase ml-1 block">Proof of Execution</label>
            <p className="text-xs text-slate-500 font-medium ml-1 mb-4">Provide links to pitch decks, traction reports, or CRM screenshots supporting your request.</p>
            <textarea 
              className="w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl min-h-[160px] outline-none focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary transition-all text-sm font-medium dark:text-white placeholder:text-slate-400 resize-y"
              placeholder="E.g. We have crossed $10k MRR this month. Here is our Stripe dashboard link: https://..."
              value={information}
              onChange={(e) => setInformation(e.target.value)}
              required
            />
          </div>

          {message && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "text-sm p-4 rounded-2xl flex items-center gap-3 font-bold border-2",
                message.includes('success') 
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                  : "bg-rose-50 text-rose-700 border-rose-200"
              )}
            >
              {message.includes('success') ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              {message}
            </motion.div>
          )}

          <div className="pt-4 flex justify-end items-center border-t border-slate-100 dark:border-slate-800">
            <Button 
              type="submit" 
              disabled={isSubmitting || !information.trim()}
              className="w-full sm:w-auto px-10 py-5 rounded-2xl font-black text-base shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-3 hover:-translate-y-1 transition-all"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                  Submitting Request...
                </>
              ) : (
                <>
                  <Award size={20} />
                  Submit Badge Request
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

function SettingsView({ user, onUpdate, onOpenSubscription }: { user: User, onUpdate: (user: User) => void, onOpenSubscription: () => void }) {
  const [formData, setFormData] = useState({ 
    name: user.name, 
    bio: user.bio || '', 
    country: user.country || '',
    linkedinUrl: user.linkedinUrl || '',
    websiteUrl: user.websiteUrl || '',
    phoneNumber: user.phoneNumber || '',
    startupName: user.startupName || '',
    startupRole: user.startupRole || ''
  });
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  
  // Startup Management State
  const [myStartup, setMyStartup] = useState<any | null>(null);
  const [startupFormData, setStartupFormData] = useState({
    name: '',
    website: '',
    yearFounded: '',
    location: '',
    sector: '',
    product: '',
    description: '',
    logo: '',
    founderIds: [] as number[]
  });
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedMemberRole, setSelectedMemberRole] = useState('');
  const [isSavingStartup, setIsSavingStartup] = useState(false);
  const [startupMessage, setStartupMessage] = useState('');

  const [isSaving, setIsSaving] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  // Provider Services State
  const [providerServices, setProviderServices] = useState<ProviderService[]>([]);
  const [serviceFormData, setServiceFormData] = useState({ name: '', description: '', price: '' });
  const [isSavingService, setIsSavingService] = useState(false);
  const [serviceMessage, setServiceMessage] = useState('');
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);

  useEffect(() => {
    fetchStartupData();
    fetchAllUsers();
    if (user.role === 'Service Provider') {
      fetchProviderServices();
    }
  }, []);

  const fetchProviderServices = async () => {
    try {
      const services = await api.get('/api/provider-services');
      setProviderServices(services);
    } catch (err) {
      console.error("Failed to fetch provider services", err);
    }
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingService(true);
    setServiceMessage('');
    try {
      const payload = {
        name: serviceFormData.name,
        description: serviceFormData.description,
        price: parseFloat(serviceFormData.price) || 0
      };
      if (editingServiceId) {
        await api.put(`/api/provider-services/${editingServiceId}`, payload);
        setServiceMessage('Service updated successfully!');
      } else {
        await api.post('/api/provider-services', payload);
        setServiceMessage('Service added successfully!');
      }
      setServiceFormData({ name: '', description: '', price: '' });
      setEditingServiceId(null);
      await fetchProviderServices();
    } catch (err: any) {
      setServiceMessage(err.message || 'Failed to save service.');
    } finally {
      setIsSavingService(false);
    }
  };

  const handleDeleteService = async (id: number) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      await api.delete(`/api/provider-services/${id}`);
      await fetchProviderServices();
    } catch (err) {
      console.error("Failed to delete service", err);
    }
  };

  const fetchStartupData = async () => {
    try {
      const startups = await api.get('/api/startups');
      const userStartup = startups.find((s: any) => s.members?.some((m: any) => m.id === user.id));
      if (userStartup) {
        setMyStartup(userStartup);
        setStartupFormData({
          name: userStartup.name || '',
          website: userStartup.website || '',
          yearFounded: userStartup.yearFounded?.toString() || '',
          location: userStartup.location || '',
          sector: userStartup.sector || '',
          product: userStartup.product || '',
          description: userStartup.description || '',
          logo: userStartup.logo || '',
          founderIds: userStartup.members?.filter((m: any) => m.startupRole === 'Founder').map((m: any) => m.id) || []
        });
      }
    } catch (err) {
      console.error("Failed to fetch startup data", err);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const users = await api.get('/api/users');
      setAllUsers(users);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  const handleStartupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingStartup(true);
    setStartupMessage('');
    try {
      if (myStartup) {
        await api.put(`/api/startups/${myStartup.id}`, startupFormData);
        setStartupMessage('Startup profile updated successfully!');
      } else {
        const res = await api.post('/api/startups', startupFormData);
        setStartupMessage('Startup created successfully!');
      }
      await fetchStartupData();
    } catch (err: any) {
      if (err?.message === 'PREMIUM_REQUIRED') return;
      setStartupMessage(err.message || 'Failed to save startup profile.');
    } finally {
      setIsSavingStartup(false);
    }
  };

  const handleAddMember = async () => {
    if (!myStartup || !selectedMemberId) return;
    try {
      await api.post(`/api/startups/${myStartup.id}/members`, {
        userId: parseInt(selectedMemberId),
        role: selectedMemberRole || 'Member'
      });
      setStartupMessage('Member added successfully!');
      setSelectedMemberId('');
      setSelectedMemberRole('');
      await fetchStartupData();
    } catch (err: any) {
      setStartupMessage(err.message || 'Failed to add member.');
    }
  };

  const handleRemoveMember = async (userId: number) => {
    if (!myStartup) return;
    try {
      await api.delete(`/api/startups/${myStartup.id}/members/${userId}`);
      setStartupMessage('Member removed successfully!');
      await fetchStartupData();
    } catch (err: any) {
      setStartupMessage(err.message || 'Failed to remove member.');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage('Passwords do not match.');
      return;
    }
    setIsSavingPassword(true);
    setPasswordMessage('');
    try {
      await api.post('/api/auth/update-password', { newPassword: passwordData.newPassword });
      setPasswordMessage('Password updated successfully!');
      setPasswordData({ newPassword: '', confirmPassword: '' });
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      setPasswordMessage(err.message || 'Failed to update password.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');
    try {
      const updatedUser = await api.patch('/api/users/profile', formData);
      onUpdate(updatedUser);
      setMessage('Profile updated successfully!');
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      setMessage('Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setMessage('Uploading...');
    const data = new FormData();
    data.append('avatar', file);
    
    try {
      const res = await fetch('/api/users/avatar', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: data
      });
      
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || 'Upload failed');
      }
      
      const result = await res.json();
      if (result.avatarUrl) {
        const updatedUser = await api.get('/api/users/me');
        onUpdate(updatedUser);
        setMessage('Profile picture uploaded successfully!');
      } else {
        setMessage(result.error || 'Failed to upload profile picture.');
      }
    } catch (err: any) { if (err?.message === 'PREMIUM_REQUIRED') return;
      console.error('Avatar upload error:', err);
      setMessage(`Failed to upload profile picture: ${err.message}`);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Account Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage your profile and account preferences.</p>
      </div>

      <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="flex flex-col lg:flex-row items-center gap-12 p-10 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800">
            <div className="relative group cursor-pointer">
              <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" accept="image/*" onChange={handleAvatarUpload} />
              <div className="w-48 h-48 rounded-[3rem] border-8 border-white dark:border-slate-900 shadow-2xl overflow-hidden bg-white shrink-0 transition-transform duration-500 group-hover:scale-105">
                {user.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt="Avatar Preview" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-5xl">
                    {user.name?.charAt(0) || '?'}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Input label="Full Name" placeholder="Your display name" value={formData.name} onChange={(e: any) => setFormData({ ...formData, name: e.target.value })} required />
            <Input label="Country" placeholder="e.g. United Kingdom" value={formData.country} onChange={(e: any) => setFormData({ ...formData, country: e.target.value })} required />
            <Input label="Phone Number" placeholder="e.g. +1 234 567 8900" value={formData.phoneNumber} onChange={(e: any) => setFormData({ ...formData, phoneNumber: e.target.value })} />
            <Input label="Email" placeholder="Your email address" value={user.email} disabled />
            <Input label="LinkedIn Profile" placeholder="https://linkedin.com/in/yourprofile" value={formData.linkedinUrl} onChange={(e: any) => setFormData({ ...formData, linkedinUrl: e.target.value })} />
            <Input label="Website" placeholder="https://yourwebsite.com" value={formData.websiteUrl} onChange={(e: any) => setFormData({ ...formData, websiteUrl: e.target.value })} />
            <Input label="Startup Name" placeholder="Your startup's name" value={formData.startupName} onChange={(e: any) => setFormData({ ...formData, startupName: e.target.value })} />
            <Input label="Role in Startup" placeholder="e.g. CEO, CTO, Founder" value={formData.startupRole} onChange={(e: any) => setFormData({ ...formData, startupRole: e.target.value })} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Professional Bio</label>
            <textarea 
              className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl h-32 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
              placeholder="Tell us about yourself and your business..."
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            />
          </div>

          {message && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "text-sm p-4 rounded-2xl flex items-center gap-3 font-bold",
                message.includes('success') 
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                  : message.includes('Uploading')
                    ? "bg-blue-50 text-blue-700 border border-blue-100"
                    : "bg-rose-50 text-rose-700 border border-rose-100"
              )}
            >
              {message.includes('success') ? <CheckCircle size={18} /> : message.includes('Uploading') ? <div className="w-4 h-4 border-2 border-blue-700/30 border-t-blue-700 rounded-full animate-spin" /> : <AlertCircle size={18} />}
              {message}
            </motion.div>
          )}

          <div className="flex justify-end">
            <Button 
              type="submit" 
              disabled={isSaving}
              className="px-12 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-brand-primary/20 flex items-center gap-3"
            >
              {isSaving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-brand-primary/10 dark:bg-brand-primary/20 rounded-2xl flex items-center justify-center text-brand-primary">
            <Building2 size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Startup Profile</h2>
            <p className="text-slate-500 dark:text-slate-400">Manage your startup details and team members.</p>
          </div>
        </div>

        <form onSubmit={handleStartupSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Input label="Startup Name" placeholder="e.g. Acme Corp" value={startupFormData.name} onChange={(e: any) => setStartupFormData({ ...startupFormData, name: e.target.value })} required />
            <Input label="Website" placeholder="https://acme.com" value={startupFormData.website} onChange={(e: any) => setStartupFormData({ ...startupFormData, website: e.target.value })} />
            <Input label="Year Founded" placeholder="e.g. 2023" type="number" value={startupFormData.yearFounded} onChange={(e: any) => setStartupFormData({ ...startupFormData, yearFounded: e.target.value })} />
            <Input label="Location" placeholder="e.g. San Francisco, CA" value={startupFormData.location} onChange={(e: any) => setStartupFormData({ ...startupFormData, location: e.target.value })} />
            <Input label="Sector" placeholder="e.g. SaaS, FinTech, HealthTech" value={startupFormData.sector} onChange={(e: any) => setStartupFormData({ ...startupFormData, sector: e.target.value })} />
            <Input label="Product Stage" placeholder="e.g. MVP, Beta, Launched" value={startupFormData.product} onChange={(e: any) => setStartupFormData({ ...startupFormData, product: e.target.value })} />
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Founders (Max 7)</label>
              <div className="flex gap-2 mb-2 flex-wrap">
                {startupFormData.founderIds.map(id => {
                  const u = allUsers.find(user => user.id === id);
                  return (
                    <div key={id} className="flex items-center gap-2 bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-lg text-sm font-bold">
                      {u?.name}
                      <button 
                        type="button"
                        onClick={() => setStartupFormData({...startupFormData, founderIds: startupFormData.founderIds.filter(fid => fid !== id)})}
                        className="hover:text-rose-500"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
              <select 
                className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                value=""
                onChange={e => {
                  const id = parseInt(e.target.value);
                  if (id && !startupFormData.founderIds.includes(id) && startupFormData.founderIds.length < 7) {
                    setStartupFormData({...startupFormData, founderIds: [...startupFormData.founderIds, id]});
                  }
                }}
                disabled={startupFormData.founderIds.length >= 7}
              >
                <option value="">Add Founder...</option>
                {allUsers.map(u => (
                  <option key={u.id} value={u.id} disabled={startupFormData.founderIds.includes(u.id)}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Startup Description</label>
            <textarea 
              className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl h-32 outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
              placeholder="Describe your startup's mission, vision, and what you are building..."
              value={startupFormData.description}
              onChange={(e) => setStartupFormData({ ...startupFormData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Logo URL</label>
            <Input placeholder="https://example.com/logo.png" value={startupFormData.logo} onChange={(e: any) => setStartupFormData({ ...startupFormData, logo: e.target.value })} />
          </div>

          {startupMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "text-sm p-4 rounded-2xl flex items-center gap-3 font-bold",
                startupMessage.includes('success') 
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                  : "bg-rose-50 text-rose-700 border border-rose-100"
              )}
            >
              {startupMessage.includes('success') ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {startupMessage}
            </motion.div>
          )}

          <div className="flex justify-end">
            <Button 
              type="submit" 
              disabled={isSavingStartup}
              className="px-12 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-brand-primary/20 flex items-center gap-3"
            >
              {isSavingStartup ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={20} />
                  {myStartup ? 'Update Startup' : 'Create Startup'}
                </>
              )}
            </Button>
          </div>
        </form>

        {myStartup && (
          <div className="mt-12 pt-12 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Team Members</h3>
            
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 mb-8">
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Add a Member</h4>
              <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Select User</label>
                  <select 
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="w-full px-6 py-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all text-sm dark:text-white shadow-sm"
                  >
                    <option value="">Select a user...</option>
                    {allUsers.filter(u => !myStartup.members?.some((m: any) => m.id === u.id)).map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 w-full space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Role in Startup</label>
                  <Input placeholder="e.g. Co-founder, Developer" value={selectedMemberRole} onChange={(e: any) => setSelectedMemberRole(e.target.value)} />
                </div>
                <Button 
                  onClick={handleAddMember}
                  disabled={!selectedMemberId}
                  className="px-8 py-4 rounded-2xl font-bold whitespace-nowrap h-[56px]"
                >
                  Add Member
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {myStartup.members?.map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-800 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold">
                          {member.name?.charAt(0) || '?'}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{member.name}</p>
                      <p className="text-sm text-slate-500">{member.startupRole || member.platformRole}</p>
                    </div>
                  </div>
                  {member.id !== user.id && (
                    <button 
                      onClick={() => handleRemoveMember(member.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors"
                      title="Remove Member"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-brand-primary/10 dark:bg-brand-primary/20 rounded-2xl flex items-center justify-center text-brand-primary">
            <Lock size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Change Password</h2>
            <p className="text-slate-500 dark:text-slate-400">Update your account password.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Input label="New Password" type="password" placeholder="••••••••" value={passwordData.newPassword} onChange={(e: any) => setPasswordData({ ...passwordData, newPassword: e.target.value })} required />
            <Input label="Confirm New Password" type="password" placeholder="••••••••" value={passwordData.confirmPassword} onChange={(e: any) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} required />
          </div>

          {passwordMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "text-sm p-4 rounded-2xl flex items-center gap-3 font-bold",
                passwordMessage.includes('success') 
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                  : "bg-rose-50 text-rose-700 border border-rose-100"
              )}
            >
              {passwordMessage.includes('success') ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
              {passwordMessage}
            </motion.div>
          )}

          <div className="flex justify-end">
            <Button 
              type="submit" 
              disabled={isSavingPassword}
              className="px-12 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-brand-primary/20 flex items-center gap-3"
            >
              {isSavingPassword ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Lock size={20} />
                  Update Password
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {user.role === 'Startup Founder' && user.isPaymentExempt !== 1 && (
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600">
              <CreditCard size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Subscription</h2>
              <p className="text-slate-500 dark:text-slate-400">Manage your premium access.</p>
            </div>
          </div>

          <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Startup Olympus Premium</h3>
                {user.subscriptionStatus === 'active' ? (
                  (!user.subscriptionExpiresAt || parseDate(user.subscriptionExpiresAt) > new Date()) ? (
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider rounded-full">Active</span>
                  ) : (
                    <span className="px-3 py-1 bg-rose-100 text-rose-700 text-xs font-bold uppercase tracking-wider rounded-full">Expired</span>
                  )
                ) : (
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider rounded-full">Inactive</span>
                )}
              </div>
              <p className="text-slate-500 dark:text-slate-400 mb-4">Full access to all platform features, mentorship, and opportunities.</p>
              {user.subscriptionStatus === 'active' && user.subscriptionExpiresAt && (
                <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-400">
                  <Clock size={16} className="text-brand-primary" />
                  <span>{parseDate(user.subscriptionExpiresAt) > new Date() ? 'Expires on:' : 'Expired on:'} {format(parseDate(user.subscriptionExpiresAt), 'PPP')}</span>
                </div>
              )}
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {user.subscriptionPlan === 'yearly' ? '$499' : '$37'} 
                <span className="text-sm font-medium text-slate-500"> / {user.subscriptionPlan || 'month'}</span>
              </p>
            </div>

            {(user.subscriptionStatus !== 'active' || (user.subscriptionExpiresAt && parseDate(user.subscriptionExpiresAt) < new Date())) && (
              <div className="w-full md:w-auto min-w-[250px]">
                <Button onClick={onOpenSubscription} className="w-full py-4 rounded-2xl font-bold shadow-lg shadow-brand-primary/20">
                  Subscribe Now
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      {user.role === 'Service Provider' && (
        <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary">
              <Briefcase size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">My Services & Products</h2>
              <p className="text-slate-500 dark:text-slate-400">List the services you offer in the marketplace.</p>
            </div>
          </div>

          <div className="space-y-8">
            <form onSubmit={handleServiceSubmit} className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                {editingServiceId ? 'Edit Service' : 'Add New Service'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Service Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all"
                    value={serviceFormData.name}
                    onChange={e => setServiceFormData({...serviceFormData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    className="w-full px-4 py-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all"
                    value={serviceFormData.price}
                    onChange={e => setServiceFormData({...serviceFormData, price: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2 mb-6">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300 ml-1">Description</label>
                <textarea
                  required
                  rows={3}
                  className="w-full px-4 py-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all resize-none"
                  value={serviceFormData.description}
                  onChange={e => setServiceFormData({...serviceFormData, description: e.target.value})}
                />
              </div>
              
              {serviceMessage && (
                <div className="mb-4 p-3 bg-brand-primary/10 text-brand-primary rounded-xl text-sm font-medium">
                  {serviceMessage}
                </div>
              )}
              
              <div className="flex gap-3">
                <Button type="submit" disabled={isSavingService} className="px-6 py-3 rounded-xl font-bold">
                  {isSavingService ? 'Saving...' : (editingServiceId ? 'Update Service' : 'Add Service')}
                </Button>
                {editingServiceId && (
                  <Button type="button" variant="secondary" onClick={() => {
                    setEditingServiceId(null);
                    setServiceFormData({ name: '', description: '', price: '' });
                  }} className="px-6 py-3 rounded-xl font-bold">
                    Cancel
                  </Button>
                )}
              </div>
            </form>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Your Listed Services</h3>
              {providerServices.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 italic">You haven't listed any services yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {providerServices.map(service => (
                    <div key={service.id} className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 border border-slate-200 dark:border-slate-700 p-5 rounded-xl shadow-sm flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-900 dark:text-white">{service.name}</h4>
                        <span className="font-extrabold text-brand-primary">${service.price.toFixed(2)}</span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 flex-1">{service.description}</p>
                      <div className="flex gap-2 mt-auto">
                        <Button 
                          variant="secondary" 
                          className="flex-1 py-2 text-xs"
                          onClick={() => {
                            setEditingServiceId(service.id);
                            setServiceFormData({
                              name: service.name,
                              description: service.description,
                              price: service.price.toString()
                            });
                          }}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="danger" 
                          className="flex-1 py-2 text-xs"
                          onClick={() => handleDeleteService(service.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      <BadgeRequestForm user={user} />
    </div>
  );
}

function ContentManagement({ user }: { user: User }) {
  const [activeSubTab, setActiveSubTab] = useState<'opportunities' | 'legal' | 'mentors'>('opportunities');
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [legalItems, setLegalItems] = useState<LegalItem[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);

  const [newOpp, setNewOpp] = useState({ title: '', description: '', content: '', deadline: '', thumbnail: '', formUrl: '', websiteUrl: '' });
  const [newLegal, setNewLegal] = useState({ country: 'Global', title: '', description: '', type: 'Guide' });
  const [newMentor, setNewMentor] = useState({ userId: 0, name: '', bio: '', bookingLink: '', avatar: '' });
  
  const [isGeneratingOpps, setIsGeneratingOpps] = useState(false);
  const [isGeneratingLegal, setIsGeneratingLegal] = useState(false);

  const fetchData = async () => {
    if (activeSubTab === 'opportunities') {
      const data = await api.get('/api/opportunities');
      setOpportunities(data);
    } else if (activeSubTab === 'legal') {
      const data = await api.get('/api/legal');
      setLegalItems(data);
    } else if (activeSubTab === 'mentors') {
      const data = await api.get('/api/mentors');
      setMentors(data);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeSubTab]);

  const handleAddOpp = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/opportunities', newOpp);
    setNewOpp({ title: '', description: '', content: '', deadline: '', thumbnail: '', formUrl: '', websiteUrl: '' });
    fetchData();
  };

  const handleAutoGenerateOpps = async () => {
    setIsGeneratingOpps(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Search the web for 5 recent startup opportunities, grants, or competitions. 
        Return ONLY a JSON array of objects with the following keys:
        - title (string)
        - description (string, short)
        - content (string, detailed)
        - deadline (string, YYYY-MM-DD format)
        - thumbnail (string, a relevant image URL)
        - formUrl (string, URL to apply)
        - websiteUrl (string, main website URL)
        - country (string, country name or 'Global')
        
        Ensure diversified outputs (e.g., Europe, Africa, Middle East, Asia).
        Do not include any markdown formatting like \`\`\`json, just the raw JSON array.`,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });
      
      let jsonStr = response.text || "[]";
      const startIdx = jsonStr.indexOf('[');
      const endIdx = jsonStr.lastIndexOf(']');
      if (startIdx !== -1 && endIdx !== -1) {
        jsonStr = jsonStr.substring(startIdx, endIdx + 1);
      }
      const opportunities = JSON.parse(jsonStr);
      
      for (const opp of opportunities) {
        if (!opp.thumbnail || !opp.thumbnail.startsWith('http')) {
          opp.thumbnail = `https://picsum.photos/seed/${encodeURIComponent(opp.title || 'opportunity')}/800/600`;
        }
        await api.post('/api/opportunities', opp);
      }
      
      fetchData();
    } catch (err) {
      console.error("Failed to auto-generate opportunities", err);
      toast.error("Failed to auto-generate opportunities. Please try again.");
    } finally {
      setIsGeneratingOpps(false);
    }
  };

  const handleDeleteOpp = (id: number) => {
    toast('Delete this opportunity?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/opportunities/${id}`);
          fetchData();
        }
      }
    });
  };

  const handleAddLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/legal', newLegal);
    setNewLegal({ country: 'Global', title: '', description: '', type: 'Guide' });
    fetchData();
  };

  const handleAutoGenerateLegal = async () => {
    setIsGeneratingLegal(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Search the web for 5 recent legal templates, guides, or resources for startups. 
        Return ONLY a JSON array of objects with the following keys:
        - country (string, country name or 'Global')
        - title (string)
        - description (string, short)
        - type (string, e.g., 'Template', 'Guide', 'Article')
        - thumbnail (string, a relevant image URL)
        - documentUrl (string, a valid URL to the resource or document)
        
        Ensure diversified outputs (e.g., Europe, Africa, Middle East, Asia).
        Make sure documentUrl and thumbnail are always provided and are valid URLs.
        Do not include any markdown formatting like \`\`\`json, just the raw JSON array.`,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });

      let jsonStr = response.text || "[]";
      const startIdx = jsonStr.indexOf('[');
      const endIdx = jsonStr.lastIndexOf(']');
      if (startIdx !== -1 && endIdx !== -1) {
        jsonStr = jsonStr.substring(startIdx, endIdx + 1);
      }
      const legalItems = JSON.parse(jsonStr);
      
      for (const item of legalItems) {
        if (!item.thumbnail || !item.thumbnail.startsWith('http')) {
          item.thumbnail = `https://picsum.photos/seed/${encodeURIComponent(item.title || 'legal')}/800/600`;
        }
        await api.post('/api/legal', item);
      }
      
      fetchData();
    } catch (err) {
      console.error("Failed to auto-generate legal items", err);
      toast.error("Failed to auto-generate legal items. Please try again.");
    } finally {
      setIsGeneratingLegal(false);
    }
  };

  const handleDeleteLegal = (id: number) => {
    toast('Delete this legal item?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/legal/${id}`);
          fetchData();
        }
      }
    });
  };

  const handleAddMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/mentors', newMentor);
    setNewMentor({ userId: 0, name: '', bio: '', bookingLink: '', avatar: '' });
    fetchData();
  };

  const handleDeleteMentor = (id: number) => {
    toast('Delete this mentor?', {
      action: {
        label: 'Delete',
        onClick: async () => {
          await api.delete(`/api/mentors/${id}`);
          fetchData();
        }
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex gap-4 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-fit">
        {(['opportunities', 'legal', 'mentors'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
              activeSubTab === tab 
                ? "bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 text-brand-primary shadow-sm" 
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeSubTab === 'opportunities' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 p-8 rounded-[2rem]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Add Opportunity</h3>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={handleAutoGenerateOpps} 
                disabled={isGeneratingOpps}
                className="text-xs py-1.5 px-3"
              >
                {isGeneratingOpps ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} className="mr-1" />}
                Auto-Generate
              </Button>
            </div>
            <form onSubmit={handleAddOpp} className="space-y-4">
              <Input label="Title" value={newOpp.title} onChange={(e: any) => setNewOpp({...newOpp, title: e.target.value})} required />
              <Input label="Description" value={newOpp.description} onChange={(e: any) => setNewOpp({...newOpp, description: e.target.value})} required />
              <Input label="Thumbnail URL" value={newOpp.thumbnail} onChange={(e: any) => setNewOpp({...newOpp, thumbnail: e.target.value})} />
              <Input label="Deadline" type="date" value={newOpp.deadline} onChange={(e: any) => setNewOpp({...newOpp, deadline: e.target.value})} required />
              <Input label="Form URL" value={newOpp.formUrl} onChange={(e: any) => setNewOpp({...newOpp, formUrl: e.target.value})} />
              <Input label="Website URL" value={newOpp.websiteUrl} onChange={(e: any) => setNewOpp({...newOpp, websiteUrl: e.target.value})} />
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 ml-1">Content</label>
                <RichTextEditor 
                  value={newOpp.content}
                  onChange={(val) => setNewOpp({...newOpp, content: val})}
                />
              </div>
              <Button type="submit" className="w-full py-4 rounded-xl">Create Opportunity</Button>
            </form>
          </Card>
          <div className="lg:col-span-2 space-y-4">
            {opportunities.map(opp => (
              <Card key={opp.id} className="p-6 flex items-center justify-between rounded-2xl">
                <div>
                  <h4 className="font-bold text-lg">{opp.title}</h4>
                  <p className="text-sm text-slate-500">{opp.description}</p>
                </div>
                <button onClick={() => handleDeleteOpp(opp.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                  <Trash2 size={20} />
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'legal' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 p-8 rounded-[2rem]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Add Legal Item</h3>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={handleAutoGenerateLegal} 
                disabled={isGeneratingLegal}
                className="text-xs py-1.5 px-3"
              >
                {isGeneratingLegal ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} className="mr-1" />}
                Auto-Generate
              </Button>
            </div>
            <form onSubmit={handleAddLegal} className="space-y-4">
              <Input label="Country" value={newLegal.country} onChange={(e: any) => setNewLegal({...newLegal, country: e.target.value})} required />
              <Input label="Title" value={newLegal.title} onChange={(e: any) => setNewLegal({...newLegal, title: e.target.value})} required />
              <Select 
                label="Type" 
                options={[
                  { value: 'Guide', label: 'Guide' },
                  { value: 'Template', label: 'Template' },
                  { value: 'Regulation', label: 'Regulation' }
                ]} 
                value={newLegal.type}
                onChange={(e: any) => setNewLegal({...newLegal, type: e.target.value})}
              />
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 ml-1">Description</label>
                <RichTextEditor 
                  value={newLegal.description}
                  onChange={(val) => setNewLegal({...newLegal, description: val})}
                />
              </div>
              <Button type="submit" className="w-full py-4 rounded-xl">Create Legal Item</Button>
            </form>
          </Card>
          <div className="lg:col-span-2 space-y-4">
            {legalItems.map(item => (
              <Card key={item.id} className="p-6 flex items-center justify-between rounded-2xl">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">{item.country}</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded">{item.type}</span>
                  </div>
                  <h4 className="font-bold text-lg">{item.title}</h4>
                </div>
                <button onClick={() => handleDeleteLegal(item.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                  <Trash2 size={20} />
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeSubTab === 'mentors' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 p-8 rounded-[2rem]">
            <h3 className="text-xl font-bold mb-6">Add Mentor</h3>
            <form onSubmit={handleAddMentor} className="space-y-4">
              <Input label="Name" value={newMentor.name} onChange={(e: any) => setNewMentor({...newMentor, name: e.target.value})} required />
              <Input label="Avatar URL" value={newMentor.avatar} onChange={(e: any) => setNewMentor({...newMentor, avatar: e.target.value})} />
              <Input label="Booking Link" value={newMentor.bookingLink} onChange={(e: any) => setNewMentor({...newMentor, bookingLink: e.target.value})} required />
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 ml-1">Bio</label>
                <textarea 
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-primary/20 outline-none h-32 text-sm"
                  value={newMentor.bio}
                  onChange={(e) => setNewMentor({...newMentor, bio: e.target.value})}
                />
              </div>
              <Button type="submit" className="w-full py-4 rounded-xl">Add Mentor</Button>
            </form>
          </Card>
          <div className="lg:col-span-2 space-y-4">
            {mentors.map(mentor => (
              <Card key={mentor.id} className="p-6 flex items-center justify-between rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xl">
                    {mentor.avatar ? (
                      <img src={mentor.avatar} alt={mentor.name} className="w-full h-full object-cover" />
                    ) : (
                      mentor.name ? mentor.name[0] : '?'
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{mentor.name}</h4>
                    <p className="text-sm text-slate-500 line-clamp-1">{mentor.bio}</p>
                  </div>
                </div>
                <button onClick={() => handleDeleteMentor(mentor.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                  <Trash2 size={20} />
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SOWalletAdminView() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'day' | 'week' | 'month'>('all');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const data = await api.get('/api/staff/wallet/transactions');
      setTransactions(data);
    } catch (e: any) {
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const users = React.useMemo(() => {
    const userMap = new Map<string, { name: string, email: string }>();
    transactions.forEach(t => {
      if (t.fromUserName && t.fromUserEmail) {
        userMap.set(t.fromUserEmail, { name: t.fromUserName, email: t.fromUserEmail });
      }
      if (t.toUserName && t.toUserEmail) {
        userMap.set(t.toUserEmail, { name: t.toUserName, email: t.toUserEmail });
      }
    });
    return Array.from(userMap.values());
  }, [transactions]);

  const filteredTransactions = React.useMemo(() => {
    let filtered = transactions;

    if (selectedUser !== 'all') {
      filtered = filtered.filter(t => t.fromUserEmail === selectedUser || t.toUserEmail === selectedUser);
    }

    if (filterPeriod !== 'all') {
      const now = new Date();
      filtered = filtered.filter(t => {
        const d = new Date(t.createdAt);
        if (filterPeriod === 'day') {
          return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        } else if (filterPeriod === 'week') {
          const weekAgo = new Date();
          weekAgo.setDate(now.getDate() - 7);
          return d >= weekAgo;
        } else if (filterPeriod === 'month') {
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }
        return true;
      });
    }

    return filtered;
  }, [transactions, selectedUser, filterPeriod]);

  const downloadPDF = () => {
    if (selectedUser === 'all') {
      toast.error('Please select a specific user to download their summary.');
      return;
    }

    const userDetails = users.find(u => u.email === selectedUser);
    if (!userDetails) return;

    const doc = new jsPDF();
    
    // Header with Logo (Simulated text logo for now, or we can use an image if available)
    doc.setFontSize(24);
    doc.setTextColor(0, 51, 102); // Dark blue
    doc.text('Startup Olympus', 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('SO Wallet Transaction Summary', 14, 30);

    // User Details
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`User: ${userDetails.name} (${userDetails.email})`, 14, 45);
    doc.text(`Period: ${filterPeriod === 'all' ? 'All Time' : filterPeriod === 'day' ? 'Today' : filterPeriod === 'week' ? 'Last 7 Days' : 'This Month'}`, 14, 52);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 59);

    // Table
    const tableColumn = ["Date", "Type", "Description", "Amount", "Counterparty"];
    const tableRows: any[] = [];

    filteredTransactions.forEach(t => {
      const isSender = t.fromUserEmail === selectedUser;
      const counterparty = isSender ? t.toUserName || 'System' : t.fromUserName || 'System';
      const amountStr = isSender ? `-$${t.amount.toFixed(2)}` : `+$${t.amount.toFixed(2)}`;
      
      const transactionData = [
        new Date(t.createdAt).toLocaleDateString(),
        t.type.toUpperCase(),
        t.description,
        amountStr,
        counterparty
      ];
      tableRows.push(transactionData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 65,
      theme: 'striped',
      headStyles: { fillColor: [0, 51, 102] }
    });

    doc.save(`SO_Wallet_Summary_${userDetails.name.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
      <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">SO Wallet Transactions</h2>
          <p className="text-slate-500 mt-1">View and download user transaction summaries.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-48">
            <Select 
              value={selectedUser} 
              onChange={(e: any) => setSelectedUser(e.target.value)} 
              options={[
                { value: 'all', label: 'All Users' },
                ...users.map(u => ({ value: u.email, label: `${u.name} (${u.email})` }))
              ]}
            />
          </div>
          <div className="w-32">
            <Select 
              value={filterPeriod} 
              onChange={(e: any) => setFilterPeriod(e.target.value as any)} 
              options={[
                { value: 'all', label: 'All Time' },
                { value: 'day', label: 'Today' },
                { value: 'week', label: 'Last 7 Days' },
                { value: 'month', label: 'This Month' }
              ]}
            />
          </div>
          <Button onClick={downloadPDF} disabled={selectedUser === 'all' || filteredTransactions.length === 0} className="flex items-center gap-2">
            <Download size={16} />
            Download PDF
          </Button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Loading transactions...</div>
        ) : filteredTransactions.length === 0 ? (
          <div className="p-10 text-center text-slate-500">No transactions found for the selected filters.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Date</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Type</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Description</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">From</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">To</th>
                <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {filteredTransactions.map(t => (
                <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all">
                  <td className="px-10 py-6 text-sm text-slate-500">{new Date(t.createdAt).toLocaleString()}</td>
                  <td className="px-10 py-6">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                      t.type === 'topup' ? "bg-emerald-100 text-emerald-700" :
                      t.type === 'transfer' ? "bg-blue-100 text-blue-700" :
                      "bg-purple-100 text-purple-700"
                    )}>
                      {t.type}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-sm text-slate-900 dark:text-white font-medium">{t.description}</td>
                  <td className="px-10 py-6 text-sm text-slate-500">{t.fromUserName || 'System'}</td>
                  <td className="px-10 py-6 text-sm text-slate-500">{t.toUserName || 'System'}</td>
                  <td className="px-10 py-6 text-sm font-bold text-slate-900 dark:text-white text-right">${t.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}

function ConciergeView({ user }: { user: User }) {
  const [requests, setRequests] = useState<ConciergeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    area: 'General Support',
    urgency: 'medium',
    message: ''
  });

  const fetchRequests = async () => {
    try {
      const data = await api.get('/api/concierge');
      setRequests(data);
    } catch (err) {
      console.error('Failed to fetch concierge requests', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.message.trim()) return;
    
    setIsSubmitting(true);
    try {
      await api.post('/api/concierge', formData);
      toast.success('Your request has been submitted! A concierge will respond within the hour.');
      setFormData({ area: 'General Support', urgency: 'medium', message: '' });
      setShowForm(false);
      fetchRequests();
    } catch (err) {
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const areas = [
    'General Support',
    'Fundraising & Pitching',
    'Legal & Compliance',
    'Product & Tech',
    'Marketing & Growth',
    'Hiring & HR',
    'Partnerships',
    'Other'
  ];

  const urgencies = [
    { value: 'low', label: 'Low - No rush', color: 'bg-slate-100 text-slate-600' },
    { value: 'medium', label: 'Medium - Within 24h', color: 'bg-blue-100 text-blue-600' },
    { value: 'high', label: 'High - Within 4h', color: 'bg-amber-100 text-amber-600' },
    { value: 'critical', label: 'Critical - Within 1h', color: 'bg-rose-100 text-rose-600' }
  ];

  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950/30">
      {/* Hero Section */}
      <div className="relative overflow-hidden pt-20 pb-32 px-8">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-primary/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="flex flex-col md:flex-row justify-between items-end gap-12">
            <div className="space-y-6 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 dark:bg-brand-primary/20 border border-slate-800 dark:border-brand-primary/20 text-brand-primary text-[10px] font-black uppercase tracking-[0.2em]">
                Exclusive Member Service
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.9]">
                SO Concierge
              </h1>
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-xl md:text-2xl text-slate-900 dark:text-slate-400 font-medium leading-relaxed max-w-2xl"
              >
                Your 24/7 dedicated startup assistant. From legal hurdles to pitch deck reviews, we're here to accelerate your journey.
              </motion.p>
            </div>
            
            <div className="flex flex-col items-end gap-4">
              <div className="hidden md:block text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">Available 24/7</p>
                <div className="flex items-center justify-end gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                  <span className="text-sm font-bold text-slate-900 dark:text-white">Live Support Active</span>
                </div>
              </div>
              <Button 
                onClick={() => setShowForm(!showForm)} 
                className={cn(
                  "px-10 py-5 rounded-[2rem] font-black text-xl flex items-center gap-3 shadow-2xl transition-all duration-500",
                  showForm 
                    ? "bg-slate-900 text-white hover:bg-slate-800" 
                    : "bg-brand-primary text-slate-900 hover:scale-105 shadow-brand-primary/20"
                )}
              >
                {showForm ? <X size={24} /> : <Headphones size={24} />}
                {showForm ? 'Close Request' : 'New Request'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 pb-32">
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="mb-24"
            >
              <Card className="glass p-12 md:p-16 rounded-[4rem] border-brand-primary/20 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                  <Logo className="w-64 h-64" />
                </div>

                <form onSubmit={handleSubmit} className="relative grid grid-cols-1 lg:grid-cols-12 gap-16">
                  <div className="lg:col-span-5 space-y-12">
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary font-black text-xs">1</div>
                        <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Area of Assistance</label>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {areas.map(area => (
                          <button
                            key={area}
                            type="button"
                            onClick={() => setFormData({ ...formData, area })}
                            className={cn(
                              "px-6 py-4 rounded-2xl text-sm font-bold transition-all border-2 text-left group relative overflow-hidden",
                              formData.area === area 
                                ? "bg-slate-900 dark:bg-brand-primary border-slate-900 dark:border-brand-primary text-white dark:text-slate-900 shadow-xl" 
                                : "glass border-transparent text-slate-500 hover:border-brand-primary/30"
                            )}
                          >
                            <span className="relative z-10">{area}</span>
                            {formData.area === area && (
                              <motion.div 
                                layoutId="activeArea"
                                className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" 
                              />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary font-black text-xs">2</div>
                        <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Urgency Level</label>
                      </div>
                      <div className="space-y-3">
                        {urgencies.map(u => (
                          <button
                            key={u.value}
                            type="button"
                            onClick={() => setFormData({ ...formData, urgency: u.value as any })}
                            className={cn(
                              "w-full px-6 py-4 rounded-2xl text-sm font-bold transition-all border-2 flex items-center justify-between group",
                              formData.urgency === u.value 
                                ? "bg-slate-900 dark:bg-brand-primary border-slate-900 dark:border-brand-primary text-white dark:text-slate-900 shadow-xl" 
                                : "glass border-transparent text-slate-500 hover:border-brand-primary/30"
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-2 h-2 rounded-full",
                                u.value === 'critical' ? "bg-rose-500" :
                                u.value === 'high' ? "bg-amber-500" :
                                u.value === 'medium' ? "bg-blue-500" : "bg-slate-400"
                              )} />
                              <span>{u.label}</span>
                            </div>
                            {formData.urgency === u.value && <Check size={18} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7 flex flex-col space-y-8">
                    <div className="space-y-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary font-black text-xs">3</div>
                        <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Detailed Request</label>
                      </div>
                      <textarea
                        required
                        placeholder="Describe your request in detail. Our concierge team is ready to assist with anything from pitch deck reviews to legal introductions..."
                        className="flex-1 w-full glass p-8 rounded-[2.5rem] outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all resize-none text-xl font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 border-2 border-transparent focus:border-brand-primary/20"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting || !formData.message.trim()} 
                      className="w-full py-6 rounded-[2rem] font-black text-2xl shadow-2xl shadow-brand-primary/30 group relative overflow-hidden"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-3">
                        {isSubmitting ? 'Processing...' : 'Send to Concierge'}
                        {!isSubmitting && <ArrowRight size={24} className="group-hover:translate-x-2 transition-transform" />}
                      </span>
                      <div className="absolute inset-0 bg-gradient-to-r from-brand-primary via-emerald-400 to-brand-primary bg-[length:200%_100%] animate-gradient-x opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Request History</h2>
              <div className="px-4 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                {requests.length} Total
              </div>
            </div>
            <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800 mx-8 hidden md:block" />
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-64 glass rounded-[3rem] animate-pulse" />
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-32 glass rounded-[4rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
              <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-8 shadow-inner">
                <Headphones size={40} />
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">Your concierge awaits.</p>
              <p className="text-slate-400 font-medium mt-2">Submit your first request to experience premium support.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {requests.map(req => (
                <Card key={req.id} className="glass p-10 rounded-[3.5rem] hover:shadow-2xl transition-all duration-700 group relative overflow-hidden border-transparent hover:border-brand-primary/10">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                    <Headphones size={120} />
                  </div>

                  <div className="relative space-y-8">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className={cn(
                            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm",
                            req.status === 'pending' ? "bg-amber-100 text-amber-700" :
                            req.status === 'in_progress' ? "bg-blue-100 text-blue-700" :
                            req.status === 'done' ? "bg-emerald-100 text-emerald-700" :
                            "bg-slate-100 text-slate-700"
                          )}>
                            {req.status.replace('_', ' ')}
                          </span>
                          <span className={cn(
                            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm",
                            req.urgency === 'critical' ? "bg-rose-500 text-white" :
                            req.urgency === 'high' ? "bg-amber-500 text-white" :
                            "bg-slate-900 dark:bg-slate-700 text-white"
                          )}>
                            {req.urgency}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                          ID: #{req.id.toString().padStart(4, '0')} • {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-400 group-hover:text-brand-primary transition-colors">
                        <MessageSquare size={20} />
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">{req.area}</h3>
                      <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed font-medium line-clamp-3">
                        {req.message}
                      </p>
                    </div>

                    {req.adminNotes && (
                      <div className="p-6 bg-brand-primary/5 dark:bg-brand-primary/10 rounded-[2rem] border border-brand-primary/20 relative">
                        <div className="absolute -top-3 left-6 px-3 py-1 bg-brand-primary rounded-full text-[8px] font-black text-slate-900 uppercase tracking-widest">
                          Official Response
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 font-bold italic leading-relaxed">
                          "{req.adminNotes}"
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-8 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-3 text-slate-400">
                        <div className="w-2 h-2 rounded-full bg-brand-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Last Update: {new Date(req.updatedAt).toLocaleTimeString()}</span>
                      </div>
                      <button className="flex items-center gap-2 text-brand-primary text-[10px] font-black uppercase tracking-widest hover:gap-3 transition-all">
                        View Full Thread
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Vertical Accents */}
      <div className="fixed left-6 top-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center gap-12 pointer-events-none opacity-20">
        <div className="h-24 w-px bg-slate-400" />
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] [writing-mode:vertical-lr] rotate-180">
          ESTABLISHED 2024
        </span>
        <div className="h-24 w-px bg-slate-400" />
      </div>

      <div className="fixed right-6 top-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center gap-12 pointer-events-none opacity-20">
        <div className="h-24 w-px bg-slate-400" />
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] [writing-mode:vertical-lr]">
          PREMIUM CONCIERGE
        </span>
        <div className="h-24 w-px bg-slate-400" />
      </div>
    </div>
  );
}

function ConciergeRequestsManager() {
  const [requests, setRequests] = useState<ConciergeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchRequests = async () => {
    try {
      const data = await api.get('/api/concierge');
      setRequests(data);
    } catch (err) {
      console.error('Failed to fetch concierge requests', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleUpdateStatus = async (id: number, status: string, adminNotes: string) => {
    setUpdatingId(id);
    try {
      await api.patch(`/api/concierge/${id}`, { status, adminNotes });
      toast.success('Request updated successfully');
      fetchRequests();
    } catch (err) {
      toast.error('Failed to update request');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-500">Loading concierge requests...</div>;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Concierge Requests</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Manage and respond to exclusive member requests.</p>
        </div>
        <div className="px-6 py-2 rounded-full glass border-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-widest">
          {requests.length} Active Requests
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10">
        {requests.map(req => (
          <Card key={req.id} className="glass p-10 rounded-[3.5rem] border-slate-100 dark:border-slate-800 hover:shadow-2xl transition-all duration-500">
            <div className="flex flex-col lg:flex-row gap-12">
              <div className="flex-1 space-y-8">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-[1.5rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-black text-2xl shadow-inner">
                      {req.userName[0]}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{req.userName}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-black text-brand-primary uppercase tracking-widest">{req.userRole}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{req.userEmail}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm",
                      req.status === 'pending' ? "bg-amber-100 text-amber-700" :
                      req.status === 'in_progress' ? "bg-blue-100 text-blue-700" :
                      req.status === 'done' ? "bg-emerald-100 text-emerald-700" :
                      "bg-slate-100 text-slate-700"
                    )}>
                      {req.status.replace('_', ' ')}
                    </span>
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm",
                      req.urgency === 'critical' ? "bg-rose-500 text-white" :
                      req.urgency === 'high' ? "bg-amber-500 text-white" :
                      "bg-slate-900 dark:bg-slate-700 text-white"
                    )}>
                      {req.urgency}
                    </span>
                  </div>
                </div>

                <div className="p-8 bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none">
                    <MessageSquare size={80} />
                  </div>
                  <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.3em] mb-4">Request Area: {req.area}</p>
                  <p className="text-slate-700 dark:text-slate-200 text-lg font-medium leading-relaxed">
                    {req.message}
                  </p>
                </div>
                
                <div className="flex items-center gap-3 text-slate-400">
                  <Clock size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Submitted on {new Date(req.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="w-full lg:w-96 space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Official Response</label>
                  <textarea
                    className="w-full glass p-6 rounded-[2rem] outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all resize-none h-48 text-sm font-medium border-2 border-transparent focus:border-brand-primary/20"
                    placeholder="Provide a response to the member..."
                    defaultValue={req.adminNotes}
                    onBlur={(e) => handleUpdateStatus(req.id, req.status, e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    onClick={() => handleUpdateStatus(req.id, 'in_progress', req.adminNotes || '')}
                    disabled={updatingId === req.id || req.status === 'in_progress'}
                    variant="secondary"
                    className="py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] border-slate-200"
                  >
                    In Progress
                  </Button>
                  <Button 
                    onClick={() => handleUpdateStatus(req.id, 'done', req.adminNotes || '')}
                    disabled={updatingId === req.id || req.status === 'done'}
                    className="py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-emerald-500 hover:bg-emerald-600 shadow-xl shadow-emerald-500/20"
                  >
                    Mark Done
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
        {requests.length === 0 && (
          <div className="text-center py-32 glass rounded-[4rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <p className="text-xl font-black text-slate-500 dark:text-slate-400">No concierge requests to manage.</p>
            <p className="text-slate-400 mt-2">All members are currently satisfied.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminCMSView({ user, isPremium, setIsSubscriptionModalOpen }: { user: User, isPremium: boolean, setIsSubscriptionModalOpen: (open: boolean) => void }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'startups' | 'content' | 'waitlist' | 'users' | 'settings' | 'sorecruit' | 'badges' | 'organizations' | 'sowallet' | 'concierge'>('overview');
  const [startups, setStartups] = useState<User[]>([]);
  const [waitlist, setWaitlist] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allOrganizations, setAllOrganizations] = useState<any[]>([]);
  const [badgeRequests, setBadgeRequests] = useState<any[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [waitlistEnabled, setWaitlistEnabled] = useState(true);
  const [douzanCoupon, setDouzanCoupon] = useState('');
  const [isAddingOrg, setIsAddingOrg] = useState(false);
  const [newOrg, setNewOrg] = useState({
    name: '',
    website: '',
    yearFounded: '',
    location: '',
    sector: '',
    product: '',
    description: '',
    founderIds: [] as number[]
  });

  const fetchStartups = async () => {
    const data = await api.get('/api/users/by-role/Startup Founder');
    setStartups(data);
  };

  const fetchOrganizations = async () => {
    const data = await api.get('/api/startups');
    setAllOrganizations(data);
  };

  const fetchWaitlist = async () => {
    const data = await api.get('/api/users/waitlist');
    setWaitlist(data);
  };

  const fetchAllUsers = async () => {
    const data = await api.get('/api/staff/users');
    setAllUsers(data);
  };

  const fetchWaitlistSettings = async () => {
    try {
      const data = await api.get('/api/settings/waitlist');
      setWaitlistEnabled(data.enabled);
    } catch (e: any) { if (e?.message === 'PREMIUM_REQUIRED') return;
      console.error("Failed to fetch waitlist settings", e);
    }
  };

  const fetchSettings = async () => {
    try {
      const data = await api.get('/api/settings/coupon');
      setDouzanCoupon(data.coupon || '');
    } catch (e: any) {
      console.error("Failed to fetch settings", e);
    }
  };

  useEffect(() => {
    if (activeTab === 'startups') {
      fetchStartups();
    } else if (activeTab === 'waitlist') {
      fetchWaitlist();
      fetchWaitlistSettings();
    } else if (activeTab === 'users') {
      fetchAllUsers();
    } else if (activeTab === 'settings') {
      fetchSettings();
    } else if (activeTab === 'badges') {
      fetchBadgeRequests();
    } else if (activeTab === 'organizations') {
      fetchOrganizations();
      fetchAllUsers();
    }
  }, [activeTab]);

  const fetchBadgeRequests = async () => {
    try {
      const data = await api.get('/api/badge-requests');
      setBadgeRequests(data);
    } catch (e: any) {
      console.error("Failed to fetch badge requests", e);
    }
  };

  const handleBadgeRequest = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await api.put(`/api/badge-requests/${id}`, { status });
      toast.success(`Badge request ${status}`);
      fetchBadgeRequests();
    } catch (e: any) {
      toast.error(`Failed to update badge request: ${e.message}`);
    }
  };

  const toggleWaitlist = async () => {
    try {
      await api.post('/api/settings/waitlist', { enabled: !waitlistEnabled });
      setWaitlistEnabled(!waitlistEnabled);
    } catch (e: any) { if (e?.message === 'PREMIUM_REQUIRED') return;
      toast.error("Failed to update waitlist setting.");
    }
  };

  const saveSettings = async () => {
    try {
      await api.post('/api/settings/coupon', { coupon: douzanCoupon });
      toast.success("Settings saved successfully!");
    } catch (e: any) {
      toast.error("Failed to save settings.");
    }
  };

  const toggleVerification = async (startupId: number, currentStatus: number) => {
    await api.patch(`/api/users/${startupId}/verify`, { isVerified: currentStatus === 1 ? 0 : 1 });
    fetchStartups();
  };

  const updateStatus = async (userId: number, status: 'approved' | 'rejected') => {
    await api.patch(`/api/users/${userId}/status`, { status });
    fetchWaitlist();
  };

  const toggleUserActive = async (userId: number) => {
    await api.patch(`/api/staff/users/${userId}/toggle-active`, {});
    fetchAllUsers();
  };

  const toggleUserExempt = async (userId: number) => {
    await api.patch(`/api/staff/users/${userId}/toggle-exempt`, {});
    fetchAllUsers();
  };

  const deleteOrganization = async (id: number) => {
    try {
      await api.delete(`/api/startups/${id}`);
      toast.success("Organization deleted successfully!");
      fetchOrganizations();
    } catch (e: any) {
      toast.error(`Failed to delete organization: ${e.message}`);
    }
  };

  const handleAddOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/startups', newOrg);
      toast.success("Organization added successfully!");
      setIsAddingOrg(false);
      setNewOrg({
        name: '',
        website: '',
        yearFounded: '',
        location: '',
        sector: '',
        product: '',
        description: '',
        founderIds: []
      });
      fetchOrganizations();
    } catch (e: any) {
      toast.error(`Failed to add organization: ${e.message}`);
    }
  };

  const filteredUsers = allUsers.filter(u => 
    u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Admin CMS</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage platform content and user permissions.</p>
        </div>
        {activeTab !== 'overview' && (
          <Button 
            variant="secondary" 
            className="rounded-xl px-6 flex items-center gap-2 border-slate-200" 
            onClick={() => setActiveTab('overview')}
          >
            <ArrowLeft size={18} />
            Back to Overview
          </Button>
        )}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mb-8 group-hover:scale-110 transition-transform">
              <Users size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Startup Verification</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Verify or unverify startup founders on the platform.</p>
            <Button className="w-full py-4 rounded-2xl font-bold shadow-lg shadow-brand-primary/10" onClick={() => setActiveTab('startups')}>Manage Startups</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/20 rounded-2xl flex items-center justify-center text-amber-600 mb-8 group-hover:scale-110 transition-transform">
              <Clock size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Waitlist Management</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Approve or reject new user registrations.</p>
            <Button className="w-full py-4 rounded-2xl font-bold bg-amber-500 hover:bg-amber-600 shadow-lg shadow-amber-500/10" onClick={() => setActiveTab('waitlist')}>Manage Waitlist</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center text-indigo-600 mb-8 group-hover:scale-110 transition-transform">
              <Shield size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">User Management</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Manage user accounts, suspensions, and payment exemptions.</p>
            <Button className="w-full py-4 rounded-2xl font-bold bg-indigo-500 hover:bg-indigo-600 shadow-lg shadow-indigo-500/10 text-white" onClick={() => setActiveTab('users')}>Manage Users</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-emerald-600 mb-8 group-hover:scale-110 transition-transform">
              <Layout size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Platform Content</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Edit opportunities, legal items, and mentor lists.</p>
            <Button variant="secondary" className="w-full py-4 rounded-2xl font-bold border-slate-200" onClick={() => setActiveTab('content')}>Edit Content</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/20 rounded-2xl flex items-center justify-center text-rose-600 mb-8 group-hover:scale-110 transition-transform">
              <Settings size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Platform Settings</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Configure coupons, waitlists, and other global settings.</p>
            <Button variant="secondary" className="w-full py-4 rounded-2xl font-bold border-slate-200" onClick={() => setActiveTab('settings')}>Manage Settings</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/20 rounded-2xl flex items-center justify-center text-teal-600 mb-8 group-hover:scale-110 transition-transform">
              <Briefcase size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">SOrecruit</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Manage startup recruitment requests and profile matches.</p>
            <Button variant="secondary" className="w-full py-4 rounded-2xl font-bold border-slate-200" onClick={() => setActiveTab('sorecruit')}>Manage Recruitment</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/20 rounded-2xl flex items-center justify-center text-yellow-600 mb-8 group-hover:scale-110 transition-transform">
              <Award size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Badge Requests</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Review and approve badge requests from startups.</p>
            <Button variant="secondary" className="w-full py-4 rounded-2xl font-bold border-slate-200" onClick={() => setActiveTab('badges')}>Manage Badges</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-2xl flex items-center justify-center text-orange-600 mb-8 group-hover:scale-110 transition-transform">
              <Building2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Organization Directory</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Manage the list of organizations and startups.</p>
            <Button variant="secondary" className="w-full py-4 rounded-2xl font-bold border-slate-200" onClick={() => setActiveTab('organizations')}>Manage Organizations</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-blue-100 dark:bg-slate-900/20 rounded-2xl flex items-center justify-center text-blue-600 mb-8 group-hover:scale-110 transition-transform">
              <WalletIcon size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">SO Wallet</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">View and download user transaction summaries.</p>
            <Button variant="secondary" className="w-full py-4 rounded-2xl font-bold border-slate-200" onClick={() => setActiveTab('sowallet')}>Manage Wallets</Button>
          </Card>

          <Card className="p-10 border-none shadow-lg rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 hover:shadow-2xl transition-all duration-500 group">
            <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mb-8 group-hover:scale-110 transition-transform">
              <Headphones size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">SO Concierge</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">Manage 24/7 concierge requests from users.</p>
            <Button variant="secondary" className="w-full py-4 rounded-2xl font-bold border-slate-200" onClick={() => setActiveTab('concierge')}>Manage Concierge</Button>
          </Card>
        </div>
      )}

      {activeTab === 'startups' && (
        <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
          <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Startup Verification Queue</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Founder</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Email</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {startups.map(startup => (
                  <tr key={startup.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all group">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-inner flex items-center justify-center text-slate-400 font-bold text-xl">
                          {startup.avatar ? (
                            <img src={startup.avatar} alt={startup.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            startup.name ? startup.name[0] : '?'
                          )}
                        </div>
                        <span className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors flex items-center gap-2">
                          {startup.name}
                          <UserBadgeIcon badge={startup.badge} />
                        </span>
                      </div>
                    </td>
                    <td className="px-10 py-6 font-mono text-sm text-slate-500">{startup.email}</td>
                    <td className="px-10 py-6">
                      {startup.isVerified === 1 ? (
                        <span className="bg-emerald-100 text-emerald-700 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm">Verified</span>
                      ) : (
                        <span className="bg-slate-100 text-slate-500 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm">Unverified</span>
                      )}
                    </td>
                    <td className="px-10 py-6 text-right">
                      <Button 
                        variant={startup.isVerified === 1 ? 'secondary' : 'primary'} 
                        className={cn(
                          "text-[10px] font-bold px-6 py-2 rounded-xl uppercase tracking-widest",
                          startup.isVerified === 1 ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "shadow-lg shadow-brand-primary/20"
                        )}
                        onClick={() => toggleVerification(startup.id, startup.isVerified || 0)}
                      >
                        {startup.isVerified === 1 ? 'Revoke Verification' : 'Grant Verification'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'waitlist' && (
        <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
          <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">User Waitlist Queue</h2>
            <div className="flex items-center gap-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 px-6 py-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Waitlist Mode</span>
              <button 
                onClick={toggleWaitlist}
                className={cn(
                  "relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary/50",
                  waitlistEnabled ? "bg-amber-500" : "bg-slate-200 dark:bg-slate-700"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-md",
                    waitlistEnabled ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
              <span className={cn("text-xs font-bold", waitlistEnabled ? "text-amber-600" : "text-slate-400")}>
                {waitlistEnabled ? "ON" : "OFF"}
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">User</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Role</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Email</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {waitlist.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-10 py-24 text-center">
                      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-6">
                        <Inbox size={32} />
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 font-bold text-lg">Waitlist is currently empty.</p>
                    </td>
                  </tr>
                ) : (
                  waitlist.map(user => (
                    <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all group">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-inner flex items-center justify-center text-slate-400 font-bold text-xl">
                            {user.avatar ? (
                              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              user.name ? user.name[0] : '?'
                            )}
                          </div>
                          <span className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors flex items-center gap-2">
                            {user.name}
                            <UserBadgeIcon badge={user.badge} />
                          </span>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <span className="bg-slate-900 text-white px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm">{user.role || 'Pending'}</span>
                      </td>
                      <td className="px-10 py-6 font-mono text-sm text-slate-500">{user.email}</td>
                      <td className="px-10 py-6 text-right">
                        <div className="flex justify-end gap-3">
                          <Button 
                            className="text-[10px] font-bold px-6 py-2 rounded-xl uppercase tracking-widest bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20"
                            onClick={() => updateStatus(user.id, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button 
                            variant="secondary" 
                            className="text-[10px] font-bold px-6 py-2 rounded-xl uppercase tracking-widest border-rose-200 text-rose-600 hover:bg-rose-50"
                            onClick={() => updateStatus(user.id, 'rejected')}
                          >
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'users' && (
        <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
          <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">User Management</h2>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search users..." 
                className="w-full pl-10 pr-4 py-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">User</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Role</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Subscription</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all group">
                    <td className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors flex items-center gap-2">
                          {u.name}
                          <UserBadgeIcon badge={u.badge} />
                        </span>
                        <span className="text-xs text-slate-500 font-mono">{u.email}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full">{u.role}</span>
                    </td>
                    <td className="px-10 py-6">
                      {u.isActive === 1 ? (
                        <span className="bg-emerald-100 text-emerald-700 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full">Active</span>
                      ) : (
                        <span className="bg-rose-100 text-rose-700 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full">Suspended</span>
                      )}
                    </td>
                    <td className="px-10 py-6">
                      <div className="flex flex-col gap-1">
                        {u.subscriptionStatus === 'active' ? (
                          <span className="text-emerald-600 text-xs font-bold">Paid</span>
                        ) : (
                          <span className="text-slate-400 text-xs font-bold">Unpaid</span>
                        )}
                        {u.isPaymentExempt === 1 && (
                          <span className="text-amber-600 text-[10px] font-bold uppercase tracking-wider">Exempt</span>
                        )}
                      </div>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="secondary" 
                          className="text-[10px] font-bold px-4 py-2 rounded-xl uppercase tracking-widest"
                          onClick={() => toggleUserExempt(u.id)}
                        >
                          {u.isPaymentExempt === 1 ? 'Remove Exemption' : 'Make Exempt'}
                        </Button>
                        <Button 
                          variant={u.isActive === 1 ? 'secondary' : 'primary'} 
                          className={cn(
                            "text-[10px] font-bold px-4 py-2 rounded-xl uppercase tracking-widest",
                            u.isActive === 1 ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "bg-emerald-500 hover:bg-emerald-600 text-white"
                          )}
                          onClick={() => toggleUserActive(u.id)}
                        >
                          {u.isActive === 1 ? 'Suspend' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'content' && <ContentManagement user={user} />}

      {activeTab === 'settings' && (
        <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
          <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Platform Settings</h2>
          </div>
          <div className="p-10">
            <div className="max-w-xl">
              <div className="mb-8">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Douzan Tools Free Coupon Code</label>
                <input
                  type="text"
                  value={douzanCoupon}
                  onChange={(e) => setDouzanCoupon(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
                  placeholder="e.g. FREE2026"
                />
                <p className="text-xs text-slate-500 mt-2">Users can enter this code to download Douzan documents for free.</p>
              </div>
              <Button onClick={saveSettings} className="px-8 py-3 rounded-xl font-bold shadow-lg shadow-brand-primary/20">
                Save Settings
              </Button>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'sorecruit' && (
        <div className="mt-8">
          <SOrecruitView user={user} isPremium={isPremium} setIsSubscriptionModalOpen={setIsSubscriptionModalOpen} />
        </div>
      )}

      {activeTab === 'badges' && (
        <Card className="p-0 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20 overflow-hidden">
          <div className="p-10 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Badge Requests</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">User</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Badge</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Information</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Status</th>
                  <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {badgeRequests.map(request => (
                  <tr key={request.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all group">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-inner flex items-center justify-center text-slate-400 font-bold text-xl">
                          {request.userAvatar ? (
                            <img src={request.userAvatar} alt={request.userName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            request.userName ? request.userName[0] : '?'
                          )}
                        </div>
                        <div>
                          <span className="block text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors flex items-center gap-2">
                            {request.userName}
                            <UserBadgeIcon badge={request.userBadge} />
                          </span>
                          <span className="block text-xs text-slate-500">{request.userEmail}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className="capitalize font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <UserBadgeIcon badge={request.badgeType} />
                        {request.badgeType}
                      </span>
                    </td>
                    <td className="px-10 py-6 max-w-xs">
                      <p className="text-sm text-slate-600 dark:text-slate-400 truncate" title={request.information}>
                        {request.information}
                      </p>
                    </td>
                    <td className="px-10 py-6">
                      <span className={cn(
                        "px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm",
                        request.status === 'pending' ? "bg-amber-100 text-amber-700" :
                        request.status === 'approved' ? "bg-emerald-100 text-emerald-700" :
                        "bg-rose-100 text-rose-700"
                      )}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-10 py-6 text-right">
                      {request.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="primary" 
                            size="sm" 
                            className="rounded-xl px-4 bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20"
                            onClick={() => handleBadgeRequest(request.id, 'approved')}
                          >
                            <Check size={16} />
                          </Button>
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="rounded-xl px-4 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 border-slate-200"
                            onClick={() => handleBadgeRequest(request.id, 'rejected')}
                          >
                            <X size={16} />
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {badgeRequests.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-10 py-12 text-center text-slate-500 dark:text-slate-400 font-medium">
                      No badge requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'organizations' && (
        <div className="space-y-8">
          <Card className="p-10 border-none shadow-2xl rounded-[2.5rem] bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/20">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Organization Directory</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Manage all organizations and startups on the platform.</p>
              </div>
              <Button 
                variant="primary" 
                className="rounded-2xl px-8 py-4 flex items-center gap-3 shadow-xl shadow-brand-primary/20"
                onClick={() => setIsAddingOrg(true)}
              >
                <Plus size={20} />
                Add Organization
              </Button>
            </div>

            {isAddingOrg && (
              <Card className="p-8 border-2 border-brand-primary/20 bg-brand-primary/5 rounded-3xl mb-10">
                <form onSubmit={handleAddOrg} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Name</label>
                      <input 
                        type="text" 
                        required
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 focus:ring-2 focus:ring-brand-primary outline-none"
                        value={newOrg.name}
                        onChange={e => setNewOrg({...newOrg, name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Website</label>
                      <input 
                        type="url" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 focus:ring-2 focus:ring-brand-primary outline-none"
                        value={newOrg.website}
                        onChange={e => setNewOrg({...newOrg, website: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Year Founded</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 focus:ring-2 focus:ring-brand-primary outline-none"
                        value={newOrg.yearFounded}
                        onChange={e => setNewOrg({...newOrg, yearFounded: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Location</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 focus:ring-2 focus:ring-brand-primary outline-none"
                        value={newOrg.location}
                        onChange={e => setNewOrg({...newOrg, location: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Sector</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 focus:ring-2 focus:ring-brand-primary outline-none"
                        value={newOrg.sector}
                        onChange={e => setNewOrg({...newOrg, sector: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Founders (Max 7)</label>
                      <div className="flex gap-2 mb-2 flex-wrap">
                        {newOrg.founderIds.map(id => {
                          const u = allUsers.find(user => user.id === id);
                          return (
                            <div key={id} className="flex items-center gap-2 bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-lg text-sm font-bold">
                              {u?.name}
                              <button 
                                type="button"
                                onClick={() => setNewOrg({...newOrg, founderIds: newOrg.founderIds.filter(fid => fid !== id)})}
                                className="hover:text-rose-500"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                      <select 
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 focus:ring-2 focus:ring-brand-primary outline-none"
                        value=""
                        onChange={e => {
                          const id = parseInt(e.target.value);
                          if (id && !newOrg.founderIds.includes(id) && newOrg.founderIds.length < 7) {
                            setNewOrg({...newOrg, founderIds: [...newOrg.founderIds, id]});
                          }
                        }}
                        disabled={newOrg.founderIds.length >= 7}
                      >
                        <option value="">Add Founder...</option>
                        {allUsers.map(u => (
                          <option key={u.id} value={u.id} disabled={newOrg.founderIds.includes(u.id)}>{u.name} ({u.email})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Description</label>
                    <textarea 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white/20 dark:border-slate-700/20 focus:ring-2 focus:ring-brand-primary outline-none h-32"
                      value={newOrg.description}
                      onChange={e => setNewOrg({...newOrg, description: e.target.value})}
                    />
                  </div>
                  <div className="flex justify-end gap-4">
                    <Button variant="secondary" type="button" onClick={() => setIsAddingOrg(false)}>Cancel</Button>
                    <Button variant="primary" type="submit">Create Organization</Button>
                  </div>
                </form>
              </Card>
            )}

            <div className="overflow-x-auto -mx-10">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50">
                    <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Organization</th>
                    <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Sector</th>
                    <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Location</th>
                    <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Members</th>
                    <th className="px-10 py-6 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {allOrganizations.map(org => (
                    <tr key={org.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all group">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-inner flex items-center justify-center text-slate-400 font-bold text-xl">
                            {org.logo ? (
                              <img src={org.logo} alt={org.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              org.name ? org.name[0] : '?'
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-primary transition-colors">
                              {org.name}
                            </span>
                            <span className="text-xs text-slate-500">{org.website}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{org.sector}</span>
                      </td>
                      <td className="px-10 py-6">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{org.location}</span>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex -space-x-2">
                          {org.members?.slice(0, 3).map((m: any) => (
                            <div key={m.id} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 overflow-hidden" title={m.name}>
                              {m.avatar ? (
                                <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-400">{m.name?.[0]}</div>
                              )}
                            </div>
                          ))}
                          {org.members?.length > 3 && (
                            <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300">
                              +{org.members.length - 3}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-10 py-6 text-right">
                        <Button 
                          variant="secondary" 
                          className="text-rose-600 hover:bg-rose-50 border-rose-100 rounded-xl px-4 py-2 flex items-center gap-2 ml-auto"
                          onClick={() => deleteOrganization(org.id)}
                        >
                          <Trash2 size={16} />
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'sowallet' && <SOWalletAdminView />}

      {activeTab === 'concierge' && <ConciergeRequestsManager />}
    </div>
  );
}
