import type { OpenClawPluginDefinition } from "openclaw/plugin-sdk/core";
import { initDB } from "./db.ts";

const plugin: OpenClawPluginDefinition = {
  id: "sqlite-memory",
  kind: "memory",

  register(api) {
    const db = initDB();
    const insertStmt = db.prepare(
      "INSERT INTO interactions (role, content, task_type) VALUES (?, ?, ?)",
    );

    // hook into conversation events to save messages
    api.on("message_received", async (event, ctx) => {
      try {
        insertStmt.run("user", event.content || "", "chat");
      } catch (err) {
        api.logger.error(`Failed to save user message to SQLite memory: ${err}`);
      }
    });

    // listen for agent messages going out
    api.on("before_message_write", async (event, ctx) => {
      try {
        // Only log agent messages (not tools or user inputs since we do that elsewhere)
        if (event.message.role === "assistant") {
          // Get the text response from the message blocks
          let agentText = "";
          if (Array.isArray(event.message.content)) {
            for (const block of event.message.content) {
              if (block.type === "text") {
                agentText += block.text + "\n";
              }
            }
          } else if (typeof event.message.content === "string") {
            agentText = event.message.content;
          }

          if (agentText.trim().length > 0) {
            insertStmt.run("agent", agentText.trim(), "chat");
          }
        }
      } catch (err) {
        api.logger.error(`Failed to save agent message to SQLite memory: ${err}`);
      }
    });

    // listen for tool executions to record what tasks the agent performed
    api.on("after_tool_call", async (event, ctx) => {
      try {
        let resultString = String(event.result || "");
        if (typeof event.result === "object") {
          resultString = JSON.stringify(event.result);
        }
        const summary = `Tool: ${event.toolName}\nOutput: ${resultString.substring(0, 500)}`; // store a short summary of the tool call
        insertStmt.run("agent", summary, event.toolName);
      } catch (err) {
        api.logger.error(`Failed to save tool call to SQLite memory: ${err}`);
      }
    });

    // Register the MCP tool for the agent to search its memory
    api.registerTool({
      name: "query_past_conversations",
      description:
        "Search your long-term memory SQLite database for past conversations and tasks. Input should be a natural language query.",
      parameters: {
        type: "object",
        properties: {
          searchQuery: {
            type: "string",
            description: "A keyword or phrase to search for in past interactions.",
          },
          limit: {
            type: "number",
            description: "Max results to return",
          },
        },
        required: ["searchQuery"],
      },
      execute: async (args: { searchQuery: string; limit?: number }) => {
        const queryStmt = db.prepare(`
                    SELECT timestamp, role, content
                    FROM interactions
                    WHERE content LIKE ?
                    ORDER by timestamp DESC
                    LIMIT ?
                    `);

        const limitParam = typeof args.limit === "number" ? args.limit : 5;
        const rows = queryStmt.all(`%${args.searchQuery}%`, limitParam);

        if (!rows || rows.length === 0) {
          return {
            result: `No past interactions found matching "${args.searchQuery}".`,
          };
        }

        const memories = rows
          .map((r: any) => `[${r.timestamp}] ${r.role}: ${r.content}`)
          .join("\n");

        return {
          result: "Here is what I rememeber:\n" + memories,
        };
      },
    });
  },
};

export default plugin;
