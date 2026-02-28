'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import SidebarNav from './sections/SidebarNav'
import type { Campaign } from './sections/SidebarNav'
import DashboardSection from './sections/DashboardSection'
import ContentBriefSection from './sections/ContentBriefSection'
import type { BriefFormData } from './sections/ContentBriefSection'
import CalendarReviewSection from './sections/CalendarReviewSection'
import type { PostData } from './sections/CalendarReviewSection'

// Agent IDs
const STRATEGY_MANAGER_ID = '69a2b28f066df7573dd9762b'
const VISUAL_CONCEPT_ID = '69a2b29ee11595840592fac1'

// Theme
const THEME_VARS: React.CSSProperties = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--secondary-foreground': '0 0% 12%',
  '--accent': '0 80% 45%',
  '--accent-foreground': '0 0% 98%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--border': '0 0% 85%',
  '--input': '0 0% 80%',
  '--radius': '0rem',
} as React.CSSProperties

// LocalStorage helpers
const LS_KEY = 'socialflow_campaigns'

function loadCampaigns(): Campaign[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveCampaigns(campaigns: Campaign[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(campaigns))
  } catch { /* ignore */ }
}

// Post ID generator
let postIdCounter = 0
function nextPostId() {
  postIdCounter++
  return `post-${postIdCounter}-${Math.floor(Math.random() * 9999)}`
}

// Parse manager response into PostData[]
function parseCalendarData(data: any): PostData[] {
  const posts: PostData[] = []
  const platforms = data?.platforms
  if (!platforms) return posts

  const linkedinPosts = Array.isArray(platforms?.linkedin?.posts) ? platforms.linkedin.posts : []
  const twitterPosts = Array.isArray(platforms?.twitter?.posts) ? platforms.twitter.posts : []
  const instagramPosts = Array.isArray(platforms?.instagram?.posts) ? platforms.instagram.posts : []

  for (const p of linkedinPosts) {
    posts.push({
      id: nextPostId(),
      platform: 'linkedin',
      day: p?.day ?? '',
      date: p?.date ?? '',
      caption: p?.caption ?? '',
      hashtags: Array.isArray(p?.hashtags) ? p.hashtags : [],
      posting_time: p?.posting_time ?? '',
      content_type: p?.content_type ?? 'text',
      engagement_hook: p?.engagement_hook ?? '',
    })
  }
  for (const p of twitterPosts) {
    posts.push({
      id: nextPostId(),
      platform: 'twitter',
      day: p?.day ?? '',
      date: p?.date ?? '',
      caption: p?.caption ?? '',
      hashtags: Array.isArray(p?.hashtags) ? p.hashtags : [],
      posting_time: p?.posting_time ?? '',
      content_type: p?.content_type ?? 'tweet',
      engagement_hook: p?.engagement_hook ?? '',
      thread_tweets: Array.isArray(p?.thread_tweets) ? p.thread_tweets : [],
    })
  }
  for (const p of instagramPosts) {
    posts.push({
      id: nextPostId(),
      platform: 'instagram',
      day: p?.day ?? '',
      date: p?.date ?? '',
      caption: p?.caption ?? '',
      hashtags: Array.isArray(p?.hashtags) ? p.hashtags : [],
      posting_time: p?.posting_time ?? '',
      content_type: p?.content_type ?? 'post',
      engagement_hook: p?.engagement_hook ?? '',
      carousel_slides: Array.isArray(p?.carousel_slides) ? p.carousel_slides : [],
      visual_concept: p?.visual_concept ?? '',
    })
  }
  return posts
}

// ErrorBoundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'brief' | 'calendar'>('dashboard')
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [activeCampaignId, setActiveCampaignId] = useState<string | null>(null)
  const [posts, setPosts] = useState<PostData[]>([])
  const [strategySummary, setStrategySummary] = useState('')
  const [weekStartDate, setWeekStartDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [visualLoading, setVisualLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [showSample, setShowSample] = useState(false)

  useEffect(() => {
    setCampaigns(loadCampaigns())
  }, [])

  useEffect(() => {
    if (campaigns.length > 0) saveCampaigns(campaigns)
  }, [campaigns])

  const handleNavigate = useCallback((screen: 'dashboard' | 'brief' | 'calendar') => {
    setActiveScreen(screen)
    setError(null)
  }, [])

  const handleSelectCampaign = useCallback((id: string) => {
    const campaign = campaigns.find(c => c.id === id)
    if (campaign && campaign.calendarData) {
      setActiveCampaignId(id)
      const parsedPosts = parseCalendarData(campaign.calendarData)
      setPosts(parsedPosts)
      setStrategySummary(campaign.strategySummary ?? '')
      setWeekStartDate(campaign.weekStart)
      setActiveScreen('calendar')
    }
  }, [campaigns])

  const handleGenerate = useCallback(async (brief: BriefFormData) => {
    setLoading(true)
    setError(null)
    setActiveAgentId(STRATEGY_MANAGER_ID)

    const message = [
      `Brand: ${brief.brandName}`,
      `Product/Service: ${brief.productDescription}`,
      brief.contentThemes.length > 0 ? `Content Themes: ${brief.contentThemes.join(', ')}` : '',
      `Platforms: ${brief.platforms.join(', ')}`,
      `Tone: ${brief.tone}`,
      brief.targetAudience ? `Target Audience: ${brief.targetAudience}` : '',
      `Week Start Date: ${brief.weekStartDate}`,
      brief.specialInstructions ? `Special Instructions: ${brief.specialInstructions}` : '',
      'Generate a complete 7-day social media content calendar.',
    ].filter(Boolean).join('\n')

    try {
      const result = await callAIAgent(message, STRATEGY_MANAGER_ID)
      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result
        const summary = data?.strategy_summary ?? ''
        const wsd = data?.week_start_date ?? brief.weekStartDate
        const parsedPosts = parseCalendarData(data)

        setStrategySummary(summary)
        setWeekStartDate(wsd)
        setPosts(parsedPosts)

        const newCampaign: Campaign = {
          id: `campaign-${Date.now()}`,
          name: `${brief.brandName} - Week of ${brief.weekStartDate}`,
          brandName: brief.brandName,
          status: 'generated',
          createdAt: new Date().toISOString().split('T')[0],
          weekStart: wsd,
          platforms: brief.platforms,
          strategySummary: summary,
          calendarData: data,
        }
        setActiveCampaignId(newCampaign.id)
        setCampaigns(prev => {
          const next = [newCampaign, ...prev]
          saveCampaigns(next)
          return next
        })
        setActiveScreen('calendar')
      } else {
        setError(result?.error ?? 'Failed to generate content. Please try again.')
      }
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [])

  const handleGenerateVisuals = useCallback(async (postIds: string[]) => {
    setVisualLoading(true)
    setActiveAgentId(VISUAL_CONCEPT_ID)

    for (const pid of postIds) {
      const post = posts.find(p => p.id === pid)
      if (!post) continue

      const prompt = [
        `Create a social media visual for ${post.platform}.`,
        `Caption: ${post.caption?.slice(0, 200) ?? ''}`,
        post.visual_concept ? `Visual concept: ${post.visual_concept}` : '',
        `Content type: ${post.content_type ?? 'post'}`,
        `Make it professional, modern, and engaging.`,
      ].filter(Boolean).join(' ')

      try {
        const result = await callAIAgent(prompt, VISUAL_CONCEPT_ID)
        if (result.success) {
          const imageFiles = result?.module_outputs?.artifact_files
          if (Array.isArray(imageFiles) && imageFiles.length > 0) {
            const imageUrl = imageFiles[0]?.file_url ?? ''
            if (imageUrl) {
              setPosts(prev => prev.map(p => p.id === pid ? { ...p, generatedImageUrl: imageUrl } : p))
            }
          }
        }
      } catch {
        // Skip failed visual generation silently
      }
    }

    setVisualLoading(false)
    setActiveAgentId(null)
  }, [posts])

  const handleUpdatePost = useCallback((id: string, updates: Partial<PostData>) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
  }, [])

  const currentCampaign = campaigns.find(c => c.id === activeCampaignId)
  const campaignName = currentCampaign?.name ?? 'Untitled Campaign'

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground flex font-sans">
        <SidebarNav
          activeScreen={activeScreen}
          campaigns={campaigns}
          onNavigate={handleNavigate}
          onSelectCampaign={handleSelectCampaign}
          activeAgentId={activeAgentId}
        />
        <main className="flex-1 flex overflow-hidden">
          {activeScreen === 'dashboard' && (
            <DashboardSection
              campaigns={campaigns}
              onNewCampaign={() => handleNavigate('brief')}
              onSelectCampaign={handleSelectCampaign}
              showSample={showSample}
              onToggleSample={setShowSample}
            />
          )}
          {activeScreen === 'brief' && (
            <ContentBriefSection
              onBack={() => handleNavigate('dashboard')}
              onGenerate={handleGenerate}
              loading={loading}
              error={error}
            />
          )}
          {activeScreen === 'calendar' && (
            <CalendarReviewSection
              strategySummary={strategySummary}
              weekStartDate={weekStartDate}
              posts={posts}
              onBack={() => handleNavigate('dashboard')}
              onGenerateVisuals={handleGenerateVisuals}
              onUpdatePost={handleUpdatePost}
              visualLoading={visualLoading}
              campaignName={campaignName}
            />
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}
