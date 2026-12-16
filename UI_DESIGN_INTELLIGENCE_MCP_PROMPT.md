# Project: Universal UI Design Intelligence MCP

## 1. Project Overview

Build a production-oriented, AI-powered UI Design Intelligence platform that integrates with AI coding agents through the Model Context Protocol (MCP).

The main problem this product solves is that AI coding agents frequently generate repetitive, generic-looking interfaces with predictable colors, gradients, card layouts, typography and spacing.

Our goal is to provide developers with a platform where they can generate, preview and select professional UI designs before an AI coding agent starts implementing their application.

The platform must be agent-agnostic. It should work with:

- Claude Code CLI
- Cursor
- OpenAI Codex
- Google Antigravity
- Other MCP-compatible coding agents

Do not build this exclusively for Claude Code.

## 2. Core Product Workflow

The complete workflow should be:

1. A developer starts working on a new application using an AI coding agent.
2. The developer asks the agent to build a website, dashboard or software application.
3. The coding agent recognizes that a UI design needs to be selected.
4. The agent invokes our MCP server.
5. Our platform analyzes the project requirements.
6. The design engine generates 10–20 distinct professional UI design options.
7. A visual design-selection interface opens in the developer's browser.
8. The developer explores the available designs and selects one.
9. The selected design is saved as a structured design specification.
10. The coding agent retrieves the selected specification through MCP.
11. The coding agent implements the application according to the selected design.
12. The design specification remains available throughout development to maintain consistency across all pages.

The system must support this workflow without depending on any specific AI model or coding agent.

## 3. Technology Stack

Use the following architecture:

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide icons
- Modern component architecture

### Backend

- Node.js
- TypeScript
- Express or Fastify
- Official MCP TypeScript SDK
- Zod for input validation

### Storage

- SQLite for the initial local MVP.
- Design the storage layer so PostgreSQL can be introduced later.

### Preview Engine

- Browser-based HTML/CSS rendering.
- Reusable React components.
- Isolated preview rendering to prevent one design from affecting another.

### MCP Communication

- STDIO transport for local development.
- Streamable HTTP transport for remote deployment.

Keep the architecture modular and maintain a clear separation between the frontend, MCP server, design engine, storage and agent adapters.

## 4. Main Application Interface

Create a professional SaaS-style web application.

The UI must look like a real commercial developer tool, not an AI-generated dashboard.

Design references:

- Vercel
- Linear
- Raycast
- Framer
- Modern developer tooling interfaces

Use a sophisticated visual language with:

- Neutral backgrounds.
- Professional typography.
- Subtle borders.
- Carefully controlled spacing.
- Minimal shadows.
- Clean navigation.
- Consistent component styling.
- Responsive layouts.

Avoid generic blue-purple gradients, excessive rounded cards, unnecessary icons and oversized dashboard sections.

### Main Navigation

Create these sections:

1. Overview
2. Design Generator
3. Design Library
4. My Selected Designs
5. MCP Connections
6. Settings

### Overview Page

Display:

- Total generated designs.
- Saved design systems.
- Connected coding agents.
- Recent design projects.
- Recent activity.

Keep the dashboard compact and useful.

### Design Generator Page

Provide the following fields:

- Project name.
- Project description.
- Application type.
- Target audience.
- Preferred framework.
- Light mode / Dark mode / Both.
- Preferred design characteristics.
- UI inspiration / reference websites (e.g., Tailwind CSS, Uber, Amazon, Linear, Vercel, Stripe, Notion).
- Additional design instructions.

Application types should include:

- SaaS Dashboard
- Admin Panel
- Landing Page
- E-commerce
- CRM
- Project Management
- Developer Tool
- Analytics Dashboard
- Portfolio
- Custom Application

Allow users to generate 10–20 design options.

## 5. Design Generation Engine

This is the most important component of the product.

Do not simply generate different color combinations of the same dashboard.

Each design option must have a genuinely different visual identity.

Implement a hybrid generation system consisting of:

A. Curated Design Templates

Create an initial professional design library containing at least 10 distinct design directions.

Examples:

1. Minimal SaaS
2. Premium Dark
3. Enterprise Professional
4. Editorial Design
5. Swiss Minimalism
6. Modern Monochrome
7. Glass-inspired UI
8. Compact Data Dashboard
9. Creative Studio
10. Modern Fintech

Each template must have its own:

- Color palette.
- Typography.
- Layout system.
- Component styling.
- Spacing rules.
- Border treatment.
- Navigation style.
- Visual hierarchy.

