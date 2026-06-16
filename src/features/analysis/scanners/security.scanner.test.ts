import { describe, it, expect, vi } from 'vitest';
import { SecurityScanner } from './security.scanner';

// Mock the Google Generative AI SDK
vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: vi.fn().mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: {
          text: vi.fn().mockReturnValue(JSON.stringify([
            {
              file: 'test.ts',
              line: 1,
              message: 'Mock finding',
              severity: 'high',
              ruleId: 'SEC-001'
            }
          ]))
        }
      })
    })
  }))
}));

describe('SecurityScanner', () => {
  it('should return findings from Gemini API', async () => {
    const scanner = new SecurityScanner('mock-api-key');
    const files = { 'test.ts': 'console.log("hello")' };
    
    const findings = await scanner.scan(files);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].message).toBe('Mock finding');
  });
});
