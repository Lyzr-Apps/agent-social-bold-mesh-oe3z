'use client'

import { useState } from 'react'
import { FiArrowLeft, FiSend, FiX } from 'react-icons/fi'
import { FaLinkedin, FaTwitter, FaInstagram } from 'react-icons/fa'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

interface ContentBriefSectionProps {
  onBack: () => void
  onGenerate: (brief: BriefFormData) => Promise<void>
  loading: boolean
  error: string | null
}

export interface BriefFormData {
  brandName: string
  productDescription: string
  contentThemes: string[]
  platforms: string[]
  tone: 'Professional' | 'Casual' | 'Mixed'
  targetAudience: string
  weekStartDate: string
  specialInstructions: string
}

export default function ContentBriefSection({
  onBack,
  onGenerate,
  loading,
  error,
}: ContentBriefSectionProps) {
  const [form, setForm] = useState<BriefFormData>({
    brandName: '',
    productDescription: '',
    contentThemes: [],
    platforms: ['linkedin', 'twitter', 'instagram'],
    tone: 'Professional',
    targetAudience: '',
    weekStartDate: '',
    specialInstructions: '',
  })
  const [themeInput, setThemeInput] = useState('')

  const updateField = <K extends keyof BriefFormData>(key: K, value: BriefFormData[K]) => {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const addTheme = () => {
    const trimmed = themeInput.trim()
    if (trimmed && !form.contentThemes.includes(trimmed)) {
      updateField('contentThemes', [...form.contentThemes, trimmed])
      setThemeInput('')
    }
  }

  const removeTheme = (theme: string) => {
    updateField('contentThemes', form.contentThemes.filter(t => t !== theme))
  }

  const togglePlatform = (p: string) => {
    if (form.platforms.includes(p)) {
      if (form.platforms.length > 1) {
        updateField('platforms', form.platforms.filter(x => x !== p))
      }
    } else {
      updateField('platforms', [...form.platforms, p])
    }
  }

  const canSubmit = form.brandName.trim() && form.productDescription.trim() && form.weekStartDate && !loading

  if (loading) {
    return (
      <div className="flex-1 p-8 overflow-y-auto" style={{ background: 'hsl(0 0% 98%)' }}>
        <div className="max-w-2xl mx-auto space-y-6">
          <Skeleton className="h-8 w-48" style={{ borderRadius: 0 }} />
          <Card className="border" style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }}>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-5 h-5 border-2 border-foreground border-t-transparent animate-spin" style={{ borderRadius: '50%' }} />
                <p className="text-sm font-medium">Generating your content calendar...</p>
              </div>
              <p className="text-xs" style={{ color: 'hsl(0 0% 40%)', lineHeight: 1.7 }}>
                The AI Strategy Manager is coordinating with LinkedIn, Twitter, and Instagram agents to create 7 days of tailored content. This may take a minute.
              </p>
              <Separator />
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <Skeleton key={i} className="h-4 w-full" style={{ borderRadius: 0 }} />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-24 w-full" style={{ borderRadius: 0 }} />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto" style={{ background: 'hsl(0 0% 98%)' }}>
      <div className="max-w-2xl mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-sm mb-6 hover:underline" style={{ color: 'hsl(0 0% 40%)' }}>
          <FiArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <h2 className="text-2xl font-bold tracking-tight mb-1" style={{ letterSpacing: '-0.02em' }}>Content Brief</h2>
        <p className="text-sm mb-8" style={{ color: 'hsl(0 0% 40%)', lineHeight: 1.7 }}>
          Fill in your brand details and preferences to generate a full week of social media content.
        </p>

        {error && (
          <div className="mb-6 p-4 border text-sm" style={{ borderColor: 'hsl(0 80% 45%)', background: 'hsl(0 80% 97%)', color: 'hsl(0 80% 35%)' }}>
            {error}
          </div>
        )}

        <div className="space-y-8">
          <Card className="border" style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }}>
            <CardHeader><CardTitle className="text-base" style={{ letterSpacing: '-0.02em' }}>Brand Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="brandName" className="text-xs font-medium mb-1.5 block">Brand Name *</Label>
                <Input id="brandName" placeholder="e.g. TechVision" value={form.brandName} onChange={e => updateField('brandName', e.target.value)} style={{ borderRadius: 0 }} />
              </div>
              <div>
                <Label htmlFor="productDesc" className="text-xs font-medium mb-1.5 block">Product / Service Description *</Label>
                <Textarea id="productDesc" placeholder="Describe what your brand offers..." value={form.productDescription} onChange={e => updateField('productDescription', e.target.value)} rows={4} style={{ borderRadius: 0 }} />
              </div>
            </CardContent>
          </Card>

          <Card className="border" style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }}>
            <CardHeader><CardTitle className="text-base" style={{ letterSpacing: '-0.02em' }}>Content Strategy</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Content Themes</Label>
                <div className="flex gap-2 mb-2">
                  <Input placeholder="Add a theme (e.g. Innovation)" value={themeInput} onChange={e => setThemeInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTheme() } }} style={{ borderRadius: 0 }} />
                  <Button type="button" variant="outline" onClick={addTheme} style={{ borderRadius: 0 }}>Add</Button>
                </div>
                {form.contentThemes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.contentThemes.map(t => (
                      <span key={t} className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium border" style={{ background: 'hsl(0 0% 94%)', borderColor: 'hsl(0 0% 85%)' }}>
                        {t}
                        <button onClick={() => removeTheme(t)} className="hover:opacity-70"><FiX className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <Label className="text-xs font-medium mb-2 block">Platforms</Label>
                <div className="flex gap-2">
                  {[
                    { id: 'linkedin', label: 'LinkedIn', icon: <FaLinkedin className="w-4 h-4" /> },
                    { id: 'twitter', label: 'Twitter', icon: <FaTwitter className="w-4 h-4" /> },
                    { id: 'instagram', label: 'Instagram', icon: <FaInstagram className="w-4 h-4" /> },
                  ].map(p => (
                    <button
                      key={p.id}
                      onClick={() => togglePlatform(p.id)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border transition-colors ${form.platforms.includes(p.id) ? 'bg-foreground text-background border-foreground' : 'border-border hover:bg-muted'}`}
                      style={{ borderRadius: 0 }}
                    >
                      {p.icon}
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border" style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }}>
            <CardHeader><CardTitle className="text-base" style={{ letterSpacing: '-0.02em' }}>Tone & Audience</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs font-medium mb-2 block">Tone</Label>
                <div className="flex gap-2">
                  {(['Professional', 'Casual', 'Mixed'] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => updateField('tone', t)}
                      className={`px-4 py-2 text-sm font-medium border transition-colors ${form.tone === t ? 'bg-foreground text-background border-foreground' : 'border-border hover:bg-muted'}`}
                      style={{ borderRadius: 0 }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label htmlFor="audience" className="text-xs font-medium mb-1.5 block">Target Audience</Label>
                <Input id="audience" placeholder="e.g. B2B SaaS professionals, 25-45" value={form.targetAudience} onChange={e => updateField('targetAudience', e.target.value)} style={{ borderRadius: 0 }} />
              </div>
            </CardContent>
          </Card>

          <Card className="border" style={{ borderRadius: 0, borderColor: 'hsl(0 0% 85%)' }}>
            <CardHeader><CardTitle className="text-base" style={{ letterSpacing: '-0.02em' }}>Schedule</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="weekStart" className="text-xs font-medium mb-1.5 block">Week Start Date *</Label>
                <Input id="weekStart" type="date" value={form.weekStartDate} onChange={e => updateField('weekStartDate', e.target.value)} style={{ borderRadius: 0 }} />
              </div>
              <div>
                <Label htmlFor="instructions" className="text-xs font-medium mb-1.5 block">Special Instructions</Label>
                <Textarea id="instructions" placeholder="Any specific requirements, upcoming events, or content to avoid..." value={form.specialInstructions} onChange={e => updateField('specialInstructions', e.target.value)} rows={3} style={{ borderRadius: 0 }} />
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={() => onGenerate(form)}
            disabled={!canSubmit}
            className="w-full h-12 text-sm font-medium"
            style={{ borderRadius: 0, background: 'hsl(0 0% 8%)', color: 'hsl(0 0% 98%)' }}
          >
            <FiSend className="w-4 h-4 mr-2" />
            Generate Week&apos;s Content
          </Button>
        </div>
      </div>
    </div>
  )
}