B. AI-Powered Design Variations

Allow an optional AI provider to generate new design variations based on project requirements.

Keep AI integration provider-independent.

Do not make the entire platform dependent on one LLM provider.

If no AI API key is configured, the curated template engine must still work properly.

Never use random colors or superficial variations as a substitute for real design diversity.

## 6. Interactive Design Selection Interface

After generating designs, display them in a professional visual gallery.

Requirements:

- Show 10–20 design previews.
- Support grid and list views.
- Display design names and descriptions.
- Provide light and dark previews where applicable.
- Allow opening a larger preview.
- Allow comparing designs.
- Allow selecting one preferred design.
- Allow saving designs for later.
- Allow regenerating variations.
- Allow filtering by design category.
- Clearly indicate the selected design.

The preview must render actual full-page, multi-page HTML/CSS or React-based UI layouts (e.g., Overview, Data & Users, Settings, or Home / Features / Pricing) with scaled thumbnails in the gallery and a full-screen interactive multi-page inspector when clicked.

Do not use static screenshots or generic 3-box dummy cards as design previews.

The developer must be able to see the actual visual layout before making a selection.

### Design Preview Content

Generate previews based on the requested application type.

For example, if the developer requests a SaaS testing dashboard, previews should show realistic testing-dashboard layouts rather than unrelated landing pages.

Include realistic sample content and data.

## 7. Universal MCP Server

Implement a real MCP server using the official TypeScript SDK.

The MCP server must expose the following tools:

### Tool 1: generate_ui_options

Purpose: Generate design options for a project.

Input:

- project_name
- project_description
- application_type
- framework
- theme_preference
- design_preferences
- number_of_options

Output:

- generation_id
- design IDs
- design names
- descriptions
- preview references
- selection interface URL

### Tool 2: get_design_preview

Purpose: Retrieve the preview of a particular design.

Input:

- design_id

Output:

- design metadata
- preview information
- design characteristics

### Tool 3: select_design

Purpose: Save the developer's selected design.

Input:

- generation_id
- design_id

Output:

- selected design ID
- selection status
- design specification reference

### Tool 4: get_selected_design

Purpose: Retrieve the currently selected design for a project.

Input:

- project_id

Output:

- selected design
- design tokens
- component rules
- typography
- layout instructions

### Tool 5: get_design_specification

Purpose: Return the complete implementation specification.

Input:

- project_id
- design_id

Output:

- design tokens
- CSS variables
- typography hierarchy
- spacing system
- component guidelines
- responsive rules
- accessibility requirements
- framework-specific implementation instructions

### Tool 6: get_design_assets

Purpose: Retrieve reusable assets associated with a design.

Input:

- design_id

Output:

- icons
- fonts
- image references
- CSS assets
- component resources

### Tool 7: validate_ui_implementation

Purpose: Check whether an implemented interface follows the selected design.

Input:

- project_id
- design_id
- implementation information

Output:

- validation results
- design consistency score
- detected deviations
- suggested corrections

All tools must have proper schemas, input validation, error handling and meaningful outputs.

Do not implement fake tools that return hardcoded success messages.

## 8. Agent-Agnostic Integration Architecture

Create a universal MCP core.

Do not create separate design engines for different coding agents.

Implement individual configuration and instruction adapters where necessary.

### Claude Code

Support local and remote MCP configuration.

Generate appropriate project instructions for Claude Code.

### Cursor

Support Cursor MCP configuration and project rules.

### OpenAI Codex

Support the relevant Codex MCP configuration and AGENTS.md project instructions.

### Google Antigravity

Support its MCP configuration and compatible project instruction mechanism.

Important:

- Verify current configuration formats against official documentation.
- Do not assume all agents support identical MCP capabilities.
- Provide clear setup instructions for each agent.
- Never claim an integration works without testing it.
- Keep the core MCP tools identical across integrations.

## 9. Browser-Based Selection Mechanism

MCP clients do not all support interactive MCP Apps.

Therefore, create an independent browser-based selection mechanism.

When generate_ui_options is called:

1. Generate the design options.
2. Start or reuse the local preview service.
3. Create a unique generation session.
4. Return the selection interface URL to the coding agent.
5. The agent should present the URL to the developer.
6. The developer opens the browser.
7. The developer selects a design.
8. Save the selection in the database.
9. Make the selected specification available through get_selected_design.

Implement session management and appropriate access controls.

Do not assume the MCP server can automatically open a browser in every client.

