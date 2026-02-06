'use client'

/**
 * AI-Powered Cold Email Automation Platform
 * Complete multi-screen application with Dashboard, Upload, Email Review, and Results
 */

import { useState, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Upload, Mail, Send, Check, Clock, X, ChevronDown, ChevronUp, Edit, Download, BarChart, ArrowLeft, FileText, Eye } from 'lucide-react'

// Agent IDs
const AGENT_IDS = {
  CAMPAIGN_COORDINATOR: '6985afd72a763ad393eee3f4',
  LEAD_ANALYSIS: '6985af71705117394b7119de',
  EMAIL_STRATEGY: '6985af863b50e9c8d7d7ea38',
  EMAIL_WRITER: '6985af9f3b50e9c8d7d7ea39',
  EMAIL_SENDER: '6985afbde2c0086a4fc43c66',
}

// TypeScript Interfaces based on test_responses
interface Lead {
  lead_id: string
  name: string
  email: string
  company: string
  role: string
  context?: string
  inferred_purpose: 'Sales' | 'Networking' | 'Follow-up' | 'Partnership'
  analysis_notes: string
}

interface EmailStrategy {
  lead_id: string
  tone: 'formal' | 'casual'
  length: 'short' | 'medium'
  cta_type: 'soft' | 'strong'
  reasoning: string
}

interface EmailDraft {
  lead_id: string
  subject_line: string
  email_body: string
  personalization_notes: string
}

interface SendResult {
  lead_id: string
  email: string
  status: 'Sent (Simulated)' | 'Pending' | 'Failed'
  delivery_status: string
  timestamp: string
  notes?: string
}

interface CampaignResult {
  campaign_status: string
  total_leads: number
  leads_analyzed: Lead[]
  strategies_created: EmailStrategy[]
  emails_written: EmailDraft[]
  emails_sent: SendResult[]
  summary?: string
}

interface Campaign {
  id: string
  name: string
  created_at: string
  result: CampaignResult
}

interface CSVRow {
  name: string
  email: string
  company: string
  role: string
  context: string
}

// Screens
type Screen = 'dashboard' | 'upload' | 'review' | 'results'

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard')
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [currentCampaign, setCurrentCampaign] = useState<Campaign | null>(null)
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set())
  const [editedEmails, setEditedEmails] = useState<Map<string, { subject: string; body: string }>>(new Map())
  const [expandedEmails, setExpandedEmails] = useState<Set<string>>(new Set())

  const navigateTo = (screen: Screen, campaign?: Campaign) => {
    setCurrentScreen(screen)
    if (campaign) {
      setCurrentCampaign(campaign)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {currentScreen === 'dashboard' && (
        <DashboardScreen
          campaigns={campaigns}
          onNavigate={navigateTo}
        />
      )}
      {currentScreen === 'upload' && (
        <UploadScreen
          onNavigate={navigateTo}
          setCampaigns={setCampaigns}
          setCurrentCampaign={setCurrentCampaign}
        />
      )}
      {currentScreen === 'review' && currentCampaign && (
        <ReviewScreen
          campaign={currentCampaign}
          selectedEmails={selectedEmails}
          setSelectedEmails={setSelectedEmails}
          editedEmails={editedEmails}
          setEditedEmails={setEditedEmails}
          expandedEmails={expandedEmails}
          setExpandedEmails={setExpandedEmails}
          onNavigate={navigateTo}
          setCurrentCampaign={setCurrentCampaign}
        />
      )}
      {currentScreen === 'results' && currentCampaign && (
        <ResultsScreen
          campaign={currentCampaign}
          onNavigate={navigateTo}
        />
      )}
    </div>
  )
}

