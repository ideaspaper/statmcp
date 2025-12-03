/**
 * Tool registry and request handler
 */

import { descriptiveTools } from "./descriptive.js";
import { inferentialTools } from "./inferential.js";
import { regressionTools } from "./regression.js";
import { timeseriesTools } from "./timeseries.js";
import type { ToolDefinition } from "../types/index.js";
import { StatsError } from "../utils/errors.js";

// Combine all tools
export const allTools: ToolDefinition[] = [
  ...descriptiveTools,
  ...inferentialTools,
  ...regressionTools,
  ...timeseriesTools,
];

// Create a map for quick lookup
const toolMap = new Map<string, ToolDefinition>();
for (const tool of allTools) {
  toolMap.set(tool.name, tool);
}

/**
 * Get all tool definitions for MCP registration
 */
export function getToolDefinitions() {
  return allTools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema,
  }));
}

/**
 * Handle a tool call request
 */
export async function handleToolCall(
  name: string,
  args: unknown
): Promise<{ content: { type: "text"; text: string }[]; isError?: boolean }> {
  const tool = toolMap.get(name);

  if (!tool) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ error: true, message: `Unknown tool: ${name}` }),
        },
      ],
      isError: true,
    };
  }

  try {
    const result = await tool.handler(args);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    if (error instanceof StatsError) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(error.toJSON()),
          },
        ],
        isError: true,
      };
    }

    if (error instanceof Error) {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              error: true,
              message: error.message,
            }),
          },
        ],
        isError: true,
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            error: true,
            message: "An unknown error occurred",
          }),
        },
      ],
      isError: true,
    };
  }
}

export { descriptiveTools, inferentialTools, regressionTools, timeseriesTools };
