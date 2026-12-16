import React, { useState } from 'react';
import { DesignSystem } from '../types';

interface Props {
  design: DesignSystem;
  mode: 'light' | 'dark';
  applicationType?: string;
  projectName?: string;
  interactive?: boolean;
}

export const FullPagePreview: React.FC<Props> = ({
  design,
  mode,
  applicationType = 'SaaS Dashboard',
  projectName = 'Acme Workspace',
  interactive = true,
}) => {
  const [page, setPage] = useState<'overview' | 'records' | 'settings'>('overview');
  const palette = mode === 'dark' && design.supportsDark ? design.darkPalette : design.lightPalette;
  const r = design.geometry.borderRadius;
  const bw = design.geometry.borderWidth;
  const isTopNav =
    design.navigationStyle === 'top-bar-minimal' || design.navigationStyle === 'top-bar-centered';

  const isLanding =
    applicationType === 'Landing Page' ||
    applicationType === 'Portfolio' ||
    applicationType === 'E-commerce';

  const navPages: { id: 'overview' | 'records' | 'settings'; label: string }[] = isLanding
    ? [
        { id: 'overview', label: 'Home' },
        { id: 'records', label: 'Features' },
        { id: 'settings', label: 'Pricing' },
      ]
    : [
        { id: 'overview', label: 'Overview' },
        { id: 'records', label: 'Data & Users' },
        { id: 'settings', label: 'Settings' },
      ];

  const cardStyle: React.CSSProperties = {
    backgroundColor: palette.surface,
    border: `${bw} solid ${palette.border}`,
    borderRadius: r.lg,
    boxShadow: design.geometry.shadowMd,
  };

  return (
    <div
      className="flex h-full w-full overflow-hidden"
      style={{
        backgroundColor: palette.background,
        color: palette.textPrimary,
        fontFamily: design.typography.bodyFont,
      }}
    >
      {/* Sidebar Navigation (for sidebar / command-rail styles) */}
      {!isTopNav && (
        <aside
          className="flex w-48 shrink-0 flex-col justify-between p-3"
          style={{
            backgroundColor: palette.surface,
            borderRight: `${bw} solid ${palette.border}`,
          }}
        >
          <div>
            <div className="mb-4 flex items-center gap-2 px-2 py-1">
              <span
                className="h-3 w-3 shrink-0"
                style={{ backgroundColor: palette.accent, borderRadius: r.sm }}
              />
              <span
                className="truncate text-xs font-bold"
                style={{ fontFamily: design.typography.headingFont }}
              >
                {projectName}
              </span>
            </div>
            <div className="space-y-1">
              {navPages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={!interactive}
                  onClick={() => interactive && setPage(p.id)}
                  className="flex w-full items-center px-2.5 py-1.5 text-left text-xs font-medium transition-colors"
                  style={{
                    borderRadius: r.md,
                    backgroundColor: page === p.id ? palette.surfaceElevated : 'transparent',
                    color: page === p.id ? palette.textPrimary : palette.textSecondary,
                    border: page === p.id ? `${bw} solid ${palette.border}` : '1px solid transparent',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div
            className="px-2 py-1.5 text-[10px]"
            style={{ color: palette.textMuted, borderTop: `${bw} solid ${palette.border}` }}
          >
            {design.name}
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header
          className="flex h-12 shrink-0 items-center justify-between px-5"
          style={{
            backgroundColor: palette.surface,
            borderBottom: `${bw} solid ${palette.border}`,
          }}
        >
          <div className="flex items-center gap-4">
            {isTopNav && (
              <span
                className="text-xs font-bold"
                style={{ fontFamily: design.typography.headingFont }}
              >
                {projectName}
              </span>
            )}
            {isTopNav && (
              <div className="flex items-center gap-2">
                {navPages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!interactive}
                    onClick={() => interactive && setPage(p.id)}
                    className="px-2 py-1 text-xs font-medium"
                    style={{
                      borderRadius: r.sm,
                      backgroundColor: page === p.id ? palette.surfaceElevated : 'transparent',
                      color: page === p.id ? palette.textPrimary : palette.textSecondary,
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            {!isTopNav && (
              <span
                className="text-xs font-semibold"
                style={{ fontFamily: design.typography.headingFont }}
              >
                {navPages.find((n) => n.id === page)?.label}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span
              className="px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentForeground,
                borderRadius: r.md,
              }}
            >
              + New Action
            </span>
          </div>
        </header>

        {/* Page Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {isLanding && page === 'overview' && (
            <div className="mx-auto max-w-4xl space-y-8 py-4">
              {/* Hero Section */}
              <div className="space-y-3 text-center">
                <span
                  className="inline-block px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: palette.surfaceElevated,
                    color: palette.accent,
                    border: `${bw} solid ${palette.border}`,
                    borderRadius: r.sm,
                  }}
                >
                  {design.name} Edition
                </span>
                <h1
                  className="text-3xl font-bold tracking-tight"
                  style={{ fontFamily: design.typography.headingFont }}
                >
                  Build {projectName} with clarity and speed.
                </h1>
                <p
                  className="mx-auto max-w-xl text-sm"
                  style={{ color: palette.textSecondary }}
                >
                  A modern, high-craft experience engineered for performance, accessibility, and
                  unmistakable visual identity.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.accentForeground,
                      borderRadius: r.md,
                    }}
                  >
                    Get Started Free
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-medium"
                    style={{
                      backgroundColor: palette.surface,
                      color: palette.textPrimary,
                      border: `${bw} solid ${palette.border}`,
                      borderRadius: r.md,
                    }}
                  >
                    View Live Demo
                  </button>
                </div>
              </div>

              {/* 3-Column Feature Grid */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  {
                    title: 'Instant Setup',
                    desc: 'Deploy in seconds with zero configuration overhead.',
                  },
                  {
                    title: 'Built-in Analytics',
                    desc: 'Track conversion, latency, and user flows in real time.',
                  },
                  {
                    title: 'Enterprise Security',
                    desc: 'SOC2-ready isolation, SSO, and granular audit logs.',
                  },
                ].map((f) => (
                  <div key={f.title} className="p-4" style={cardStyle}>
                    <div
                      className="text-xs font-semibold"
                      style={{ fontFamily: design.typography.headingFont }}
                    >
                      {f.title}
                    </div>
                    <p className="mt-1.5 text-xs" style={{ color: palette.textSecondary }}>
                      {f.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isLanding && page === 'records' && (
            <div className="mx-auto max-w-4xl space-y-4 py-2">
              <div
                className="text-lg font-bold"
                style={{ fontFamily: design.typography.headingFont }}
              >
                Platform Capabilities
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { title: 'Edge Caching', desc: 'Sub-25ms global response times across 35 regions.' },
                  { title: 'Design Tokens', desc: 'Consistent theming across web, mobile, and docs.' },
                  { title: 'Role-Based Access', desc: 'Fine-grained permissions for teams of any size.' },
                  { title: 'API Webhooks', desc: 'Real-time event streaming to your existing stack.' },
                ].map((item) => (
                  <div key={item.title} className="p-4" style={cardStyle}>
                    <div
                      className="text-xs font-semibold"
                      style={{ fontFamily: design.typography.headingFont }}
                    >
                      {item.title}
                    </div>
                    <p className="mt-1 text-xs" style={{ color: palette.textSecondary }}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isLanding && page === 'settings' && (
            <div className="mx-auto grid max-w-4xl grid-cols-3 gap-4 py-2">
              {[
                { tier: 'Starter', price: '$0', desc: 'For solo builders & prototypes', highlight: false },
                { tier: 'Pro', price: '$29', desc: 'For growing teams & production apps', highlight: true },
                { tier: 'Enterprise', price: 'Custom', desc: 'Dedicated SLA & security controls', highlight: false },
              ].map((plan) => (
                <div
                  key={plan.tier}
                  className="flex flex-col justify-between p-4"
                  style={{
                    ...cardStyle,
                    border: plan.highlight
                      ? `2px solid ${palette.accent}`
                      : `${bw} solid ${palette.border}`,
                  }}
                >
                  <div>
                    <div className="text-xs font-semibold">{plan.tier}</div>
                    <div
                      className="mt-2 text-2xl font-bold"
                      style={{ fontFamily: design.typography.headingFont }}
                    >
                      {plan.price}
                      {plan.price !== 'Custom' && (
                        <span className="text-xs font-normal" style={{ color: palette.textMuted }}>
                          /mo
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs" style={{ color: palette.textSecondary }}>
                      {plan.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="mt-4 w-full py-1.5 text-xs font-medium"
                    style={{
                      backgroundColor: plan.highlight ? palette.accent : palette.surfaceElevated,
                      color: plan.highlight ? palette.accentForeground : palette.textPrimary,
                      borderRadius: r.md,
                    }}
                  >
                    Choose {plan.tier}
                  </button>
                </div>
              ))}
            </div>
          )}

          {!isLanding && page === 'overview' && (
            <div className="space-y-4">
              {/* KPI Row */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Total Revenue', value: '$48,290', delta: '+12.4%', color: palette.success },
                  { label: 'Active Sessions', value: '14,820', delta: '+4.1%', color: palette.accent },
                  { label: 'Error Rate', value: '0.12%', delta: '-0.04%', color: palette.success },
                ].map((kpi) => (
                  <div key={kpi.label} className="p-3.5" style={cardStyle}>
                    <div className="text-[11px]" style={{ color: palette.textMuted }}>
                      {kpi.label}
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span
                        className="text-lg font-bold"
                        style={{ fontFamily: design.typography.headingFont }}
                      >
                        {kpi.value}
                      </span>
                      <span className="text-[11px] font-medium" style={{ color: kpi.color }}>
                        {kpi.delta}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart / Activity Placeholder */}
              <div className="p-4" style={cardStyle}>
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className="text-xs font-semibold"
                    style={{ fontFamily: design.typography.headingFont }}
                  >
                    Weekly Throughput
                  </span>
                  <span className="text-[11px]" style={{ color: palette.textMuted }}>
                    Last 7 days
                  </span>
                </div>
                <div className="flex h-24 items-end gap-2">
                  {[42, 68, 55, 84, 72, 95, 78].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1"
                      style={{
                        height: `${h}%`,
                        backgroundColor: i === 5 ? palette.accent : palette.surfaceElevated,
                        border: `${bw} solid ${palette.border}`,
                        borderRadius: r.sm,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {!isLanding && page === 'records' && (
            <div className="overflow-hidden" style={cardStyle}>
              <div
                className="flex items-center justify-between px-4 py-2.5 text-xs font-semibold"
                style={{ borderBottom: `${bw} solid ${palette.border}` }}
              >
                <span>Recent Deployments & Records</span>
                <span className="text-[11px]" style={{ color: palette.textMuted }}>
                  4 items
                </span>
              </div>
              <div className="divide-y" style={{ borderColor: palette.border }}>
                {[
                  { name: 'api-gateway-prod', region: 'us-east-1', status: 'Healthy', latency: '21ms' },
                  { name: 'auth-service-v2', region: 'eu-west-1', status: 'Healthy', latency: '34ms' },
                  { name: 'billing-worker', region: 'us-west-2', status: 'Syncing', latency: '58ms' },
                  { name: 'analytics-ingest', region: 'ap-south-1', status: 'Healthy', latency: '19ms' },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between px-4 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-medium" style={{ fontFamily: design.typography.monoFont }}>
                        {row.name}
                      </div>
                      <div className="text-[10px]" style={{ color: palette.textMuted }}>
                        {row.region}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span style={{ fontFamily: design.typography.monoFont }}>{row.latency}</span>
                      <span
                        className="px-2 py-0.5 text-[10px] font-medium"
                        style={{
                          backgroundColor: palette.surfaceElevated,
                          color: row.status === 'Healthy' ? palette.success : palette.warning,
                          borderRadius: r.sm,
                          border: `${bw} solid ${palette.border}`,
                        }}
                      >
                        {row.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isLanding && page === 'settings' && (
            <div className="max-w-md space-y-3 p-4" style={cardStyle}>
              <div
                className="text-xs font-semibold"
                style={{ fontFamily: design.typography.headingFont }}
              >
                Workspace Settings
              </div>
              <div>
                <label className="block text-[11px]" style={{ color: palette.textSecondary }}>
                  Workspace Name
                </label>
                <input
                  readOnly
                  value={projectName}
                  className="mt-1 w-full px-2.5 py-1.5 text-xs"
                  style={{
                    backgroundColor: palette.background,
                    border: `${bw} solid ${palette.border}`,
                    borderRadius: r.md,
                    color: palette.textPrimary,
                  }}
                />
              </div>
              <button
                type="button"
                className="px-3 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentForeground,
                  borderRadius: r.md,
                }}
              >
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
