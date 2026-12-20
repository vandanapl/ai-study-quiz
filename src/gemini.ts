const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = 'gemini-3.5-flash-lite'; // or 'gemini-3.5-flash-lite' for faster replies
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export async function generateQuiz(notes: string): Promise<QuizQuestion[]> {
  const prompt = `Create 3 multiple-choice quiz questions using only these study notes. Each question must have 3 short options and a correctIndex (0, 1, or 2).\n\nNotes:\n${notes}`;

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': API_KEY,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              question: { type: 'STRING' },
              options: {
                type: 'ARRAY',
                items: { type: 'STRING' },
              },
              correctIndex: { type: 'INTEGER' },
            },
            required: ['question', 'options', 'correctIndex'],
          },
        },
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'API request failed');
  }

  const rawText: string = data.candidates[0].content.parts[0].text;
  const quiz: QuizQuestion[] = JSON.parse(rawText);
  return quiz;
}