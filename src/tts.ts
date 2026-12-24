const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
// Uses the exact same hidden key from your .env file as src/gemini.ts.
const MODEL = 'gemini-3.8-flash-lite-tts';
// Picks the fast talking chef instead of the writing chef.
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
// Builds the exact same Google kitchen address, just plugged in with our talking chef.
export async function speakText(text:String):Promise<string>{
  const response =await fetch(API_URL,{
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': API_KEY,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    }),
  });
  const data = await response.json();
  if(!response.ok)
  {
    throw new Error(data.error?.message || 'TTS request failed');
  }
  const audioPart = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!audioPart?.data || !audioPart?.mimeType) {
    throw new Error('No audio data returned by Gemini.');
  }
  return `data:${audioPart.mimeType};base64,${audioPart.data}`;
}