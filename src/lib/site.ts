/** Public address of the site, used in install snippets. Override per host with NEXT_PUBLIC_SITE_URL. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://fade-ui.fade-ui.workers.dev";

/** MCP config: shadcn's official server, which reads the registries in components.json */
export const MCP_CONFIG = `{
  "mcpServers": {
    "shadcn": {
      "command": "npx",
      "args": ["shadcn@latest", "mcp"]
    }
  }
}`;
