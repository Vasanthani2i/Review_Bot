import 'dotenv/config';
import fastify from 'fastify';
import cors from '@fastify/cors';
import pino from 'pino';
import { Webhooks } from '@octokit/webhooks';
import { GitHubMCPClientImpl } from './features/mcp/github-mcp.client.js';
import { SecurityScanner } from './features/analysis/scanners/security.scanner.js';
import { prisma } from './lib/prisma.js';

const logger = pino({ level: 'info' });
export const server = fastify({ logger });

// Initialize services
const mcpClient = new GitHubMCPClientImpl();
const securityScanner = new SecurityScanner(process.env.GEMINI_API_KEY || 'fake-key');

server.register(cors, {
  origin: 'http://localhost:5173',
});
export const webhooks = new Webhooks({
  secret: process.env.GITHUB_WEBHOOK_SECRET || 'development-secret',
});

// Middleware to verify signature
server.addHook('preHandler', async (request, reply) => {
  if (request.url === '/api/webhooks/github') {
    const signature = request.headers['x-hub-signature-256'] as string;
    const body = JSON.stringify(request.body);
    
    // Check if signature exists and verify
    if (!signature || !(await webhooks.verify(body, signature))) {
      logger.error('Invalid webhook signature');
      // Returning the reply stops the request-response cycle and sends the response.
      return reply.status(401).send({ error: 'Invalid signature' });
    }
  }
});

server.post('/api/webhooks/github', async (request, reply) => {
  const payload = request.body as any;
  logger.info('Received GitHub webhook event');

  if (payload.pull_request) {
    logger.info('Processing PR event');
    const ownerName = payload.repository.owner.login;
    const repoName = payload.repository.name;
    const { number: prNumber, head: { sha: commitSha } } = payload.pull_request;

    logger.info(`PR Details: ${ownerName}/${repoName}#${prNumber}`);

    (async () => {
      try {
        const repository = await prisma.repository.upsert({
          where: { owner_name: { owner: ownerName, name: repoName } },
          update: {},
          create: { owner: ownerName, name: repoName },
        });
        logger.info('Repository upserted');

        const review = await prisma.review.create({
          data: {
            repositoryId: repository.id,
            prNumber,
            commitSha,
          },
        });
        logger.info('Review created');

        const files = await mcpClient.getPRFiles(ownerName, repoName, prNumber);
        const findings = await securityScanner.scan(files);

        if (findings.length > 0) {
          await prisma.finding.createMany({
            data: findings.map((f) => ({
              reviewId: review.id,
              ruleId: f.ruleId,
              file: f.file,
              line: f.line,
              message: f.message,
              severity: f.severity,
            })),
          });
          logger.info(`Persisted ${findings.length} findings`);
        }

        logger.info('Analysis complete and persisted');
      } catch (err) {
        logger.error(err, 'Analysis or persistence failed');
      }
    })();
  } else {
    logger.info('Received non-PR webhook event');
  }

  return reply.status(202).send({ message: 'Event accepted' });
});


// API Endpoints
server.get('/api/reviews', async () => {
  return prisma.review.findMany({
    include: { repository: true },
    orderBy: { createdAt: 'desc' },
  });
});

server.get('/api/reviews/:id/findings', async (request, reply) => {
  const { id } = request.params as { id: string };
  const findings = await prisma.finding.findMany({
    where: { reviewId: id },
    include: { rule: true },
  });
  
  if (!findings) return reply.status(404).send({ error: 'Review not found' });
  return findings;
});

const start = async () => {
  try {
    await server.listen({ port: 3000 });
    logger.info('Server listening on port 3000');
  } catch (err) {
    server.log.error(err);
    if (process.env.NODE_ENV !== 'test') process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
    start();
}
