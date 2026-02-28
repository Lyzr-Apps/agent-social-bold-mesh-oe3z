'use client'

import { useState, useMemo } from 'react'
import { FiArrowLeft, FiCopy, FiCheck, FiImage, FiChevronDown, FiChevronUp, FiX } from 'react-icons/fi'
import { FaLinkedin, FaTwitter, FaInstagram } from 'react-icons/fa'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { copyToClipboard } from '@/lib/clipboard'

export interface PostData {
  id: string
  platform: 'linkedin' | 'twitter' | 'instagram'
  day: string
  date: string
  caption: string
  hashtags: string[]
  posting_time: string
  content_type: string
  engagement_hook: string
  thread_tweets?: string[]
  carousel_slides?: string[]
  visual_concept?: string
  generatedImageUrl?: string
}

interface CalendarReviewSectionProps {
  strategySummary: string
  weekStartDate: string
  posts: PostData[]
  onBack: () => void
  onGenerateVisuals: (postIds: string[]) => Promise<void>
  onUpdatePost: (id: string, updates: Partial<PostData>) => void
  visualLoading: boolean
  campaignName: string
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function PlatformIcon({ platform, size }: { platform: string; size?: string }) {
  const cls = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5'
  if (platform === 'linkedin') return <FaLinkedin className={cls} style={{ color: '#0A66C2' }} />
  if (platform === 'twitter') return <FaTwitter className={cls} />
  if (platform === 'instagram') return <FaInstagram className={cls} style={{ color: 'hsl(0 80% 45%)' }} />
  return null
}

function platformBorder(platform: string) {
  if (platform === 'linkedin') return '#0A66C2'
  if (platform === 'twitter') return '#000'
  return 'hsl(0 80% 45%)'
}

export default function CalendarReviewSection({
  strategySummary,
  weekStartDate,
  posts,
  onBack,
  onGenerateVisuals,
  onUpdatePost,
  visualLoading,
  campaignName,
}: CalendarReviewSectionProps) {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)
  const [selectedForVisual, setSelectedForVisual] = useState<Set<string>>(new Set())
  const [platformFilter, setPlatformFilter] = useState<Set<string>>(new Set(['linkedin', 'twitter', 'instagram']))
  const [showStrategy, setShowStrategy] = useState(false)
  const [copied, setCopied] = useState(false)

  const selectedPost = useMemo(() => posts.find(p => p.id === selectedPostId), [posts, selectedPostId])

  const filteredPosts = useMemo(() => {
    return posts.filter(p => platformFilter.has(p.platform))
  }, [posts, platformFilter])

  const postsByDay = useMemo(() => {
    const map: Record<string, PostData[]> = {}
    for (const day of DAYS) map[day] = []
    for (const post of filteredPosts) {
      const dayKey = post.day || ''
      const matched = DAYS.find(d => d.toLowerCase() === dayKey.toLowerCase())
      if (matched) map[matched].push(post)
    }
    return map
  }, [filteredPosts])

  const toggleVisualSelect = (id: string) => {
    setSelectedForVisual(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const togglePlatform = (p: string) => {
    setPlatformFilter(prev => {
      const next = new Set(prev)
      if (next.has(p) && next.size > 1) next.delete(p)
      else next.add(p)
      return next
    })
  }

  const handleCopyAll = async () => {
    const lines: string[] = [`Campaign: ${campaignName}`, `Week of: ${weekStartDate}`, '']
    if (strategySummary) lines.push(`Strategy: ${strategySummary}`, '')
    for (const day of DAYS) {
      const dayPosts = postsByDay[day]
      if (!dayPosts || dayPosts.length === 0) continue
      lines.push(`--- ${day} ---`)
      for (const p of dayPosts) {
        lines.push(`[${p.platform.toUpperCase()}] ${p.posting_time} | ${p.content_type}`)
        lines.push(p.caption)
        if (Array.isArray(p.hashtags) && p.hashtags.length > 0) lines.push(p.hashtags.join(' '))
        lines.push('')
      }
    }
    const success = await copyToClipboard(lines.join('\n'))
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="flex-1 flex overflow-hidden" style={{ background: 'hsl(0 0% 98%)' }}>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: 'hsl(0 0% 85%)' }}>
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="flex items-center gap-2 text-sm hover:underline" style={{ color: 'hsl(0 0% 40%)' }}>
              <FiArrowLeft className="w-4 h-4" />
              Dashboard
            </button>
            <Separator orientation="vertical" className="h-5" />
            <h2 className="text-lg font-bold" style={{ letterSpacing: '-0.02em' }}>{campaignName}</h2>
            <span className="text-xs" style={{ color: 'hsl(0 0% 40%)' }}>Week of {weekStartDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyAll} style={{ borderRadius: 0 }}>
              {copied ? <FiCheck className="w-3.5 h-3.5 mr-1.5" /> : <FiCopy className="w-3.5 h-3.5 mr-1.5" />}
              {copied ? 'Copied' : 'Copy All'}
            </Button>
            <Button
              size="sm"
              disabled={selectedForVisual.size === 0 || visualLoading}
              onClick={() => onGenerateVisuals(Array.from(selectedForVisual))}
              style={{ borderRadius: 0, background: 'hsl(0 0% 8%)', color: 'hsl(0 0% 98%)' }}
            >
              {visualLoading ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent animate-spin" style={{ borderRadius: '50%' }} />
                  Generating...
                </span>
              ) : (
                <>
                  <FiImage className="w-3.5 h-3.5 mr-1.5" />
                  Generate Visuals ({selectedForVisual.size})
                </>
              )}
            </Button>
          </div>
        </div>

