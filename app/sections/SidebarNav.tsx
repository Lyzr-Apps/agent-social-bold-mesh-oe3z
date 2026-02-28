'use client'

import { FiGrid, FiPlusCircle, FiFolder, FiZap } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

export interface Campaign {
  id: string
  name: string
  brandName: string
  status: 'draft' | 'generated' | 'complete'
  createdAt: string
  weekStart: string
  platforms: string[]
  strategySummary?: string
  calendarData?: any
}

interface SidebarNavProps {
  activeScreen: 'dashboard' | 'brief' | 'calendar'
  campaigns: Campaign[]
  onNavigate: (screen: 'dashboard' | 'brief' | 'calendar') => void
  onSelectCampaign: (id: string) => void
  activeAgentId: string | null
}

const AGENTS = [
  { id: '69a2b28f066df7573dd9762b', name: 'Strategy Manager' },
  { id: '69a2b277e11595840592fabf', name: 'LinkedIn Agent' },
  { id: '69a2b2776a12526be6e07066', name: 'Twitter Agent' },
  { id: '69a2b2788dd7affd17fe916a', name: 'Instagram Agent' },
  { id: '69a2b29ee11595840592fac1', name: 'Visual Concept Agent' },
]

export default function SidebarNav({
  activeScreen,
  campaigns,
  onNavigate,
  onSelectCampaign,
  activeAgentId,
}: SidebarNavProps) {
  return (
    <div className="w-64 h-screen flex flex-col border-r border-border" style={{ background: 'hsl(0 0% 96%)' }}>
      <div className="p-6 pb-4">
        <h1 className="font-serif text-xl font-bold tracking-tight" style={{ letterSpacing: '-0.02em' }}>SocialFlow</h1>
        <p className="text-xs mt-1" style={{ color: 'hsl(0 0% 40%)' }}>AI Content Studio</p>
      </div>
      <Separator />
      <nav className="p-3 space-y-1">
        <button
          onClick={() => onNavigate('dashboard')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${activeScreen === 'dashboard' ? 'bg-foreground text-background' : 'text-foreground hover:bg-muted'}`}
          style={{ borderRadius: 0 }}
        >
          <FiGrid className="w-4 h-4" />
          Dashboard
        </button>
        <button
          onClick={() => onNavigate('brief')}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${activeScreen === 'brief' ? 'bg-foreground text-background' : 'text-foreground hover:bg-muted'}`}
          style={{ borderRadius: 0 }}
        >
          <FiPlusCircle className="w-4 h-4" />
          New Campaign
        </button>
      </nav>
      <Separator />
      <div className="px-3 pt-3 pb-1">
        <p className="px-3 text-xs font-medium uppercase tracking-wider" style={{ color: 'hsl(0 0% 40%)' }}>Campaigns</p>
      </div>
      <ScrollArea className="flex-1 px-3">
        {campaigns.length === 0 ? (
          <p className="px-3 py-4 text-xs" style={{ color: 'hsl(0 0% 40%)' }}>No campaigns yet</p>
        ) : (
          <div className="space-y-0.5 pb-4">
            {campaigns.map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectCampaign(c.id)}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors text-left"
                style={{ borderRadius: 0 }}
              >
                <FiFolder className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'hsl(0 0% 40%)' }} />
                <span className="truncate">{c.name}</span>
                <span
                  className="ml-auto text-[10px] font-medium px-1.5 py-0.5 flex-shrink-0"
                  style={{
                    background: c.status === 'complete' ? 'hsl(142 71% 45%)' : c.status === 'generated' ? 'hsl(217 91% 60%)' : 'hsl(0 0% 85%)',
                    color: c.status === 'draft' ? 'hsl(0 0% 20%)' : 'white',
                  }}
                >
                  {c.status}
                </span>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
      <Separator />
      <div className="p-3 space-y-2">
        <p className="px-3 text-xs font-medium uppercase tracking-wider" style={{ color: 'hsl(0 0% 40%)' }}>Agents</p>
        <div className="space-y-1">
          {AGENTS.map((a) => (
            <div key={a.id} className="flex items-center gap-2 px-3 py-1.5 text-xs">
              <span
                className="w-2 h-2 flex-shrink-0"
                style={{
                  borderRadius: '50%',
                  background: activeAgentId === a.id ? 'hsl(142 71% 45%)' : 'hsl(0 0% 80%)',
                  boxShadow: activeAgentId === a.id ? '0 0 6px hsl(142 71% 45%)' : 'none',
                }}
              />
              <span className="truncate" style={{ color: 'hsl(0 0% 40%)' }}>{a.name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="p-3">
        <Button
          variant="outline"
          className="w-full text-xs h-8"
          style={{ borderRadius: 0 }}
          onClick={() => onNavigate('brief')}
        >
          <FiZap className="w-3 h-3 mr-1.5" />
          Quick Generate
        </Button>
      </div>
    </div>
  )
}
