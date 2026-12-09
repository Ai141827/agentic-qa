
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export interface QAAnalysis {
  requirement: string;
  functionality: string[];
  positiveScenarios: string[];
  negativeScenarios: string[];
  edgeCases: string[];
  securityConsiderations: string[];
  risks: string[];
  clarificationQuestions: string[];
}


export function isQAAnalysis(value: unknown): value is QAAnalysis {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  const arrayFields: (keyof Omit<QAAnalysis, 'requirement'>)[] = [
    'functionality',
    'positiveScenarios',
    'negativeScenarios',
    'edgeCases',
    'securityConsiderations',
    'risks',
    'clarificationQuestions'
  ];

  if (typeof candidate.requirement !== 'string') {
    return false;
  }

  return arrayFields.every((field) => {
    const fieldValue = candidate[field];

    return (
      Array.isArray(fieldValue) &&
      fieldValue.every((item: unknown) => typeof item === 'string')
    );
  });
}


interface OllamaResponse {
  message: {
    content: string;
  };
}

export async function analyseRequirement(
  requirement: string
): Promise<QAAnalysis> {
  const normalizedRequirement = requirement.trim();

  if (!normalizedRequirement) {
    throw new Error('Requirement cannot be empty.');
  }

  // Read the QA instructions from the prompt file.
  const promptPath = resolve(
    process.cwd(),
    'prompts/analyse-requirements.md'
  );

  const systemPrompt = await readFile(promptPath, 'utf-8');

  // Allow up to 5 minutes for Ollama to respond
const timeoutSignal = AbortSignal.timeout(300000);

  // Send the requirement to the local Ollama API.
  const response = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    signal: timeoutSignal,
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'qwen3.5:9b',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: `Analyse this software requirement:\n${normalizedRequirement}`
        }
      ],
      format: 'json',
      stream: false,
      options: {
        temperature: 0.2
      }
    })
  });

  if (!response.ok) {
    throw new Error(
      `Ollama API error: ${response.status} ${response.statusText}`
    );
  }

  const result = await response.json() as OllamaResponse;

  // Convert the AI response from JSON text into an object.
 const analysis: unknown = JSON.parse(result.message.content);

 // Validate the AI-generated response.
 if (!isQAAnalysis(analysis)) {
  throw new Error('Invalid AI response: incorrect JSON structure.');
 }

  return {
    ...analysis,
    requirement: normalizedRequirement
  };
}
