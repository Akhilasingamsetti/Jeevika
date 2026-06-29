import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, ThumbsUp, MessageCircle, Send, PlusCircle, 
  X, HelpCircle, CheckCircle, Search, User, MapPin, BadgeHelp, 
  Sparkles, Filter, ShieldCheck, Languages, AlertCircle, ChevronRight 
} from 'lucide-react';
import { User as UserType } from '../types';

interface ForumReply {
  id: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  location: string;
  text: string;
  createdAt: string;
  isVerified?: boolean;
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  category: string;
  authorName: string;
  authorRole: string;
  authorAvatar: string;
  location: string;
  createdAt: string;
  upvotes: number;
  userHasUpvoted?: boolean;
  replies: ForumReply[];
}

interface CommunityForumProps {
  currentUser: UserType;
}

const FORUM_CATEGORIES = [
  'All Threads',
  'Jobs & Work',
  'Agriculture & APMC',
  'Welfare & Schemes',
  'Business & Ledger',
  'Plumbing & Trades',
  'Women Guild'
];

export default function CommunityForum({ currentUser }: CommunityForumProps) {
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<ForumPost[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Threads');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activePost, setActivePost] = useState<ForumPost | null>(null);
  const [newCommentText, setNewCommentText] = useState<string>('');
  
  // Post Creation States
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newContent, setNewContent] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Jobs & Work');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Language Support
  const [lang, setLang] = useState<string>('English');

  // Load Seed Posts
  useEffect(() => {
    const seedPosts: ForumPost[] = [
      {
        id: 'post-1',
        title: 'New plumbing sub-contracts available in Noida Sector 62',
        content: 'I have secured a larger residential plumbing sub-contract. Looking for 3 certified plumbers who can carry out domestic PVC line installation. Daily wage ₹750, immediate payout. Please contact Rajesh Gupta or apply directly via Jeevika.',
        category: 'Jobs & Work',
        authorName: 'Rajesh Gupta',
        authorRole: 'employer',
        authorAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop&crop=faces',
        location: 'Noida, Sector 150',
        createdAt: '2 hours ago',
        upvotes: 14,
        userHasUpvoted: false,
        replies: [
          {
            id: 'rep-1',
            authorName: 'Ramesh Kumar',
            authorRole: 'worker',
            authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces',
            location: 'New Delhi, Okhla Phase 3',
            text: 'I am interested in this contract, Rajesh-ji! I completed the Domestic Pipeline Management NSDC certification on Jeevika yesterday and have my own insulation tools.',
            createdAt: '1 hour ago',
            isVerified: true
          }
        ]
      },
      {
        id: 'post-2',
        title: 'Has anyone received the Lakhpati Didi seed capital first tranche?',
        content: 'Our Self-Help Group (SHG) submitted the loan-free seed capital paperwork 3 weeks ago for our localized spices unit. Wanted to ask if other groups here have received direct bank transfers (DBT) and how long verification took.',
        category: 'Women Guild',
        authorName: 'Sita Devi',
        authorRole: 'worker',
        authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=faces',
        location: 'Bihar, Patna District',
        createdAt: '5 hours ago',
        upvotes: 21,
        userHasUpvoted: false,
        replies: [
          {
            id: 'rep-2',
            authorName: 'Asha Patil',
            authorRole: 'worker',
            authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=faces',
            location: 'Maharashtra, Wardha',
            text: 'Yes Sita-ji, our SHG received ₹1,00,000 last Thursday. Verification took about 20 days. Make sure your Aadhaar is fully linked to the Bank passbook else DBT gets bounced!',
            createdAt: '3 hours ago',
            isVerified: true
          }
        ]
      },
      {
        id: 'post-3',
        title: 'APMC Wheat (MSP) Price increase and best buyers directory',
        content: 'Government has bumped the MSP for Wheat to ₹2,275 per quintal. Beware of local middle-men offering lower rates near Greater Noida block. Let us coordinate and sell collectively at the mandi to avoid high transport commissions.',
        category: 'Agriculture & APMC',
        authorName: 'Harpreet Singh',
        authorRole: 'worker',
        authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces',
        location: 'Punjab, Bathinda',
        createdAt: '1 day ago',
        upvotes: 38,
        userHasUpvoted: false,
        replies: [
          {
            id: 'rep-3',
            authorName: 'Sanjay Yadav',
            authorRole: 'worker',
            authorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=faces',
            location: 'Uttar Pradesh, Bulandshahr',
            text: 'Spot on, Harpreet! We are pooling 4 tractor loads this Wednesday. If other nearby farmers want to join our load to cut logistics cost, respond here.',
            createdAt: '18 hours ago',
            isVerified: false
          }
        ]
      }
    ];

    setPosts(seedPosts);
  }, []);

  // Filtering Logic
  useEffect(() => {
    let result = posts;
    if (selectedCategory !== 'All Threads') {
      result = result.filter(p => p.category === selectedCategory);
    }
    if (searchTerm) {
      result = result.filter(p => 
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredPosts(result);
  }, [posts, selectedCategory, searchTerm]);

  // Handle upvote
  const handleUpvote = (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const hasUpvoted = !post.userHasUpvoted;
        return {
          ...post,
          upvotes: post.upvotes + (hasUpvoted ? 1 : -1),
          userHasUpvoted: hasUpvoted
        };
      }
      return post;
    }));
  };

  // Submit comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !activePost) return;

    const newReply: ForumReply = {
      id: `rep-${Date.now()}`,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      authorAvatar: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=faces',
      location: currentUser.location || 'New Delhi, India',
      text: newCommentText,
      createdAt: 'Just now',
      isVerified: currentUser.aadhaarVerified
    };

    const updatedPosts = posts.map(post => {
      if (post.id === activePost.id) {
        return {
          ...post,
          replies: [...post.replies, newReply]
        };
      }
      return post;
    });

    setPosts(updatedPosts);
    setActivePost({
      ...activePost,
      replies: [...activePost.replies, newReply]
    });
    setNewCommentText('');
  };

  // Submit new thread
  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setIsSubmitting(true);
    
    setTimeout(() => {
      const newPost: ForumPost = {
        id: `post-${Date.now()}`,
        title: newTitle,
        content: newContent,
        category: newCategory,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        authorAvatar: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=faces',
        location: currentUser.location || 'New Delhi, India',
        createdAt: 'Just now',
        upvotes: 1,
        userHasUpvoted: true,
        replies: []
      };

      setPosts([newPost, ...posts]);
      setNewTitle('');
      setNewContent('');
      setIsSubmitting(false);
      setShowCreateModal(false);
    }, 600);
  };

  return (
    <div id="community-forum-root" className="space-y-6 text-left">
      {/* Top Banner Control */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-950 p-6 rounded-3xl border border-blue-800 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">Jeevika Worker Shramik Forum</span>
          </div>
          <h2 className="text-xl font-black tracking-tight">Shramik Community Guild & Open Market</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            A verified space for blue-collar workers, micro-business holders, and contractors to share local jobs, ask trade-related questions, and coordinate transport.
          </p>
        </div>

        <button 
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 px-5 py-2.5 rounded-2xl text-xs font-black transition-all active:scale-95 shadow-md z-10 font-sans tracking-wide shrink-0"
        >
          <PlusCircle className="h-4.5 w-4.5" /> Start New Thread
        </button>
      </div>

      {/* Control Panel: Search & Categories */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div className="md:col-span-1 relative">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <Filter className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
          {FORUM_CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === category 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Main Forum Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Feed of Threads */}
        <div className="lg:col-span-2 space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-150 text-center space-y-3">
              <BadgeHelp className="h-12 w-12 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700">No threads found</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Be the first to ask a trade question or share local sub-contract opportunities by clicking "Start New Thread".</p>
            </div>
          ) : (
            filteredPosts.map(post => {
              const isActive = activePost?.id === post.id;
              return (
                <motion.div
                  key={post.id}
                  onClick={() => setActivePost(post)}
                  className={`bg-white rounded-2xl p-5 border cursor-pointer transition-all ${
                    isActive 
                      ? 'border-blue-500 ring-2 ring-blue-50' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  whileHover={{ y: -1 }}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-4 flex-wrap">
                      <div className="flex items-center gap-2.5">
                        <img 
                          src={post.authorAvatar} 
                          alt={post.authorName} 
                          className="h-8 w-8 rounded-full object-cover border border-slate-100"
                          referrerPolicy="no-referrer"
                        />
                        <div className="text-left leading-none">
                          <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                            {post.authorName}
                            {post.authorRole === 'employer' && (
                              <span className="text-[8px] font-black bg-blue-50 text-blue-600 border border-blue-100 px-1 py-0.2 rounded uppercase">Employer</span>
                            )}
                          </p>
                          <span className="text-[9px] text-slate-400 flex items-center gap-0.5 mt-0.5">
                            <MapPin className="h-2.5 w-2.5" /> {post.location}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200/50">
                          {post.category}
                        </span>
                        <span className="text-[9px] font-semibold text-slate-400">{post.createdAt}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 leading-tight">
                        {post.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {post.content}
                      </p>
                    </div>

                    {/* Footer Interactions */}
                    <div className="flex justify-between items-center pt-2.5 border-t border-slate-100">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => handleUpvote(post.id, e)}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                            post.userHasUpvoted 
                              ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                              : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-150'
                          }`}
                        >
                          <ThumbsUp className={`h-3.5 w-3.5 ${post.userHasUpvoted ? 'fill-amber-500 text-amber-600' : ''}`} />
                          <span>{post.upvotes}</span>
                        </button>

                        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 px-2 py-1">
                          <MessageCircle className="h-3.5 w-3.5 text-slate-400" />
                          <span>{post.replies.length} replies</span>
                        </span>
                      </div>

                      <span className="text-[10px] font-black text-blue-600 flex items-center gap-0.5 hover:underline">
                        Join Discussion <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Right Side: Conversation Thread Details */}
        <div className="lg:col-span-1">
          {activePost ? (
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5 sticky top-24">
              <div className="flex justify-between items-start gap-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5" /> Active Thread
                </h4>
                <button 
                  onClick={() => setActivePost(null)}
                  className="p-1.5 hover:bg-slate-50 border border-slate-100 rounded-xl transition-all"
                  title="Close discussion"
                >
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>

              {/* Thread Creator */}
              <div className="space-y-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <img 
                    src={activePost.authorAvatar} 
                    alt={activePost.authorName} 
                    className="h-8 w-8 rounded-full object-cover border"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-left leading-none">
                    <p className="text-xs font-bold text-slate-800">{activePost.authorName}</p>
                    <span className="text-[9px] text-slate-400 flex items-center gap-0.5 mt-0.5">
                      <MapPin className="h-2.5 w-2.5" /> {activePost.location}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-900 leading-snug">{activePost.title}</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-sans">{activePost.content}</p>
                </div>
              </div>

              {/* Comments Feed */}
              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Responses ({activePost.replies.length})</h5>
                {activePost.replies.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic py-4 text-center">No replies yet. Be the first to answer!</p>
                ) : (
                  <div className="space-y-3">
                    {activePost.replies.map(reply => (
                      <div key={reply.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-left space-y-1.5">
                        <div className="flex justify-between items-center flex-wrap gap-2">
                          <div className="flex items-center gap-1.5">
                            <img 
                              src={reply.authorAvatar} 
                              alt={reply.authorName} 
                              className="h-5 w-5 rounded-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-[10px] font-bold text-slate-800 flex items-center gap-0.5">
                              {reply.authorName}
                              {reply.isVerified && <ShieldCheck className="h-3 w-3 text-emerald-500 fill-emerald-50/10" />}
                            </span>
                          </div>
                          <span className="text-[8px] text-slate-400">{reply.createdAt}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{reply.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reply Input Form */}
              <form onSubmit={handleAddComment} className="pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-150 focus-within:ring-1 focus-within:ring-blue-500">
                  <input 
                    type="text"
                    placeholder="Type an answer / advice..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    className="flex-1 bg-transparent text-xs text-slate-800 focus:outline-hidden placeholder-slate-400 pl-1.5"
                  />
                  <button 
                    type="submit"
                    disabled={!newCommentText.trim()}
                    className="p-1.5 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 rounded-xl transition-all active:scale-90 shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200/80 rounded-3xl p-8 text-center text-slate-400 text-xs py-20 space-y-2 sticky top-24">
              <MessageSquare className="h-8 w-8 text-slate-300 mx-auto animate-pulse" />
              <p className="font-semibold text-slate-500">No active discussion selected</p>
              <p className="text-[10px] leading-relaxed">Click any thread card on the left to see peer responses, verify contractor details, or contribute your advice.</p>
            </div>
          )}
        </div>
      </div>

      {/* CREATE NEW POST MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            ></motion.div>

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-150 relative z-10 shadow-xl space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="h-5 w-5 text-blue-600" /> Start Livelihood Discussion
                </h3>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="p-1.5 hover:bg-slate-50 border rounded-xl"
                >
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleCreateThread} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-bold text-slate-700"
                  >
                    {FORUM_CATEGORIES.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Thread Title / Headline</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g., Any advice on safety gear reimbursement?"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your Question or Work Details</label>
                  <textarea 
                    required
                    rows={4}
                    placeholder="Provide full details. If sharing an opportunity, include location, wage rate, and skills requested so other workers can apply safely."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-hidden focus:ring-1 focus:ring-blue-500 font-sans"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600 transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all active:scale-95 shadow-md flex items-center gap-1"
                  >
                    {isSubmitting ? 'Posting Thread...' : 'Post Thread'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
