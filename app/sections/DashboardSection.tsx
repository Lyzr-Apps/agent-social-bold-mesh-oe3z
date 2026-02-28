'use client'

import { FiPlusCircle, FiCalendar, FiClock } from 'react-icons/fi'
import { FaLinkedin, FaTwitter, FaInstagram } from 'react-icons/fa'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import type { Campaign } from './SidebarNav'

interface DashboardSectionProps {
  campaigns: Campaign[]
  onNewCampaign: () => void
  onSelectCampaign: (id: string) => void
  showSample: boolean
  onToggleSample: (v: boolean) => void
}

const SAMPLE_CAMPAIGNS: Campaign[] = [
  {
    id: 'sample-1',
    name: 'Q1 Product Launch',
    brandName: 'TechVision',
    status: 'complete',
    createdAt: '2026-02-20',
    weekStart: '2026-02-23',
    platforms: ['linkedin', 'twitter', 'instagram'],
  },
  {
    id: 'sample-2',
    name: 'Brand Awareness Sprint',
    brandName: 'EcoWear',
    status: 'generated',
    createdAt: '2026-02-25',
    weekStart: '2026-03-02',
    platforms: ['linkedin', 'twitter'],
  },
  {
    id: 'sample-3',
    name: 'Holiday Campaign',
    brandName: 'GiftBox',
    status: 'draft',
    createdAt: '2026-02-27',
    weekStart: '2026-03-09',
    platforms: ['instagram'],
  },
]

function PlatformIcon({ platform }: { platform: string }) {
  if (platform === 'linkedin') return <FaLinkedin className="w-3.5 h-3.5" style={{ color: '#0A66C2' }} />
  if (platform === 'twitter') return <FaTwitter className="w-3.5 h-3.5" />
  if (platform === 'instagram') return <FaInstagram className="w-3.5 h-3.5" style={{ color: 'hsl(0 80% 45%)' }} />
  return null
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string }> = {
    draft: { bg: 'hsl(0 0% 92%)', color: 'hsl(0 0% 30%)' },
    generated: { bg: 'hsl(217 91% 92%)', color: 'hsl(217 91% 40%)' },
    complete: { bg: 'hsl(142 71% 92%)', color: 'hsl(142 71% 30%)' },
  }
  const s = styles[status] ?? styles.draft
  return (
    <span className="text-[11px] font-medium px-2 py-0.5 uppercase tracking-wider" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  )
}

export default function DashboardSection({
  campaigns,
  onNewCampaign,
  onSelectCampaign,
  showSample,
  onToggleSample,
}: DashboardSectionProps) {
  const displayCampaigns = showSample ? SAMPLE_CAMPAIGNS : campaigns

  return (
    <div className="flex-1 p-8 overflow-y-auto" style={{ background: 'hsl(0 0% 98%)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>Campaigns</h2>
            <p className="text-sm mt-1" style={{ color: 'hsl(0 0% 40%)' }}>Manage your social media content campaigns</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch id="sample-toggle" checked={showSample} onCheckedChange={onToggleSample} />
              <Label htmlFor="sample-toggle" className="text-xs" style={{ color: 'hsl(0 0% 40%)' }}>Sample Data</Label>
            </div>
            <Button onClick={onNewCampaign} style={{ borderRadius: 0, background: 'hsl(0 0% 8%)', color: 'hsl(0 0% 98%)' }}>
              <FiPlusCircle className="w-4 h-4 mr-2" />
              New Campaign
            </Button>
          </div>
        </div>

        {displayCampaigns.length === 0 ? (
          <Card className="border" style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }}>
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 flex items-center justify-center mb-4" style={{ background: 'hsl(0 0% 94%)' }}>
                <FiCalendar className="w-8 h-8" style={{ color: 'hsl(0 0% 40%)' }} />
              </div>
              <h3 className="text-lg font-semibold mb-2">No campaigns yet</h3>
              <p className="text-sm max-w-md mb-6" style={{ color: 'hsl(0 0% 40%)', lineHeight: 1.7 }}>
                Create your first campaign to generate a full week of social media content across LinkedIn, Twitter, and Instagram.
              </p>
              <Button onClick={onNewCampaign} style={{ borderRadius: 0, background: 'hsl(0 0% 8%)', color: 'hsl(0 0% 98%)' }}>
                <FiPlusCircle className="w-4 h-4 mr-2" />
                Create Your First Campaign
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayCampaigns.map((c) => (
              <Card
                key={c.id}
                className="border cursor-pointer transition-colors hover:border-foreground"
                style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }}
                onClick={() => onSelectCampaign(c.id)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base font-semibold" style={{ letterSpacing: '-0.02em' }}>{c.name}</CardTitle>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-xs" style={{ color: 'hsl(0 0% 40%)' }}>{c.brandName}</p>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-1 text-xs" style={{ color: 'hsl(0 0% 40%)' }}>
                      <FiCalendar className="w-3 h-3" />
                      <span>Week of {c.weekStart}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    {Array.isArray(c.platforms) && c.platforms.map((p) => (
                      <PlatformIcon key={p} platform={p} />
                    ))}
                  </div>
                  <div className="flex items-center gap-1 text-[11px]" style={{ color: 'hsl(0 0% 40%)' }}>
                    <FiClock className="w-3 h-3" />
                    <span>Created {c.createdAt}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
