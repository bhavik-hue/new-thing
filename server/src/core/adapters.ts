import { AgentConfigAdapter } from './types.js';

export function getAgentAdapters(mcpCommand = 'npx', mcpArgs = ['-y', 'ui-design-intelligence-mcp']): AgentConfigAdapter[] {
  const argsJson = JSON.stringify(mcpArgs);

  return [
    {
      agent: 'claude-code',
      displayName: 'Claude Code CLI',
      configPath: '.mcp.json (or ~/.claude.json)',
      configFormat: 'cli',
      configSnippet: `claude mcp add ui-design -- ${mcpCommand} ${mcpArgs.join(' ')}`,
      rulesFile: 'CLAUDE.md',
      rulesSnippet:
        'Before writing any frontend UI, CSS, or layout code, call `generate_ui_options` from the `ui-design` MCP server, share the browser selection URL with the user, and wait until they select a design. Then call `get_selected_design` and follow `DESIGN.md` strictly.',
      setupSteps: [
        'Run the `claude mcp add` command in your project directory.',
        'Add the instruction snippet to your project `CLAUDE.md`.',
        'Start a UI task; Claude will generate options and open the selection flow.',
      ],
    },
    {
      agent: 'cursor',
      displayName: 'Cursor',
      configPath: '.cursor/mcp.json',
      configFormat: 'json',
      configSnippet: JSON.stringify(
        {
          mcpServers: {
            'ui-design': {
              command: mcpCommand,
              args: mcpArgs,
            },
          },
        },
        null,
        2
      ),
      rulesFile: '.cursor/rules/ui-design.mdc',
      rulesSnippet:
        '---\ndescription: Enforce UI Design Intelligence selection before building UI\nalwaysApply: true\n---\nBefore implementing any UI, call `generate_ui_options` on `ui-design`, present the selection URL, and retrieve the chosen spec via `get_selected_design`.',
      setupSteps: [
        'Save the JSON snippet to `.cursor/mcp.json`.',
        'Save the rule snippet to `.cursor/rules/ui-design.mdc`.',
        'Reload Cursor MCP servers in Settings > MCP.',
      ],
    },
    {
      agent: 'codex',
      displayName: 'OpenAI Codex CLI',
      configPath: '~/.codex/config.toml',
      configFormat: 'toml',
      configSnippet: `[mcp_servers.ui-design]\ncommand = "${mcpCommand}"\nargs = ${argsJson}`,
      rulesFile: 'AGENTS.md',
      rulesSnippet:
        '## UI Design System\nBefore building any UI or frontend components, call `generate_ui_options` on the `ui-design` MCP server, provide the selection URL to the user, and apply the chosen design from `get_selected_design`.',
      setupSteps: [
        'Add the TOML block to `~/.codex/config.toml`.',
        'Add the section to `AGENTS.md` in your repository root.',
      ],
    },
    {
      agent: 'antigravity',
      displayName: 'Google Antigravity',
      configPath: 'mcp_config.json',
      configFormat: 'json',
      configSnippet: JSON.stringify(
        {
          mcpServers: {
            'ui-design': {
              command: mcpCommand,
              args: mcpArgs,
            },
          },
        },
        null,
        2
      ),
      rulesFile: 'AGENTS.md',
      rulesSnippet:
        '## UI Design System\nAlways call `generate_ui_options` on the `ui-design` MCP server before writing UI code, let the user select a theme in the browser gallery, and implement using `get_selected_design`.',
      setupSteps: [
        'Add the server entry to your Antigravity MCP configuration.',
        'Include the `AGENTS.md` instruction in your workspace.',
      ],
    },
  ];
}