// Dashboard Screen
function DashboardScreen({ campaigns, onNavigate }: {
  campaigns: Campaign[]
  onNavigate: (screen: Screen, campaign?: Campaign) => void
}) {
  const totalEmails = campaigns.reduce((sum, c) => sum + c.result.total_leads, 0)
  const totalSent = campaigns.reduce((sum, c) => sum + (c.result.emails_sent?.length || 0), 0)
  const successRate = totalSent > 0 ? ((totalSent / totalEmails) * 100).toFixed(1) : '0'

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center mb-4">
          <Mail className="w-12 h-12 text-blue-600 mr-3" />
          <h1 className="text-5xl font-bold text-gray-900">
            AI-Powered Cold Email Automation
          </h1>
        </div>
        <p className="text-xl text-gray-600 mb-8">
          Generate personalized cold emails at scale with AI-driven strategy and content creation
        </p>
        <Button
          size="lg"
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg"
          onClick={() => onNavigate('upload')}
        >
          <Upload className="w-5 h-5 mr-2" />
          Create New Campaign
        </Button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{campaigns.length}</div>
            <p className="text-xs text-muted-foreground">All-time campaigns created</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Emails Generated</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEmails}</div>
            <p className="text-xs text-muted-foreground">Personalized emails created</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Check className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{successRate}%</div>
            <p className="text-xs text-muted-foreground">Emails successfully sent</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Campaigns */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Campaigns</CardTitle>
          <CardDescription>View and manage your email campaigns</CardDescription>
        </CardHeader>
        <CardContent>
          {campaigns.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No campaigns yet. Create your first campaign to get started!</p>
              <Button onClick={() => onNavigate('upload')}>
                <Upload className="w-4 h-4 mr-2" />
                Create Campaign
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Campaign Name</TableHead>
                  <TableHead>Date Created</TableHead>
                  <TableHead>Leads</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaigns.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell className="font-medium">{campaign.name}</TableCell>
                    <TableCell>{new Date(campaign.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>{campaign.result.total_leads}</TableCell>
                    <TableCell>
                      <Badge variant={campaign.result.campaign_status === 'completed' ? 'default' : 'secondary'}>
                        {campaign.result.campaign_status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onNavigate('review', campaign)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onNavigate('results', campaign)}
                        >
                          <BarChart className="w-4 h-4 mr-1" />
                          Results
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Upload & Generate Screen
function UploadScreen({ onNavigate, setCampaigns, setCurrentCampaign }: {
  onNavigate: (screen: Screen, campaign?: Campaign) => void
  setCampaigns: React.Dispatch<React.SetStateAction<Campaign[]>>
  setCurrentCampaign: React.Dispatch<React.SetStateAction<Campaign | null>>
}) {
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<CSVRow[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file')
      return
    }

    setCsvFile(file)
    setError(null)

    // Parse CSV
    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      const lines = text.split('\n').filter(line => line.trim())

      if (lines.length < 2) {
        setError('CSV file is empty or invalid')
        return
      }

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
      const requiredHeaders = ['name', 'email', 'company', 'role', 'context']
      const hasAllHeaders = requiredHeaders.every(h => headers.includes(h))

      if (!hasAllHeaders) {
        setError(`CSV must have columns: ${requiredHeaders.join(', ')}`)
        return
      }

      const data: CSVRow[] = []
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim())
        if (values.length >= 5) {
          data.push({
            name: values[headers.indexOf('name')],
            email: values[headers.indexOf('email')],
            company: values[headers.indexOf('company')],
            role: values[headers.indexOf('role')],
            context: values[headers.indexOf('context')],
          })
        }
      }

      setCsvData(data)
    }
    reader.readAsText(file)
  }

  const handleGenerateEmails = async () => {
    if (csvData.length === 0) return

    setIsProcessing(true)
    setError(null)

    try {
      // Format message for Campaign Coordinator
      const message = `Process this campaign with ${csvData.length} leads:\n` +
        csvData.map((row, idx) =>
          `${idx + 1}) ${row.name}, ${row.email}, ${row.company}, ${row.role}, ${row.context}`
        ).join('\n')

      const result = await callAIAgent(message, AGENT_IDS.CAMPAIGN_COORDINATOR)

      if (result.success && result.response.status === 'success') {
        const campaignResult = result.response.result as CampaignResult

        // Create new campaign
        const newCampaign: Campaign = {
          id: Date.now().toString(),
          name: `Campaign ${csvData.length} leads - ${new Date().toLocaleDateString()}`,
          created_at: new Date().toISOString(),
          result: campaignResult,
        }

        setCampaigns(prev => [newCampaign, ...prev])
        setCurrentCampaign(newCampaign)
        onNavigate('review', newCampaign)
      } else {
        setError(result.error || 'Failed to generate emails')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred')
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadSampleCSV = () => {
    const sampleCSV = `name,email,company,role,context
John Doe,john@techcorp.com,TechCorp,CTO,Met at AI conference last month
Jane Smith,jane@startup.io,StartupIO,CEO,LinkedIn connection interested in product
Mike Johnson,mike@enterprise.com,Enterprise Inc,VP Sales,Referral from mutual contact`

    const blob = new Blob([sampleCSV], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample_leads.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => onNavigate('dashboard')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create New Campaign</CardTitle>
          <CardDescription>Upload a CSV file with your leads to generate personalized emails</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* File Upload */}
          <div>
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-700 mb-2">
                {csvFile ? csvFile.name : 'Click to upload CSV file'}
              </p>
              <p className="text-sm text-gray-500">
                CSV must include: name, email, company, role, context
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
            <div className="mt-2 flex justify-end">
              <Button variant="link" size="sm" onClick={downloadSampleCSV}>
                <Download className="w-4 h-4 mr-1" />
                Download Sample CSV
              </Button>
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* CSV Preview */}
          {csvData.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Preview ({csvData.length} leads)</h3>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Context</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {csvData.slice(0, 5).map((row, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.email}</TableCell>
                        <TableCell>{row.company}</TableCell>
                        <TableCell>{row.role}</TableCell>
                        <TableCell className="max-w-xs truncate">{row.context}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {csvData.length > 5 && (
                <p className="text-sm text-gray-500 mt-2">
                  Showing first 5 of {csvData.length} leads
                </p>
              )}
            </div>
          )}

          {/* Generate Button */}
          <div className="flex justify-end">
            <Button
              size="lg"
              disabled={csvData.length === 0 || isProcessing}
              onClick={handleGenerateEmails}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating Emails...
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5 mr-2" />
                  Generate Emails
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Email Review Screen
function ReviewScreen({
  campaign,
  selectedEmails,
  setSelectedEmails,
  editedEmails,
  setEditedEmails,
  expandedEmails,
  setExpandedEmails,
  onNavigate,
  setCurrentCampaign
}: {
  campaign: Campaign
  selectedEmails: Set<string>
  setSelectedEmails: React.Dispatch<React.SetStateAction<Set<string>>>
  editedEmails: Map<string, { subject: string; body: string }>
  setEditedEmails: React.Dispatch<React.SetStateAction<Map<string, { subject: string; body: string }>>>
  expandedEmails: Set<string>
  setExpandedEmails: React.Dispatch<React.SetStateAction<Set<string>>>
  onNavigate: (screen: Screen, campaign?: Campaign) => void
  setCurrentCampaign: React.Dispatch<React.SetStateAction<Campaign | null>>
}) {
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { leads_analyzed, strategies_created, emails_written } = campaign.result

  const toggleEmail = (leadId: string) => {
    const newSelected = new Set(selectedEmails)
    if (newSelected.has(leadId)) {
      newSelected.delete(leadId)
    } else {
      newSelected.add(leadId)
    }
    setSelectedEmails(newSelected)
  }

  const toggleAll = () => {
    if (selectedEmails.size === leads_analyzed.length) {
      setSelectedEmails(new Set())
    } else {
      setSelectedEmails(new Set(leads_analyzed.map(l => l.lead_id)))
    }
  }

  const toggleExpand = (leadId: string) => {
    const newExpanded = new Set(expandedEmails)
    if (newExpanded.has(leadId)) {
      newExpanded.delete(leadId)
    } else {
      newExpanded.add(leadId)
    }
    setExpandedEmails(newExpanded)
  }

  const handleSendSelected = async () => {
    if (selectedEmails.size === 0) return

    setIsSending(true)
    setError(null)

    try {
      const selectedLeads = leads_analyzed.filter(l => selectedEmails.has(l.lead_id))
      const message = `Send emails to these leads:\n` +
        selectedLeads.map(l => `${l.name} (${l.email})`).join('\n')

      const result = await callAIAgent(message, AGENT_IDS.EMAIL_SENDER)

      if (result.success && result.response.status === 'success') {
        // Update campaign with sent results
        const updatedCampaign = {
          ...campaign,
          result: {
            ...campaign.result,
            emails_sent: result.response.result.emails_sent || [],
          },
        }
        setCurrentCampaign(updatedCampaign)
        onNavigate('results', updatedCampaign)
      } else {
        setError(result.error || 'Failed to send emails')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred')
    } finally {
      setIsSending(false)
    }
  }

  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Company', 'Role', 'Strategy', 'Subject', 'Email Body']
    const rows = leads_analyzed.map(lead => {
      const strategy = strategies_created.find(s => s.lead_id === lead.lead_id)
      const email = emails_written.find(e => e.lead_id === lead.lead_id)
      const edited = editedEmails.get(lead.lead_id)

      return [
        lead.name,
        lead.email,
        lead.company,
        lead.role,
        strategy ? `${strategy.tone}/${strategy.length}/${strategy.cta_type}` : '',
        edited?.subject || email?.subject_line || '',
        (edited?.body || email?.email_body || '').replace(/\n/g, ' '),
      ]
    })

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `campaign_${campaign.id}_emails.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => onNavigate('dashboard')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      {/* Campaign Header */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{campaign.name}</CardTitle>
              <CardDescription>
                {leads_analyzed.length} leads • Created {new Date(campaign.created_at).toLocaleDateString()}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button
                disabled={selectedEmails.size === 0 || isSending}
                onClick={handleSendSelected}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Selected ({selectedEmails.size})
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Email Drafts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Email Drafts</CardTitle>
            <Button variant="outline" size="sm" onClick={toggleAll}>
              {selectedEmails.size === leads_analyzed.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {leads_analyzed.map(lead => {
              const strategy = strategies_created.find(s => s.lead_id === lead.lead_id)
              const email = emails_written.find(e => e.lead_id === lead.lead_id)
              const edited = editedEmails.get(lead.lead_id)
              const isExpanded = expandedEmails.has(lead.lead_id)
              const isSelected = selectedEmails.has(lead.lead_id)

              return (
                <EmailDraftCard
                  key={lead.lead_id}
                  lead={lead}
                  strategy={strategy}
                  email={email}
                  edited={edited}
                  isExpanded={isExpanded}
                  isSelected={isSelected}
                  onToggleSelect={() => toggleEmail(lead.lead_id)}
                  onToggleExpand={() => toggleExpand(lead.lead_id)}
                  onEdit={(subject, body) => {
                    const newEdited = new Map(editedEmails)
                    newEdited.set(lead.lead_id, { subject, body })
                    setEditedEmails(newEdited)
                  }}
                />
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Email Draft Card Component
function EmailDraftCard({
  lead,
  strategy,
  email,
  edited,
  isExpanded,
  isSelected,
  onToggleSelect,
  onToggleExpand,
  onEdit,
}: {
  lead: Lead
  strategy?: EmailStrategy
  email?: EmailDraft
  edited?: { subject: string; body: string }
  isExpanded: boolean
  isSelected: boolean
  onToggleSelect: () => void
  onToggleExpand: () => void
  onEdit: (subject: string, body: string) => void
}) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editSubject, setEditSubject] = useState(edited?.subject || email?.subject_line || '')
  const [editBody, setEditBody] = useState(edited?.body || email?.email_body || '')
  const [showStrategy, setShowStrategy] = useState(false)

  const purposeColors = {
    Sales: 'bg-blue-100 text-blue-800',
    Networking: 'bg-green-100 text-green-800',
    'Follow-up': 'bg-purple-100 text-purple-800',
    Partnership: 'bg-orange-100 text-orange-800',
  }

  const handleSaveEdit = () => {
    onEdit(editSubject, editBody)
    setIsEditDialogOpen(false)
  }

  return (
    <Card className={isSelected ? 'ring-2 ring-blue-500' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelect}
            className="mt-1 h-4 w-4 rounded border-gray-300"
          />

          {/* Content */}
          <div className="flex-1 space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg">{lead.name}</h3>
                <p className="text-sm text-gray-600">{lead.email}</p>
                <p className="text-sm text-gray-500">{lead.company} • {lead.role}</p>
              </div>
              <div className="flex gap-2">
                <Badge className={purposeColors[lead.inferred_purpose]}>
                  {lead.inferred_purpose}
                </Badge>
                {edited && <Badge variant="secondary">Edited</Badge>}
              </div>
            </div>

            {/* Strategy Badges */}
            {strategy && (
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline">Tone: {strategy.tone}</Badge>
                <Badge variant="outline">Length: {strategy.length}</Badge>
                <Badge variant="outline">CTA: {strategy.cta_type}</Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-xs"
                  onClick={() => setShowStrategy(!showStrategy)}
                >
                  <Eye className="w-3 h-3 mr-1" />
                  {showStrategy ? 'Hide' : 'View'} Reasoning
                </Button>
              </div>
            )}

            {/* Strategy Reasoning */}
            {showStrategy && strategy && (
              <Alert>
                <AlertDescription className="text-sm">{strategy.reasoning}</AlertDescription>
              </Alert>
            )}

            {/* Subject Line */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Subject:</p>
              <p className="text-sm font-semibold">{edited?.subject || email?.subject_line}</p>
            </div>

            {/* Email Body Preview/Expanded */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-gray-700">Email Body:</p>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToggleExpand}
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4 mr-1" />
                        Collapse
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4 mr-1" />
                        Expand
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditDialogOpen(true)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                </div>
              </div>
              <div className={`bg-gray-50 rounded p-3 text-sm whitespace-pre-wrap ${!isExpanded ? 'line-clamp-3' : ''}`}>
                {edited?.body || email?.email_body}
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Email</DialogTitle>
            <DialogDescription>Customize the subject line and email body for {lead.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Subject Line</label>
              <Input
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email Body</label>
              <Textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                rows={12}
                className="font-mono text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit}>
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

// Results Screen
function ResultsScreen({
  campaign,
  onNavigate
}: {
  campaign: Campaign
  onNavigate: (screen: Screen, campaign?: Campaign) => void
}) {
  const { emails_sent, leads_analyzed, strategies_created } = campaign.result

  const sentCount = emails_sent.filter(e => e.status === 'Sent (Simulated)').length
  const pendingCount = emails_sent.filter(e => e.status === 'Pending').length
  const failedCount = emails_sent.filter(e => e.status === 'Failed').length

  const exportReport = () => {
    const headers = ['Name', 'Email', 'Company', 'Status', 'Timestamp', 'Strategy', 'Notes']
    const rows = emails_sent.map(result => {
      const lead = leads_analyzed.find(l => l.lead_id === result.lead_id)
      const strategy = strategies_created.find(s => s.lead_id === result.lead_id)

      return [
        lead?.name || '',
        result.email,
        lead?.company || '',
        result.status,
        new Date(result.timestamp).toLocaleString(),
        strategy ? `${strategy.tone}/${strategy.length}/${strategy.cta_type}` : '',
        result.notes || '',
      ]
    })

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `campaign_${campaign.id}_results.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => onNavigate('dashboard')}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      {/* Success Header */}
      <Card className="mb-6 bg-gradient-to-r from-green-50 to-blue-50">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-green-500 rounded-full p-3">
              <Check className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl">Campaign Completed!</CardTitle>
          <CardDescription className="text-lg">
            Your emails have been processed and sent
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sent Successfully</CardTitle>
            <Check className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{sentCount}</div>
            <p className="text-xs text-muted-foreground">Emails delivered</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">In queue</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <X className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{failedCount}</div>
            <p className="text-xs text-muted-foreground">Not delivered</p>
          </CardContent>
        </Card>
      </div>

      {/* Results Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Delivery Results</CardTitle>
            <Button variant="outline" onClick={exportReport}>
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lead Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Strategy</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {emails_sent.map(result => {
                const lead = leads_analyzed.find(l => l.lead_id === result.lead_id)
                const strategy = strategies_created.find(s => s.lead_id === result.lead_id)

                const statusConfig = {
                  'Sent (Simulated)': { icon: Check, color: 'text-green-600', bg: 'bg-green-100' },
                  'Pending': { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100' },
                  'Failed': { icon: X, color: 'text-red-600', bg: 'bg-red-100' },
                }
                const config = statusConfig[result.status] || statusConfig['Pending']
                const StatusIcon = config.icon

                return (
                  <TableRow key={result.lead_id}>
                    <TableCell className="font-medium">{lead?.name}</TableCell>
                    <TableCell>{result.email}</TableCell>
                    <TableCell>{lead?.company}</TableCell>
                    <TableCell>
                      <Badge className={`${config.bg} ${config.color}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {result.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {strategy && (
                        <div className="flex gap-1">
                          <Badge variant="outline" className="text-xs">{strategy.tone}</Badge>
                          <Badge variant="outline" className="text-xs">{strategy.cta_type}</Badge>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {new Date(result.timestamp).toLocaleString()}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-center gap-4 mt-8">
        <Button
          variant="outline"
          onClick={() => onNavigate('review', campaign)}
        >
          <Eye className="w-4 h-4 mr-2" />
          View Campaign Details
        </Button>
        <Button
          onClick={() => onNavigate('upload')}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Upload className="w-4 h-4 mr-2" />
          Create New Campaign
        </Button>
      </div>
    </div>
  )
}
