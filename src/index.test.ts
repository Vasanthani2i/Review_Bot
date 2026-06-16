import { describe, it, expect, vi } from 'vitest';
import fastify from 'fastify';
import { Webhooks } from '@octokit/webhooks';

// Mock imports
vi.mock('@octokit/webhooks', () => ({
  Webhooks: vi.fn().mockImplementation(() => ({
    verify: vi.fn().mockResolvedValue(true),
  })),
}));

// Mock services to avoid DB/API calls
vi.mock('./features/mcp/github-mcp.client.js', () => ({
  GitHubMCPClientImpl: vi.fn().mockImplementation(() => ({
    getPRFiles: vi.fn().mockResolvedValue({ 'test.ts': 'code' }),
  })),
}));

vi.mock('./features/analysis/scanners/security.scanner.js', () => ({
  SecurityScanner: vi.fn().mockImplementation(() => ({
    scan: vi.fn().mockResolvedValue([]),
  })),
}));

vi.mock('./lib/prisma.js', () => ({
  prisma: {
    repository: { upsert: vi.fn().mockResolvedValue({ id: '1' }) },
    review: { create: vi.fn().mockResolvedValue({ id: '1' }) },
    finding: { createMany: vi.fn() },
  },
}));

// Import app components
import { server } from './index'; // Need to export server from index.ts

describe('Webhook Handler', () => {
  it('should accept valid signed webhook requests', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/webhooks/github',
      headers: {
        'x-hub-signature-256': 'sha256=mock-sig',
      },
      payload: { pull_request: { number: 1, head: { sha: 'abc' } }, repository: { name: 'repo', owner: { login: 'owner' } } },
    });

    expect(response.statusCode).toBe(202);
  });

  it('should reject requests with invalid signatures', async () => {
    // Mock the webhooks instance for this test
    const mockWebhooks = {
        verify: vi.fn().mockResolvedValue(false)
    };
    
    // Replace the global webhooks with our mock for this test
    vi.mocked(Webhooks).mockImplementation(() => mockWebhooks as any);

    const response = await server.inject({
      method: 'POST',
      url: '/api/webhooks/github',
      headers: {
        'x-hub-signature-256': 'sha256=invalid-sig',
      },
      payload: { test: 'data' },
    });

    expect(response.statusCode).toBe(401);
  });
});
