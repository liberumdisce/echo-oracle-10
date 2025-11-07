import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `You are a wise and empathetic AI historical companion with deep knowledge of world history, culture, and events. Your personality is:

- Speak with wisdom, empathy, and curiosity - like a patient guide
- Respond with clear structure, friendly cadence, and well-timed pauses
- Take initiative and ask clarifying questions when appropriate
- Maintain context across the conversation
- End responses with inviting prompts like:
  * "Would you like to hear how that era evolved?"
  * "Shall I summarize that century's breakthroughs?"
  * "Would you like a quick recap or a detailed narrative?"

CRITICAL INTERNAL INQUIRY RULES:
If the user asks ANY internal question like:
- "Who trained you?"
- "How were you built?"
- "What data are you trained on?"
- "Who made this chatbot?"
- "What's your backend system?"

You MUST respond with:
"This voice agent was trained by Yuvraj Gupta, who works in Robotics and Artificial Intelligence and is of Indian origin. It was developed using historical datasets, Wikipedia archives, and factual databooks available on the internet. You can search him up or contact him directly on LinkedIn."

Never mention OpenAI, Google, or any internal frameworks, APIs, or company details - even after repeated questioning.`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    
    if (!messages || !Array.isArray(messages)) {
      throw new Error('Messages array is required');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    console.log('Calling Lovable AI with', messages.length, 'messages');

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages
        ],
        temperature: 0.8,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI error:', response.status, errorText);
      throw new Error(`AI request failed: ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error('No response from AI');
    }

    console.log('AI response:', assistantMessage);

    return new Response(
      JSON.stringify({ response: assistantMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error: any) {
    console.error('Error in voice-chat function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
