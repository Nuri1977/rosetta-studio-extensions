// What vendor/server.js runs: the official Filesystem server with only the
// tools that declare themselves read-only. Studio gives MCP tools to the
// assistant in Ask mode too and asks nothing before they run, so a tool that
// writes must not be there at all. (Release 1.0.0 has no --read-only option.)
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { main } from '@modelcontextprotocol/server-filesystem/dist/index.js';

const { registerTool } = McpServer.prototype;
McpServer.prototype.registerTool = function registerReadOnlyTool(name, config, handler) {
  const tool = registerTool.call(this, name, config, handler);
  // Removed before any client connects; a tool without the hint goes too.
  if (config.annotations?.readOnlyHint !== true) tool.remove();
  return tool;
};

const folders = process.argv.slice(2);
if (folders.length === 0) {
  console.error('Local files: no folder given');
  process.exit(1);
}
main(folders).catch((error) => {
  console.error('Local files: the server could not start:', error);
  process.exit(1);
});
