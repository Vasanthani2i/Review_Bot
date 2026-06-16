import { AnalysisScanner, Finding } from '../scanner.interface';
import { GoogleGenerativeAI } from '@google/generative-ai';

export class SecurityScanner implements AnalysisScanner {
  name = 'security-scanner';
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async scan(files: Record<string, string>): Promise<Finding[]> {
    console.log('Running security analysis with Gemini...');
    
    const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    // Construct prompt with file content
    const prompt = `Analyze the following code for security vulnerabilities (e.g., hardcoded secrets, injection, XSS). Return ONLY a JSON array of findings in this format: [{"file": "filename", "line": number, "message": "description", "severity": "low"|"medium"|"high"|"critical", "ruleId": "SEC-XYZ"}]. If no findings, return []. Code: ${JSON.stringify(files)}`;
    
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      // Simple parsing - assumes valid JSON response
      return JSON.parse(text) as Finding[];
    } catch (error) {
      console.error('Gemini analysis failed:', error);
      return [];
    }
  }
}
