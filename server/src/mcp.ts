#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  CURATED_TEMPLATES,
  generateDesignMarkdown,
  generateDesignOptions,
  generateDesignSystemCss,
  generateDesignTokensJson,
  GenerationSession,
  validateImplementation,
} from './core/index.js';
import { SqliteStorage } from './storage/index.js';

const storage = new SqliteStorage();
const WEB_BASE_URL = process.env.UI_MCP_WEB_URL || 'http://localhost:4321';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'ui-design-intelligence',
    version: '0.1.0',
  });

  // Tool 1: generate_ui_options
  server.tool(
    'generate_ui_options',
    'ALWAYS call this tool BEFORE writing new UI, CSS, or frontend components. Generates 10-20 distinct UI design options for the project and returns a browser selection URL so the developer can preview and pick one.',
    {
      project_name: z.string().min(1).describe('Name of the project'),
      project_description: z.string().min(1).describe('Brief description of what the app does'),
      application_type: z
        .enum([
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
        ])
        .default('SaaS Dashboard'),
      framework: z
        .enum(['React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'HTML/CSS'])
        .default('React'),
      theme_preference: z.enum(['light', 'dark', 'both']).default('both'),
      design_preferences: z.array(z.string()).optional(),
      number_of_options: z.number().int().min(1).max(20).default(10),
    },
    async (args) => {
      const options = generateDesignOptions({
        projectName: args.project_name,
        projectDescription: args.project_description,
        applicationType: args.application_type,
        framework: args.framework,
        themePreference: args.theme_preference,
        designPreferences: args.design_preferences,
        numberOfOptions: args.number_of_options,
      });

      const now = new Date().toISOString();
      const generationId = `gen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const projectId = args.project_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'default-project';

      const session: GenerationSession = {
        id: generationId,
        projectId,
        projectName: args.project_name,
        projectDescription: args.project_description,
        applicationType: args.application_type,
        framework: args.framework,
        themePreference: args.theme_preference,
        options,
        selectedDesignId: null,
        createdAt: now,
        updatedAt: now,
      };

      storage.saveGenerationSession(session);
      storage.logActivity('generation', `Generated ${options.length} UI options for ${args.project_name}`, projectId);

      const selectionUrl = `${WEB_BASE_URL}/gallery/${generationId}`;
      const summaryList = options
        .map(
          (o, i) =>
            `${i + 1}. **${o.name}** (\`${o.id}\`) — ${o.tagline} | Accent: \`${o.lightPalette.accent}\``
        )
        .join('\n');

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                generation_id: generationId,
                project_id: projectId,
                selection_url: selectionUrl,
                options: options.map((o) => ({
                  id: o.id,
                  name: o.name,
                  category: o.category,
                  tagline: o.tagline,
                  accent: o.lightPalette.accent,
                })),
                instructions: `Present the selection URL (${selectionUrl}) and the options below to the developer. Once they choose, call select_design or get_selected_design.\n\n${summaryList}`,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 2: get_design_preview
  server.tool(
    'get_design_preview',
    'Retrieve detailed metadata, palette, typography, and component rules for a specific design ID.',
    {
      design_id: z.string().min(1),
    },
    async ({ design_id }) => {
      const design = CURATED_TEMPLATES.find((t) => t.id === design_id);
      if (!design) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Design "${design_id}" not found in curated library.` }],
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(design, null, 2) }],
      };
    }
  );

  // Tool 3: select_design
  server.tool(
    'select_design',
    'Save the developer-selected design for a generation session.',
    {
      generation_id: z.string().min(1),
      design_id: z.string().min(1),
    },
    async ({ generation_id, design_id }) => {
      const saved = storage.selectDesign(generation_id, design_id);
      if (!saved) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Could not select design "${design_id}" for generation "${generation_id}". Verify both IDs exist.`,
            },
          ],
        };
      }
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                status: 'selected',
                project_id: saved.projectId,
                design_id: saved.designId,
                design_name: saved.design.name,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 4: get_selected_design
  server.tool(
    'get_selected_design',
    'Retrieve the currently selected design system for a project.',
    {
      project_id: z.string().min(1),
    },
    async ({ project_id }) => {
      const saved = storage.getSelectedDesignForProject(project_id);
      if (!saved) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `No selected design found for project "${project_id}". Call generate_ui_options first.`,
            },
          ],
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(saved, null, 2) }],
      };
    }
  );

  // Tool 5: get_design_specification
  server.tool(
    'get_design_specification',
    'Return the complete implementation specification: design-tokens.json, design-system.css, and DESIGN.md.',
    {
      project_id: z.string().min(1),
      design_id: z.string().optional(),
    },
    async ({ project_id, design_id }) => {
      const saved = storage.getSelectedDesignForProject(project_id);
      const design = saved?.design || CURATED_TEMPLATES.find((t) => t.id === design_id);
      if (!design) {
        return {
          isError: true,
          content: [{ type: 'text', text: `No design found for project "${project_id}".` }],
        };
      }
      const framework = saved?.framework || 'React';
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                design_tokens_json: generateDesignTokensJson(design),
                design_system_css: generateDesignSystemCss(design),
                design_md: generateDesignMarkdown(design, framework),
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 6: get_design_assets
  server.tool(
    'get_design_assets',
    'Retrieve fonts, CSS assets, and icon/style references for a design.',
    {
      design_id: z.string().min(1),
    },
    async ({ design_id }) => {
      const design = CURATED_TEMPLATES.find((t) => t.id === design_id);
      if (!design) {
        return {
          isError: true,
          content: [{ type: 'text', text: `Design "${design_id}" not found.` }],
        };
      }
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                design_id: design.id,
                google_fonts_url: design.typography.googleFontsUrl || null,
                recommended_icon_library: 'lucide-react',
                css_variables: generateDesignSystemCss(design),
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Tool 7: validate_ui_implementation
  server.tool(
    'validate_ui_implementation',
    'Check whether an implemented UI code snippet follows the selected design tokens and anti-patterns.',
    {
      project_id: z.string().min(1),
      design_id: z.string().optional(),
      implementation_code: z.string().min(1),
    },
    async ({ project_id, design_id, implementation_code }) => {
      const saved = storage.getSelectedDesignForProject(project_id);
      const design = saved?.design || CURATED_TEMPLATES.find((t) => t.id === design_id);
      if (!design) {
        return {
          isError: true,
          content: [{ type: 'text', text: `No design found for project "${project_id}".` }],
        };
      }
      const result = validateImplementation(design, implementation_code);
      storage.logActivity('validation', `Validated implementation against ${design.name}: ${result.summary}`, project_id);
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    }
  );

  return server;
}

async function main() {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('MCP Server error:', err);
  process.exit(1);
});
