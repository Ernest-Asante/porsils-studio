import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Bookmark,
  Heart,
  Loader2,
  MessageCircle,
  PartyPopper,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest, formatDateTime } from '../utils/api'
import { getOwnerAvatar } from '../data/owners'

const FEED_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'beads', label: 'Beads' },
  { id: 'decoration', label: 'Decoration' },
]

export default function FeedPage({ products = [], onNavigate, onQuickView, onNotify }) {
  const { requireAuthAction } = useAuth()
  const [filter, setFilter] = useState('all')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [openCommentsFor, setOpenCommentsFor] = useState(null)
  const [commentsByPost, setCommentsByPost] = useState({})
  const [commentText, setCommentText] = useState('')
  const [commentBusy, setCommentBusy] = useState(false)

  const loadPosts = async (dept = filter) => {
    setLoading(true)
    const res = await apiRequest(`/api/posts${dept !== 'all' ? `?department=${dept}` : ''}`)
    if (res.ok && Array.isArray(res.data?.posts)) {
      setPosts(res.data.posts)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadPosts(filter)
  }, [filter])

  const handleToggleLike = (post) => {
    requireAuthAction('Sign in to like posts', async () => {
      const res = await apiRequest(`/api/posts/${post.postId}/like`, { method: 'POST' })
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) =>
            p.postId === post.postId
              ? { ...p, likedByMe: res.data.liked, likesCount: res.data.likesCount }
              : p
          )
        )
      }
    })
  }

  const handleToggleSave = (post) => {
    requireAuthAction('Sign in to save posts to your favourites', async () => {
      const res = await apiRequest(`/api/saved/posts/${post.postId}`, { method: 'POST' })
      if (res.ok) {
        setPosts((prev) =>
          prev.map((p) => (p.postId === post.postId ? { ...p, savedByMe: res.data.saved } : p))
        )
        onNotify?.(res.data.saved ? 'Saved to favourites' : 'Removed from saved')
      }
    })
  }

  const handleShare = async (post) => {
    const shareUrl = `${window.location.origin}/feed#${post.postId}`
    try {
      if (navigator.share) {
        await navigator.share({ title: `${post.authorName} on Porsils Studio`, text: post.caption, url: shareUrl })
      } else {
        await navigator.clipboard.writeText(shareUrl)
        onNotify?.('Post link copied!')
      }
    } catch {}
  }

  const handleToggleComments = async (postId) => {
    if (openCommentsFor === postId) {
      setOpenCommentsFor(null)
      return
    }
    setOpenCommentsFor(postId)
    const res = await apiRequest(`/api/posts/${postId}/comments`)
    if (res.ok && Array.isArray(res.data?.comments)) {
      setCommentsByPost((prev) => ({ ...prev, [postId]: res.data.comments }))
    }
  }

  const handleAddComment = (postId) => {
    const text = commentText.trim()
    if (!text) return
    requireAuthAction('Sign in to comment on posts', async () => {
      setCommentBusy(true)
      const res = await apiRequest(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      })
      setCommentBusy(false)
      if (res.ok && res.data?.comment) {
        setCommentsByPost((prev) => ({
          ...prev,
          [postId]: [...(prev[postId] || []), res.data.comment],
        }))
        setPosts((prev) =>
          prev.map((p) =>
            p.postId === postId ? { ...p, commentsCount: (Number(p.commentsCount) || 0) + 1 } : p
          )
        )
        setCommentText('')
      }
    })
  }

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition cursor-pointer mb-3 py-2 -mt-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </button>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#DB2777] dark:text-[#F472B6]">
            <Sparkles className="h-3.5 w-3.5" /> Atelier Feed
          </span>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-light text-zinc-950 dark:text-white leading-[1.04]">
            Latest from the{' '}
            <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Studio</span>
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Official creations, collections, and completed events straight from our department managers.
          </p>
        </div>

        <div className="mb-7 flex flex-wrap gap-2">
          {FEED_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-5 py-2 text-xs uppercase tracking-[0.14em] transition cursor-pointer ${
                filter === f.id
                  ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold shadow'
                  : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="glass-panel rounded-3xl py-16 text-center text-zinc-500">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-[#EC4899]" />
            Loading studio feed...
          </div>
        ) : posts.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 text-center px-4">
            <p className="font-serif text-2xl text-zinc-950 dark:text-white">No posts yet.</p>
            <p className="mt-1.5 text-xs text-zinc-500">
              Our Fashion, Beads, and Decoration managers will share new work here soon.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => {
              const linkedProduct =
                Array.isArray(post.relatedProductIds) && post.relatedProductIds.length > 0
                  ? products.find((p) => p.id === post.relatedProductIds[0])
                  : null
              const postComments = commentsByPost[post.postId] || []
              return (
                <article
                  key={post.postId}
                  id={post.postId}
                  className="glass-panel rounded-[2rem] overflow-hidden"
                >
                  {/* Author Header */}
                  <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={post.authorAvatar || getOwnerAvatar({ firstName: post.authorName })}
                        alt={post.authorName}
                        className="h-10 w-10 rounded-full object-cover border border-[#EC4899]/40 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-950 dark:text-white truncate">
                          {post.authorName}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate">
                          {post.authorRole} · {formatDateTime(post.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {post.promoLabel && (
                        <span className="rounded-full bg-[#EC4899]/15 px-2.5 py-0.5 text-[10px] font-medium text-[#BE185D] dark:text-[#FBCFE8]">
                          {post.promoLabel}
                        </span>
                      )}
                      <span className="rounded-full border border-zinc-900/12 dark:border-white/12 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-300">
                        {post.department}
                      </span>
                    </div>
                  </div>

                  {/* Media */}
                  {Array.isArray(post.media) && post.media.length > 0 && (
                    <div
                      className={`grid gap-1 bg-black/20 ${
                        post.media.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                      }`}
                    >
                      {post.media.slice(0, 4).map((url, i) => (
                        <img
                          key={`${post.postId}-m-${i}`}
                          src={url}
                          alt=""
                          className={`w-full object-cover ${
                            post.media.length === 1 ? 'max-h-[520px]' : 'h-64'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Caption + Shopping CTA */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {post.caption && (
                      <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-line">
                        {post.caption}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {post.priceLabel && (
                        <span className="font-serif text-xl text-[#DB2777] dark:text-[#FBCFE8] mr-2">
                          {post.priceLabel}
                        </span>
                      )}
                      {linkedProduct && (
                        <button
                          onClick={() => onQuickView?.(linkedProduct)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> View Product
                        </button>
                      )}
                      {post.department === 'decoration' && (
                        <button
                          onClick={() => onNavigate('/decoration')}
                          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
                        >
                          <PartyPopper className="h-3.5 w-3.5" /> Request a Quote
                        </button>
                      )}
                    </div>

                    {/* Engagement Bar */}
                    <div className="flex items-center justify-between pt-3 border-t border-zinc-900/[0.08] dark:border-white/[0.08]">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => handleToggleLike(post)}
                          className={`inline-flex items-center gap-1.5 text-xs transition cursor-pointer ${
                            post.likedByMe
                              ? 'text-[#EC4899] font-semibold'
                              : 'text-zinc-600 dark:text-zinc-400 hover:text-[#EC4899]'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-[#EC4899]' : ''}`} />
                          {post.likesCount || 0}
                        </button>
                        <button
                          onClick={() => handleToggleComments(post.postId)}
                          className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:text-[#EC4899] cursor-pointer"
                        >
                          <MessageCircle className="h-4 w-4" />
                          {post.commentsCount || 0}
                        </button>
                        <button
                          onClick={() => handleShare(post)}
                          className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:text-[#EC4899] cursor-pointer"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleToggleSave(post)}
                        className={`inline-flex items-center gap-1 text-xs cursor-pointer ${
                          post.savedByMe
                            ? 'text-[#EC4899]'
                            : 'text-zinc-500 hover:text-[#EC4899]'
                        }`}
                        aria-label="Save post"
                      >
                        <Bookmark className={`h-4 w-4 ${post.savedByMe ? 'fill-[#EC4899]' : ''}`} />
                      </button>
                    </div>

                    {/* Expandable Comments */}
                    <AnimatePresence>
                      {openCommentsFor === post.postId && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden pt-3 border-t border-zinc-900/[0.06] dark:border-white/[0.06] space-y-3"
                        >
                          {postComments.length === 0 ? (
                            <p className="text-xs text-zinc-500">Be the first to comment.</p>
                          ) : (
                            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                              {postComments.map((c) => (
                                <div key={c.commentId} className="rounded-xl bg-zinc-900/[0.03] dark:bg-white/[0.03] px-3 py-2 text-xs">
                                  <span className="font-semibold text-zinc-950 dark:text-white mr-2">
                                    {c.userName}
                                  </span>
                                  <span className="text-zinc-700 dark:text-zinc-300">{c.text}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              placeholder="Write a comment..."
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddComment(post.postId)
                              }}
                              className="flex-1 rounded-full border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2 text-xs text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                            />
                            <button
                              type="button"
                              disabled={commentBusy}
                              onClick={() => handleAddComment(post.postId)}
                              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white cursor-pointer"
                            >
                              <Send className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
