import React, { useEffect, useState } from 'react';
import {
  Activity,
  BookmarkCheck,
  Check,
  Copy,
  Download,
  Layers,
  LayoutDashboard,
  Moon,
  Plug,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { DesignPreviewCard } from './components/DesignPreviewCard';
import { FullPagePreview } from './components/FullPagePreview';
import {
  AgentConfigAdapter,
  DesignSystem,
  GenerationSession,
  SavedDesignRecord,
} from './types';

type NavTab =
  | 'overview'
  | 'generator'
  | 'gallery'
  | 'library'
  | 'saved'
  | 'connections'
  | 'settings';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('light');

  // Overview state
  const [overview, setOverview] = useState<{
    stats: {
      totalGenerations: number;
      totalSavedDesigns: number;
      recentProjectsCount: number;
      connectedAgentsCount: number;
      templateCount: number;
    };
    recentSessions: GenerationSession[];
    activities: { id: string; type: string; message: string; createdAt: string }[];
  } | null>(null);

  // Generator state
  const [projectName, setProjectName] = useState('Acme Telemetry');
  const [projectDescription, setProjectDescription] = useState(
    'Real-time developer observability and deployment dashboard'
  );
  const [applicationType, setApplicationType] = useState('SaaS Dashboard');
  const [framework, setFramework] = useState('React');
  const [themePreference, setThemePreference] = useState('both');
  const [numberOfOptions, setNumberOfOptions] = useState(10);
  const [inspirationInput, setInspirationInput] = useState('Tailwind CSS, Linear');
  const [generating, setGenerating] = useState(false);

  // Active gallery session
  const [currentSession, setCurrentSession] = useState<GenerationSession | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [inspectedDesign, setInspectedDesign] = useState<DesignSystem | null>(null);
  const [exportModal, setExportModal] = useState<{
    designName: string;
    files: Record<string, string>;
  } | null>(null);

  // Library, Saved, Agents
  const [templates, setTemplates] = useState<DesignSystem[]>([]);
  const [libraryFilter, setLibraryFilter] = useState('All');
  const [savedDesigns, setSavedDesigns] = useState<SavedDesignRecord[]>([]);
  const [adapters, setAdapters] = useState<AgentConfigAdapter[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadOverview = async () => {
    const res = await fetch('/api/overview');
    if (res.ok) setOverview(await res.json());
  };

  const loadTemplates = async () => {
    const res = await fetch('/api/templates');
    if (res.ok) {
      const data = await res.json();
      setTemplates(data.templates || []);
    }
  };

  const loadSavedDesigns = async () => {
    const res = await fetch('/api/saved-designs');
    if (res.ok) {
      const data = await res.json();
      setSavedDesigns(data.designs || []);
    }
  };

  const loadAdapters = async () => {
    const res = await fetch('/api/agents');
    if (res.ok) {
      const data = await res.json();
      setAdapters(data.adapters || []);
    }
  };

  useEffect(() => {
    loadOverview();
    loadTemplates();
    loadSavedDesigns();
    loadAdapters();

    // Support direct /gallery/:generationId URLs from MCP tools
    const match = window.location.pathname.match(/^\/gallery\/([^/]+)$/);
    if (match) {
      fetch(`/api/generations/${match[1]}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((session) => {
          if (session) {
            setCurrentSession(session);
            setActiveTab('gallery');
          }
        });
    }
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch('/api/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName,
          projectDescription,
          applicationType,
          framework,
          themePreference,
          numberOfOptions,
          inspirationReferences: inspirationInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        const session: GenerationSession = await res.json();
        setCurrentSession(session);
        setCompareIds([]);
        setActiveTab('gallery');
        loadOverview();
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectDesign = async (designId: string) => {
    if (!currentSession) return;
    const res = await fetch(`/api/generations/${currentSession.id}/select`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ designId }),
    });
    if (res.ok) {
      setCurrentSession({ ...currentSession, selectedDesignId: designId });
      loadSavedDesigns();
      loadOverview();
    }
  };

  const handleExport = async (design: DesignSystem) => {
    const res = await fetch(`/api/designs/${design.id}/export?framework=${encodeURIComponent(framework)}`);
    if (res.ok) {
      const files = await res.json();
      setExportModal({ designName: design.name, files });
    }
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const categories = ['All', ...Array.from(new Set(templates.map((t) => t.category)))];
  const filteredTemplates =
    libraryFilter === 'All' ? templates : templates.filter((t) => t.category === libraryFilter);

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'generator', label: 'Design Generator', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'library', label: 'Design Library', icon: <Layers className="h-4 w-4" /> },
    { id: 'saved', label: 'My Selected Designs', icon: <BookmarkCheck className="h-4 w-4" /> },
    { id: 'connections', label: 'MCP Connections', icon: <Plug className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon className="h-4 w-4" /> },
  ];

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-950">
      {/* Compact Left Sidebar */}
      <aside className="flex w-56 shrink-0 flex-col border-r border-zinc-200 bg-white">
        <div className="flex h-13 items-center gap-2 border-b border-zinc-200 px-4">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-zinc-950 text-xs font-bold text-white">
            U
          </div>
          <span className="text-sm font-semibold tracking-tight">UI Design MCP</span>
        </div>

        <nav className="flex-1 space-y-0.5 p-2.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="border-t border-zinc-200 p-3 text-[11px] text-zinc-500">
          Universal MCP · STDIO & HTTP
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <header className="flex h-13 items-center justify-between border-b border-zinc-200 bg-white px-6">
          <h1 className="text-sm font-semibold text-zinc-950">
            {activeTab === 'gallery' && currentSession
              ? `Selection Gallery — ${currentSession.projectName}`
              : navItems.find((n) => n.id === activeTab)?.label}
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode((m) => (m === 'light' ? 'dark' : 'light'))}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              {previewMode === 'light' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {previewMode === 'light' ? 'Light Previews' : 'Dark Previews'}
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl p-6">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Generated Sessions', value: overview?.stats.totalGenerations ?? 0 },
                  { label: 'Saved Designs', value: overview?.stats.totalSavedDesigns ?? 0 },
                  { label: 'Curated Templates', value: overview?.stats.templateCount ?? 10 },
                  { label: 'Supported Agents', value: overview?.stats.connectedAgentsCount ?? 4 },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-lg border border-zinc-200 bg-white p-4">
                    <div className="text-xs font-medium text-zinc-500">{stat.label}</div>
                    <div className="mt-1 text-2xl font-semibold tracking-tight">{stat.value}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-lg border border-zinc-200 bg-white p-4">
                  <h2 className="text-sm font-semibold">Recent Design Projects</h2>
                  <div className="mt-3 divide-y divide-zinc-100">
                    {(overview?.recentSessions || []).length === 0 ? (
                      <p className="py-4 text-xs text-zinc-500">
                        No generations yet. Use Design Generator or call `generate_ui_options` from your coding agent.
                      </p>
                    ) : (
                      overview?.recentSessions.map((s) => (
                        <div key={s.id} className="flex items-center justify-between py-2.5">
                          <div>
                            <div className="text-xs font-medium text-zinc-950">{s.projectName}</div>
                            <div className="text-[11px] text-zinc-500">
                              {s.applicationType} · {s.framework} · {s.options.length} options
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setCurrentSession(s);
                              setActiveTab('gallery');
                            }}
                            className="rounded border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-zinc-50"
                          >
                            Open Gallery
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-zinc-200 bg-white p-4">
                  <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                    <Activity className="h-4 w-4 text-zinc-500" />
                    Recent Activity
                  </h2>
                  <div className="mt-3 divide-y divide-zinc-100">
                    {(overview?.activities || []).length === 0 ? (
                      <p className="py-4 text-xs text-zinc-500">No activity recorded yet.</p>
                    ) : (
                      overview?.activities.map((a) => (
                        <div key={a.id} className="py-2 text-xs text-zinc-700">
                          {a.message}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DESIGN GENERATOR */}
          {activeTab === 'generator' && (
            <form
              onSubmit={handleGenerate}
              className="mx-auto max-w-2xl space-y-4 rounded-lg border border-zinc-200 bg-white p-6"
            >
              <div>
                <h2 className="text-base font-semibold">Generate UI Design Options</h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Create 10–20 distinct design directions for your project and select one in the interactive gallery.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Project Name</label>
                  <input
                    required
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Application Type</label>
                  <select
                    value={applicationType}
                    onChange={(e) => setApplicationType(e.target.value)}
                    className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1.5 text-sm focus:border-zinc-950 focus:outline-none"
                  >
                    {[
                      'SaaS Dashboard',
                      'Admin Panel',
                      'Landing Page',
                      'E-commerce',
                      'CRM',
                      'Project Management',
                      'Developer Tool',
                      'Analytics Dashboard',
                      'Portfolio',
                      'Custom Application',
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700">Project Description</label>
                <textarea
                  required
                  rows={2}
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Framework</label>
                  <select
                    value={framework}
                    onChange={(e) => setFramework(e.target.value)}
                    className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1.5 text-sm"
                  >
                    {['React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'HTML/CSS'].map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Theme Mode</label>
                  <select
                    value={themePreference}
                    onChange={(e) => setThemePreference(e.target.value)}
                    className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1.5 text-sm"
                  >
                    <option value="both">Light & Dark</option>
                    <option value="light">Light Only</option>
                    <option value="dark">Dark Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Options (10–20)</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={numberOfOptions}
                    onChange={(e) => setNumberOfOptions(Number(e.target.value))}
                    className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700">
                  UI Inspiration / Reference Websites (comma-separated)
                </label>
                <input
                  value={inspirationInput}
                  onChange={(e) => setInspirationInput(e.target.value)}
                  placeholder="e.g. Tailwind CSS, Uber, Amazon, Stripe, Linear"
                  className="mt-1 w-full rounded-md border border-zinc-200 px-3 py-1.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {['Tailwind CSS', 'Uber', 'Amazon', 'Linear', 'Vercel', 'Stripe', 'Notion'].map(
                    (brand) => (
                      <button
                        key={brand}
                        type="button"
                        onClick={() =>
                          setInspirationInput((prev) =>
                            prev.toLowerCase().includes(brand.toLowerCase())
                              ? prev
                              : prev
                              ? `${prev}, ${brand}`
                              : brand
                          )
                        }
                        className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-700 hover:bg-zinc-100"
                      >
                        + {brand}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={generating}
                  className="inline-flex items-center gap-2 rounded-md bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {generating ? 'Generating...' : `Generate ${numberOfOptions} Design Options`}
                </button>
              </div>
            </form>
          )}

          {/* INTERACTIVE SELECTION GALLERY */}
          {activeTab === 'gallery' && currentSession && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-4">
                <div>
                  <div className="text-sm font-semibold">{currentSession.projectName}</div>
                  <div className="text-xs text-zinc-500">
                    {currentSession.applicationType} · {currentSession.framework} ·{' '}
                    {currentSession.options.length} generated options
                  </div>
                </div>
                {currentSession.selectedDesignId && (
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                    <Check className="h-3.5 w-3.5" />
                    Selected: {currentSession.selectedDesignId}
                  </div>
                )}
              </div>

              {compareIds.length > 0 && (
                <div className="rounded-lg border border-zinc-300 bg-white p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold">Side-by-Side Comparison ({compareIds.length}/3)</span>
                    <button
                      type="button"
                      onClick={() => setCompareIds([])}
                      className="text-xs text-zinc-500 hover:text-zinc-950"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {compareIds.map((id) => {
                      const d = currentSession.options.find((o) => o.id === id);
                      if (!d) return null;
                      return (
                        <div key={id} className="rounded border border-zinc-200 p-3 text-xs">
                          <div className="font-semibold">{d.name}</div>
                          <div className="mt-1 text-zinc-600">
                            Font: {d.typography.headingFont.split(',')[0]}
                          </div>
                          <div className="text-zinc-600">Radius: {d.geometry.borderRadius.md}</div>
                          <div className="text-zinc-600">Accent: {d.lightPalette.accent}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {currentSession.options.map((design) => (
                  <DesignPreviewCard
                    key={design.id}
                    design={design}
                    mode={previewMode}
                    selected={currentSession.selectedDesignId === design.id}
                    compared={compareIds.includes(design.id)}
                    onSelect={() => handleSelectDesign(design.id)}
                    onInspect={() => setInspectedDesign(design)}
                    onToggleCompare={() => toggleCompare(design.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* DESIGN LIBRARY */}
          {activeTab === 'library' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setLibraryFilter(cat)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                      libraryFilter === cat
                        ? 'border-zinc-950 bg-zinc-950 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTemplates.map((design) => (
                  <DesignPreviewCard
                    key={design.id}
                    design={design}
                    mode={previewMode}
                    onInspect={() => setInspectedDesign(design)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* MY SELECTED DESIGNS */}
          {activeTab === 'saved' && (
            <div className="space-y-3">
              {savedDesigns.length === 0 ? (
                <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center text-xs text-zinc-500">
                  No designs selected yet. Generate options and select a design to see it here.
                </div>
              ) : (
                savedDesigns.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-white p-4"
                  >
                    <div>
                      <div className="text-sm font-semibold">{rec.design.name}</div>
                      <div className="text-xs text-zinc-500">
                        Project: <span className="font-mono">{rec.projectId}</span> · {rec.framework} ·{' '}
                        {new Date(rec.selectedAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleExport(rec.design)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export Tokens & DESIGN.md
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MCP CONNECTIONS */}
          {activeTab === 'connections' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {adapters.map((adapter) => (
                <div key={adapter.agent} className="rounded-lg border border-zinc-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">{adapter.displayName}</h3>
                    <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600">
                      {adapter.configPath}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500">
                      <span>MCP Configuration</span>
                      <button
                        type="button"
                        onClick={() => copyText(`${adapter.agent}-cfg`, adapter.configSnippet)}
                        className="inline-flex items-center gap-1 text-zinc-700 hover:text-zinc-950"
                      >
                        {copiedKey === `${adapter.agent}-cfg` ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Copy
                      </button>
                    </div>
                    <pre className="mt-1 overflow-x-auto rounded border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-[11px] text-zinc-800">
                      {adapter.configSnippet}
                    </pre>
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500">
                      <span>Project Rules ({adapter.rulesFile})</span>
                      <button
                        type="button"
                        onClick={() => copyText(`${adapter.agent}-rule`, adapter.rulesSnippet)}
                        className="inline-flex items-center gap-1 text-zinc-700 hover:text-zinc-950"
                      >
                        {copiedKey === `${adapter.agent}-rule` ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Copy
                      </button>
                    </div>
                    <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-[11px] text-zinc-800">
                      {adapter.rulesSnippet}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-xl space-y-4 rounded-lg border border-zinc-200 bg-white p-6 text-xs text-zinc-600">
              <h2 className="text-sm font-semibold text-zinc-950">Platform Settings</h2>
              <p>
                <strong>Database:</strong> Local SQLite (<code>.ui-design-mcp/data.sqlite</code>) via Node{' '}
                <code>node:sqlite</code>.
              </p>
              <p>
                <strong>AI Provider:</strong> Curated template engine runs with zero external API keys.
                Optional LLM provider hooks can be configured via environment variables.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* INSPECT MODAL — Full-Page Multi-Page Interactive Preview */}
      {inspectedDesign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3">
              <div>
                <h2 className="text-sm font-semibold">{inspectedDesign.name} — Full-Page Preview</h2>
                <p className="text-xs text-zinc-500">{inspectedDesign.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExport(inspectedDesign)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Tokens, CSS & DESIGN.md
                </button>
                {currentSession && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectDesign(inspectedDesign.id);
                      setInspectedDesign(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Select This Design
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectedDesign(null)}
                  className="rounded p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <FullPagePreview
                design={inspectedDesign}
                mode={previewMode}
                applicationType={currentSession?.applicationType || applicationType}
                projectName={currentSession?.projectName || projectName}
                interactive={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* EXPORT MODAL */}
      {exportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-zinc-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Export — {exportModal.designName}</h2>
              <button
                type="button"
                onClick={() => setExportModal(null)}
                className="rounded p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {Object.entries(exportModal.files).map(([filename, content]) => (
                <div key={filename}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{filename}</span>
                    <button
                      type="button"
                      onClick={() => copyText(filename, content)}
                      className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950"
                    >
                      {copiedKey === filename ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy
                    </button>
                  </div>
                  <pre className="mt-1 max-h-48 overflow-auto rounded border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px]">
                    {content}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
