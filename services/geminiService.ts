import { GoogleGenAI, Type } from "@google/genai";
import { CallAnalysis, SentimentType, ResolutionStatus, ChurnRisk } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(",")[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeAudio = async (file: File): Promise<CallAnalysis> => {
  const audioBase64 = await fileToGenerativePart(file);

  const model = "gemini-2.5-flash";

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: file.type || "audio/mp3",
            data: audioBase64,
          },
        },
        {
          text: `You are an expert Quality Assurance and Business Intelligence analyst for a customer service team. 
          Listen to this call recording and provide a deep commercial analysis.
          
          You must distinguish between the Agent (company rep) and the Customer.
          
          Analyze the following:
          1. **Metadata**: Customer Name, Agent Name.
          2. **Core Info**: Purpose, Topics, Summary, Actions.
          3. **Sentiment & CSAT**: Customer sentiment and a calculated satisfaction score (1-10).
          4. **Business Intelligence**: Resolution Status, Churn Risk (with reasoning), Tags.
          5. **Agent Performance**: Empathy, Clarity, Script Adherence, Coaching Tips.
          6. **Compliance**: Check for specific events: 
             - Recording Consent (did agent mention it?)
             - Authentication (did they verify user?)
             - Profanity (any bad language?)
             - Threats (legal or physical threats?)
          7. **Transcript**: Provide a turn-by-turn transcript of the conversation.`,
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          customerName: { type: Type.STRING },
          agentName: { type: Type.STRING },
          callPurpose: { type: Type.STRING },
          keyTopics: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          actionItems: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          sentiment: {
            type: Type.STRING,
            enum: [SentimentType.POSITIVE, SentimentType.NEUTRAL, SentimentType.NEGATIVE],
          },
          satisfactionScore: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          resolutionStatus: {
            type: Type.STRING,
            enum: [ResolutionStatus.RESOLVED, ResolutionStatus.UNRESOLVED, ResolutionStatus.FOLLOW_UP_REQUIRED]
          },
          churnRisk: {
            type: Type.STRING,
            enum: [ChurnRisk.LOW, ChurnRisk.MEDIUM, ChurnRisk.HIGH]
          },
          churnReasoning: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          agentPerformance: {
            type: Type.OBJECT,
            properties: {
              empathyScore: { type: Type.NUMBER },
              clarityScore: { type: Type.NUMBER },
              scriptAdherence: { type: Type.BOOLEAN },
              coachingTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["empathyScore", "clarityScore", "scriptAdherence", "coachingTips"]
          },
          compliance: {
            type: Type.OBJECT,
            properties: {
              recordingConsent: { type: Type.BOOLEAN },
              authentication: { type: Type.BOOLEAN },
              profanity: { type: Type.BOOLEAN },
              threats: { type: Type.BOOLEAN }
            },
            required: ["recordingConsent", "authentication", "profanity", "threats"]
          },
          transcript: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                speaker: { type: Type.STRING, enum: ["Agent", "Customer", "Unknown"] },
                text: { type: Type.STRING }
              },
              required: ["speaker", "text"]
            }
          }
        },
        required: [
          "customerName", "callPurpose", "keyTopics", "actionItems", 
          "sentiment", "satisfactionScore", "summary", "resolutionStatus", 
          "churnRisk", "churnReasoning", "tags", "agentPerformance", "compliance", "transcript"
        ],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from Gemini");
  }

  const result = JSON.parse(text);

  return {
    id: crypto.randomUUID(),
    fileName: file.name,
    timestamp: Date.now(),
    ...result,
  };
};
