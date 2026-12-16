import React from 'react';
import { Check, Eye, GitCompare } from 'lucide-react';
import { DesignSystem } from '../types';
import { FullPagePreview } from './FullPagePreview';

interface Props {
  design: DesignSystem;
  mode: 'light' | 'dark';
  applicationType?: string;
  projectName?: string;
  selected?: boolean;
  compared?: boolean;
  onSelect?: () => void;
  onInspect?: () => void;
  onToggleCompare?: () => void;
}

export const DesignPreviewCard: React.FC<Props> = ({
  design,
  mode,
  applicationType,
  projectName,
  selected,
  compared,
  onSelect,
  onInspect,
  onToggleCompare,
}) => {
  return (
    <div
      className={`flex flex-col border bg-white transition-colors ${
        selected ? 'border-zinc-950 ring-1 ring-zinc-950' : 'border-zinc-200 hover:border-zinc-300'
      }`}
      style={{ borderRadius: '8px' }}
    >
      {/* Scaled Live Full-Page Thumbnail */}
      <div
        onClick={onInspect}
        className="relative h-52 w-full cursor-pointer overflow-hidden border-b border-zinc-200 bg-zinc-100"
        style={{ borderTopLeftRadius: '7px', borderTopRightRadius: '7px' }}
      >
        <div
          className="pointer-events-none origin-top-left"
          style={{
            width: '760px',
            height: '460px',
            transform: 'scale(0.45)',
          }}
        >
          <FullPagePreview
            design={design}
            mode={mode}
            applicationType={applicationType}
            projectName={projectName}
            interactive={false}
          />
        </div>
      </div>

      {/* Metadata & Actions */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-950">{design.name}</h3>
            <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
              {design.category}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-zinc-600">{design.tagline}</p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
          <div className="flex items-center gap-1.5">
            {onInspect && (
              <button
                type="button"
                onClick={onInspect}
                className="inline-flex items-center gap-1 rounded border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                <Eye className="h-3 w-3" />
                Inspect
              </button>
            )}
            {onToggleCompare && (
              <button
                type="button"
                onClick={onToggleCompare}
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium ${
                  compared
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <GitCompare className="h-3 w-3" />
                {compared ? 'Comparing' : 'Compare'}
              </button>
            )}
          </div>

          {onSelect && (
            <button
              type="button"
              onClick={onSelect}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium ${
                selected
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-950 text-white hover:bg-zinc-800'
              }`}
            >
              {selected && <Check className="h-3 w-3" />}
              {selected ? 'Selected' : 'Select'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
