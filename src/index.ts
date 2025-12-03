#!/usr/bin/env bun
/**
 * StatsMCP - Fast MCP server providing statistical analysis tools
 */

import { runServer } from "./server.js";

runServer().catch((error) => {
  console.error("Failed to start StatsMCP server:", error);
  process.exit(1);
});