        {strategySummary && (
          <div className="px-4 pt-3 flex-shrink-0">
            <button onClick={() => setShowStrategy(!showStrategy)} className="flex items-center gap-2 text-xs font-medium" style={{ color: 'hsl(0 0% 40%)' }}>
              {showStrategy ? <FiChevronUp className="w-3.5 h-3.5" /> : <FiChevronDown className="w-3.5 h-3.5" />}
              Strategy Summary
            </button>
            {showStrategy && (
              <div className="mt-2 p-3 text-xs border" style={{ borderColor: 'hsl(0 0% 85%)', background: 'hsl(0 0% 100%)', lineHeight: 1.7 }}>
                {strategySummary}
              </div>
            )}
          </div>
        )}

        <div className="px-4 pt-3 pb-2 flex items-center gap-2 flex-shrink-0">
          <span className="text-xs font-medium mr-1" style={{ color: 'hsl(0 0% 40%)' }}>Filter:</span>
          {[
            { id: 'linkedin', label: 'LinkedIn', icon: <FaLinkedin className="w-3 h-3" style={{ color: '#0A66C2' }} /> },
            { id: 'twitter', label: 'Twitter', icon: <FaTwitter className="w-3 h-3" /> },
            { id: 'instagram', label: 'Instagram', icon: <FaInstagram className="w-3 h-3" style={{ color: 'hsl(0 80% 45%)' }} /> },
          ].map(p => (
            <button
              key={p.id}
              onClick={() => togglePlatform(p.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border transition-colors ${platformFilter.has(p.id) ? 'bg-foreground text-background border-foreground' : 'border-border hover:bg-muted'}`}
              style={{ borderRadius: 0 }}
            >
              {p.icon}
              {p.label}
            </button>
          ))}
        </div>

        <ScrollArea className="flex-1 px-4 pb-4">
          <div className="grid grid-cols-7 gap-2 min-w-[900px]">
            {DAYS.map(day => (
              <div key={day} className="min-w-[120px]">
                <div className="text-xs font-semibold uppercase tracking-wider py-2 text-center" style={{ color: 'hsl(0 0% 40%)' }}>
                  {day}
                </div>
                <div className="space-y-2">
                  {(postsByDay[day] ?? []).length === 0 ? (
                    <div className="h-16 border border-dashed flex items-center justify-center" style={{ borderColor: 'hsl(0 0% 88%)' }}>
                      <span className="text-[10px]" style={{ color: 'hsl(0 0% 75%)' }}>No posts</span>
                    </div>
                  ) : (
                    (postsByDay[day] ?? []).map(post => (
                      <Card
                        key={post.id}
                        className={`border cursor-pointer transition-all hover:border-foreground ${selectedPostId === post.id ? 'ring-2 ring-foreground' : ''}`}
                        style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)', borderLeft: `3px solid ${platformBorder(post.platform)}` }}
                        onClick={() => setSelectedPostId(post.id)}
                      >
                        <CardContent className="p-2.5">
                          <div className="flex items-center justify-between mb-1.5">
                            <PlatformIcon platform={post.platform} />
                            <div onClick={e => e.stopPropagation()}>
                              <Checkbox
                                checked={selectedForVisual.has(post.id)}
                                onCheckedChange={() => toggleVisualSelect(post.id)}
                                className="w-3.5 h-3.5"
                              />
                            </div>
                          </div>
                          <p className="text-[11px] line-clamp-2 mb-1.5" style={{ lineHeight: 1.5 }}>
                            {post.caption?.slice(0, 80) ?? ''}
                            {(post.caption?.length ?? 0) > 80 ? '...' : ''}
                          </p>
                          {Array.isArray(post.hashtags) && post.hashtags.length > 0 && (
                            <div className="flex flex-wrap gap-0.5 mb-1.5">
                              {post.hashtags.slice(0, 3).map((h, i) => (
                                <span key={i} className="text-[9px] px-1 py-0.5" style={{ background: 'hsl(0 0% 94%)', color: 'hsl(0 0% 40%)' }}>
                                  {h}
                                </span>
                              ))}
                              {post.hashtags.length > 3 && (
                                <span className="text-[9px] px-1 py-0.5" style={{ color: 'hsl(0 0% 50%)' }}>
                                  +{post.hashtags.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-medium" style={{ color: 'hsl(0 0% 40%)' }}>{post.posting_time ?? ''}</span>
                            <span className="text-[9px] font-medium px-1.5 py-0.5" style={{ background: 'hsl(0 0% 94%)', color: 'hsl(0 0% 30%)' }}>
                              {post.content_type ?? ''}
                            </span>
                          </div>
                          {post.generatedImageUrl && (
                            <div className="mt-1.5">
                              <img src={post.generatedImageUrl} alt="Generated visual" className="w-full h-16 object-cover" style={{ borderRadius: 0 }} />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {selectedPost && (
        <div className="w-80 border-l flex-shrink-0 flex flex-col overflow-hidden" style={{ borderColor: 'hsl(0 0% 85%)', background: 'hsl(0 0% 100%)' }}>
          <div className="p-4 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: 'hsl(0 0% 85%)' }}>
            <div className="flex items-center gap-2">
              <PlatformIcon platform={selectedPost.platform} size="lg" />
              <div>
                <p className="text-sm font-semibold">{selectedPost.day}</p>
                <p className="text-[11px]" style={{ color: 'hsl(0 0% 40%)' }}>{selectedPost.date}</p>
              </div>
            </div>
            <button onClick={() => setSelectedPostId(null)} className="p-1 hover:bg-muted">
              <FiX className="w-4 h-4" />
            </button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {selectedPost.generatedImageUrl && (
                <div>
                  <Label className="text-xs font-medium mb-1.5 block">Generated Visual</Label>
                  <img src={selectedPost.generatedImageUrl} alt="Visual" className="w-full h-40 object-cover border" style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }} />
                </div>
              )}
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Caption</Label>
                <Textarea
                  value={selectedPost.caption ?? ''}
                  onChange={e => onUpdatePost(selectedPost.id, { caption: e.target.value })}
                  rows={6}
                  style={{ borderRadius: 0, lineHeight: 1.7, fontSize: '13px' }}
                />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Hashtags</Label>
                <Input
                  value={Array.isArray(selectedPost.hashtags) ? selectedPost.hashtags.join(' ') : ''}
                  onChange={e => onUpdatePost(selectedPost.id, { hashtags: e.target.value.split(/\s+/).filter(Boolean) })}
                  style={{ borderRadius: 0 }}
                />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Posting Time</Label>
                <Input
                  value={selectedPost.posting_time ?? ''}
                  onChange={e => onUpdatePost(selectedPost.id, { posting_time: e.target.value })}
                  style={{ borderRadius: 0 }}
                />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Content Type</Label>
                <span className="text-sm px-2 py-1 border inline-block" style={{ borderColor: 'hsl(0 0% 85%)' }}>{selectedPost.content_type ?? ''}</span>
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Engagement Hook</Label>
                <p className="text-xs" style={{ color: 'hsl(0 0% 30%)', lineHeight: 1.7 }}>{selectedPost.engagement_hook ?? 'N/A'}</p>
              </div>
              {selectedPost.platform === 'twitter' && Array.isArray(selectedPost.thread_tweets) && selectedPost.thread_tweets.length > 0 && (
                <div>
                  <Label className="text-xs font-medium mb-1.5 block">Thread Tweets</Label>
                  <div className="space-y-2">
                    {selectedPost.thread_tweets.map((tweet, i) => (
                      <div key={i} className="p-2 border text-xs" style={{ borderColor: 'hsl(0 0% 85%)', lineHeight: 1.7 }}>
                        <span className="font-medium" style={{ color: 'hsl(0 0% 40%)' }}>{i + 1}.</span> {tweet}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedPost.platform === 'instagram' && Array.isArray(selectedPost.carousel_slides) && selectedPost.carousel_slides.length > 0 && (
                <div>
                  <Label className="text-xs font-medium mb-1.5 block">Carousel Slides</Label>
                  <div className="space-y-2">
                    {selectedPost.carousel_slides.map((slide, i) => (
                      <div key={i} className="p-2 border text-xs" style={{ borderColor: 'hsl(0 0% 85%)', lineHeight: 1.7 }}>
                        <span className="font-medium" style={{ color: 'hsl(0 0% 40%)' }}>Slide {i + 1}:</span> {slide}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedPost.platform === 'instagram' && selectedPost.visual_concept && (
                <div>
                  <Label className="text-xs font-medium mb-1.5 block">Visual Concept</Label>
                  <p className="text-xs" style={{ color: 'hsl(0 0% 30%)', lineHeight: 1.7 }}>{selectedPost.visual_concept}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}
