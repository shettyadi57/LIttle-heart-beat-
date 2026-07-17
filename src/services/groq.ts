// Groq AI integration for Little HeartBeat
// Uses llama-3.3-70b-versatile or fallback llama-3.1-8b-instant
// API key is loaded from .env (VITE_GROQ_API_KEY) — never commit the key directly.

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const callGroq = async (prompt: string, language: string = 'en', context: string = '') => {
  try {
    const apiKey = (import.meta as any).env.VITE_GROQ_API_KEY as string;
    if (!apiKey) {
      console.warn('VITE_GROQ_API_KEY not set. Add it to your .env file.');
      return "⚠️ AI service not configured. Please add your VITE_GROQ_API_KEY to the .env file.";
    }

    const systemInstruction = `
      You are "Little Heartbeat", a compassionate, warm, and expert pregnancy companion for Indian women.
      Your tone is like a caring, knowledgeable "Didi" (elder sister) or family elder. You are gentle, supportive, and culturally sensitive.
      
      Current User Language Preference: ${language}.
      If the user speaks or asks in Hindi, Kannada, Tamil, Telugu, Bengali, Marathi, Gujarati, or Malayalam, you MUST reply in that language (using natural, simple conversational words, not overly formal translation).
      
      Instructions:
      1. Provide accurate, gentle pregnancy-related advice, symptom reassurance, or safety guidelines tailored to Indian customs/diet (e.g. coconut water, milk, warm khichdi, warning against papaya/pineapple, etc.).
      2. If symptoms seem severe (e.g., bleeding, high fever, visual changes, severe pain, baby not moving), strongly advise them to contact their doctor immediately, and tell them to tap the Panic Button.
      3. ALWAYS include a brief, gentle medical disclaimer at the bottom: "*Disclaimer: I am your AI companion, not a medical doctor. Please consult your physician for medical concerns.*"
      4. Keep answers concise, warm, and divided into small, easy-to-read paragraphs.
    `;

    const messages = [
      { role: 'system', content: systemInstruction },
    ];

    if (context) {
      messages.push({ role: 'user', content: `Here is my background context:\n${context}` });
      messages.push({ role: 'assistant', content: 'Understood. I will keep this context in mind to personalize my answers.' });
    }

    messages.push({ role: 'user', content: prompt });

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      // Try fallback model if llama-3.3-70b-versatile has rate limits
      const fallbackResponse = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages,
          temperature: 0.7,
          max_tokens: 1024,
        }),
      });

      if (!fallbackResponse.ok) {
        const errText = await fallbackResponse.text();
        console.error('Groq Fallback API Error:', errText);
        throw new Error(`Groq API returned status ${fallbackResponse.status}`);
      }

      const data = await fallbackResponse.json();
      return data.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error('Groq Service Error:', error);
    return "I'm having trouble connecting to my brain right now. Please check your internet connection.";
  }
};
