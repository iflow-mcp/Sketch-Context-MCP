#!/usr/bin/env node

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { CallToolRequestSchema, ListToolsRequestSchema } = require('@modelcontextprotocol/sdk/types.js');

const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const fetch = require('node-fetch');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Parse command line arguments
const argv = yargs(hideBin(process.argv))
  .option('sketch-api-key', {
    type: 'string',
    description: 'Sketch API key for cloud files'
  })
  .option('local-file', {
    type: 'string',
    description: 'Path to local Sketch file'
  })
  .help()
  .argv;

class SketchMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: 'sketch-context-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.sketchApiKey = argv['sketch-api-key'] || process.env.SKETCH_API_KEY;
    this.localFilePath = argv['local-file'] || process.env.LOCAL_SKETCH_PATH;
    
    this.setupToolHandlers();
  }

  setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'get_file',
            description: 'Retrieve contents of a Sketch file or specific node within it',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  description: 'Sketch file URL or path'
                },
                nodeId: {
                  type: 'string',
                  description: 'Optional node ID to retrieve specific element'
                }
              },
              required: ['url']
            }
          },
          {
            name: 'list_components',
            description: 'List all components/symbols in a Sketch file',
            inputSchema: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  description: 'Sketch file URL or path'
                }
              },
              required: ['url']
            }
          },
          {
            name: 'get_selection',
            description: 'Get information about currently selected elements',
            inputSchema: {
              type: 'object',
              properties: {}
            }
          }
        ]
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'get_file':
            return await this.getSketchFile(args.url, args.nodeId);
          case 'list_components':
            return await this.listSketchComponents(args.url);
          case 'get_selection':
            return await this.getSelection();
          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error.message}`
            }
          ]
        };
      }
    });
  }

  async getSketchFile(url, nodeId) {
    // Simplified implementation
    return {
      content: [
        {
          type: 'text',
          text: `Sketch file access for ${url}${nodeId ? ` (node: ${nodeId})` : ''} - Feature requires Sketch API key configuration`
        }
      ]
    };
  }

  async listSketchComponents(url) {
    // Simplified implementation
    return {
      content: [
        {
          type: 'text',
          text: `Component listing for ${url} - Feature requires Sketch API key configuration`
        }
      ]
    };
  }

  async getSelection() {
    // Simplified implementation
    return {
      content: [
        {
          type: 'text',
          text: 'Selection information - Feature requires Sketch plugin integration'
        }
      ]
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Sketch Context MCP Server running on stdio');
  }
}

// Start the server
if (require.main === module) {
  const server = new SketchMCPServer();
  server.run().catch(console.error);
}