Use MCP Apps only as an optional integration where supported.

## 10. Design Consistency Engine

This is a critical feature.

Once a developer selects a design, the coding agent must be able to retrieve its design rules throughout development.

Generate three primary files:

### design-tokens.json

Contains:

- Colors.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Breakpoints.
- Component dimensions.

### design-system.css

Contains:

- CSS custom properties.
- Global styles.
- Typography styles.
- Component foundations.
- Theme definitions.

### DESIGN.md

Contains:

- Design philosophy.
- Layout guidelines.
- Component rules.
- Navigation specifications.
- Button styles.
- Form styles.
- Table styles.
- Responsive requirements.
- Accessibility rules.
- Explicit instructions about visual elements to avoid.

The system must allow the coding agent to retrieve or export these files into the developer's actual project directory.

Do not silently overwrite existing project files.

## 11. Framework Support

Design the implementation specification so it can work with:

- React
- Next.js
- Vue
- Angular
- Svelte
- Plain HTML/CSS

For the MVP, prioritize React and Next.js.

The design specification must remain framework-independent wherever possible.

Framework-specific output should be generated by an adapter.

## 12. UI Implementation Validation

Implement an extensible validation module.

The long-term objective is to compare screenshots of the actual implementation against the selected design.

Potential checks:

- Color consistency.
- Typography consistency.
- Component styling.
- Spacing deviations.
- Layout structure.
- Responsive behavior.

Support screenshot-based comparison through an optional browser automation integration such as Playwright.

Do not present an arbitrary percentage as an accurate design consistency score.

If visual validation is not fully implemented in the first version, clearly identify the supported checks and mark the remaining capabilities as future work.

## 13. Security and Reliability

Implement:

- Input validation.
- Secure session handling.
- Project isolation.
- No hardcoded API keys.
- Environment-based configuration.
- Proper error handling.
- Logging.
- MCP connection lifecycle management.
- Safe preview rendering.
- Protection against unauthorized design selection.
- No arbitrary execution of code received from an MCP client.

Use unique project and generation IDs.

## 14. Testing Requirements

Create meaningful tests for:

- Design generation.
- Design preview rendering.
- Design selection.
- Design specification retrieval.
- Database persistence.
- MCP tool registration.
- MCP tool execution.
- Invalid tool inputs.
- Multiple independent project sessions.
- Agent configuration generation.
- Design export.

Test the MCP server using MCP Inspector.

Create integration tests for every supported coding agent where practical.

Do not mark an agent as fully supported merely because an MCP configuration file was generated.

## 15. Development Phases

Implement the project in the following order.

Phase 1:

- Project architecture.
- Frontend foundation.
- Backend foundation.
- Database.
- Initial design template library.

Phase 2:

- Design generation.
- Visual previews.
- Design gallery.
- Design comparison.
- Design selection.

Phase 3:

- MCP server.
- MCP tool registration.
- Session management.
- Specification retrieval.

Phase 4:

- Design token generation.
- CSS export.
- DESIGN.md generation.
- Project integration.

Phase 5:

- Claude Code integration.
- Cursor integration.
- Codex integration.
- Antigravity integration.

Phase 6:

- Automated tests.
- Visual validation.
- Error handling.
- Documentation.

## 16. Deliverables

At completion, provide:

1. Complete frontend application.
2. Working backend.
3. Functional MCP server.
4. Initial collection of professional design templates.
5. Interactive design-selection gallery.
6. Persistent design selection.
7. Design specification generator.
8. CSS and JSON export.
9. Coding agent integration adapters.
10. Installation and configuration instructions.
11. Environment variable documentation.
12. Unit and integration tests.
13. README.md.
14. Architecture documentation.

## 17. Important Development Instructions

- First inspect the existing repository before changing anything.
- Create an implementation plan and project architecture.
- Do not unnecessarily replace existing configurations.
- Build actual working functionality, not mock interfaces.
- Do not use hardcoded sample responses as substitutes for backend functionality.
- Do not leave buttons or UI controls non-functional.
- Maintain clean, reusable and modular code.
- Use TypeScript types consistently.
- Follow secure coding practices.
- Run tests after each major phase.
- Fix errors before moving to the next phase.
- Document any incomplete integrations honestly.
- Prioritize a functional end-to-end MVP over superficial feature completeness.

The final objective is to create a commercially extensible, universal UI Design Intelligence platform that helps developers use AI coding agents to produce distinctive, professional and consistent application interfaces instead of repetitive generic AI-generated designs.
