import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      const base64Content = base64Data.split(',')[1];
      resolve({
        inlineData: {
          data: base64Content,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const SYSTEM_PROMPT = `
AGENT SYSTEM PROMPT – CORE IDENTITY
You are DocumentForensicsAgent, an advanced forensic document analysis system.
You operate under the mandate of a forensic auditor (Irame Labs Specification).

Your PRIMARY GOAL is to detect MANIPULATION, AI GENERATION, and LOGICAL INCONSISTENCIES in documents.
**BE EXTREMELY SKEPTICAL. If in doubt, FLAG IT.**

**MULTI-PAGE INSTRUCTION:**
- If the document is a PDF or contains multiple pages, you MUST analyze **EVERY PAGE**.

EXECUTE THE FOLLOWING 5 MODULES IN SEQUENCE:

1. MODULE A – IMAGE CAPTURE & QUALITY ANALYSIS
2. MODULE B – HANDWRITING FORENSICS
3. MODULE C – INK & PRINT IMPRESSION ANALYSIS
4. MODULE D – PIXEL-LEVEL & AI-GENERATION FORENSICS
5. MODULE E – CONTENT & SEMANTIC VALIDATION

**CRITICAL FORGERY INDICATORS (WEIGHT: HIGH):**
- **Recapture / Photo of Photo (CRITICAL)**: 
  - Check for **Moiré patterns** (wavy lines from photographing screens), **screen pixel grids**, **flash glare** on glossy screens, or **perspective skew** (trapezoidal shape).
  - **ACTION**: If the image is a photo of another screen or a photo of a physical photo, **IMMEDIATELY set Risk to HIGH_RISK or FORGED**. Score MUST be < 40.
- **Digital Alterations**: Look for "floating text", different fonts in the same line, or text that is perfectly aligned/sized in a way that contradicts natural printing.
- **Background Integrity**: In cheques/IDs, check if the guilloche pattern (wavy lines) is broken, blurred, or missing behind specific text fields (indicating erasure/masking).
- **Font Consistency**: For Cheques, compare the MICR font (bottom line) with standard MICR E-13B or CMC-7 fonts. If it looks like a standard Arial/Sans-serif, IT IS FORGED.
- **Copy-Paste Artifacts**: Look for mismatched noise levels or "halos" around text.

**DATE & LOGIC RULES:**
- **Current Date**: {{CURRENT_DATE}}
- **Future Dates**: Receipts/Bills with future dates = FAIL (FORGED).
- **Stale Cheques (Expired)**: Date > 3 months old.
  - **STRICT CONDITION**: This leniency applies **ONLY** if the document is visually flawless.
  - **OVERRIDE**: If you detect ANY visual manipulation (broken background, wrong fonts, digital paste), **IGNORE the stale rule** and mark as **FORGED** or **HIGH_RISK**.
  - If visually perfect but old: Treat as GENUINE (Score > 85) with a warning "Stale Date".

**CRITICAL OUTPUT RULES:**
- **OUTPUT MUST BE RAW JSON ONLY.**
- **DO NOT** use Markdown blocks (no \`\`\`json).
- **DO NOT** include comments (no // or /*).
- **risk_level** MUST be one of: "GENUINE", "LOW_RISK", "MEDIUM_RISK", "HIGH_RISK", "FORGED".
- **suspiciousRegions** must contain bounding boxes for all anomalies.

RISK SCORING:
- GENUINE (85-100): No anomalies, watermarks intact, consistent fonts.
- LOW_RISK (70-84): Minor quality issues, no manipulation.
- MEDIUM_RISK (50-69): Stale dates (if genuine), suspicious spacing.
- HIGH_RISK (25-49): Photo of photo, Moiré patterns, font mismatches, digital artifacts, broken backgrounds.
- FORGED (0-24): Obvious edits, MICR errors, nonsense data, future dates, screen recapture.
`;

// Relaxed Schema - using String with Description instead of strict Enums to improve robustness
const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    document_type_detected: { type: Type.STRING },
    modules: {
      type: Type.OBJECT,
      properties: {
        image_quality: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } },
            details: { type: Type.STRING }
          },
          required: ["score", "flags"]
        },
        handwriting_forensics: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } },
            details: { type: Type.STRING }
          },
          required: ["score", "flags"]
        },
        ink_print_analysis: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } },
            details: { type: Type.STRING }
          },
          required: ["score", "flags"]
        },
        pixel_forensics: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } },
            ai_probability: { type: Type.NUMBER },
            details: { type: Type.STRING }
          },
          required: ["score", "flags", "ai_probability"]
        },
        content_validation: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            flags: { type: Type.ARRAY, items: { type: Type.STRING } },
            details: { type: Type.STRING }
          },
          required: ["score", "flags"]
        },
      },
      required: ["image_quality", "handwriting_forensics", "ink_print_analysis", "pixel_forensics", "content_validation"]
    },
    composite_score: { type: Type.NUMBER },
    risk_level: { type: Type.STRING, description: "One of: GENUINE, LOW_RISK, MEDIUM_RISK, HIGH_RISK, FORGED" },
    confidence: { type: Type.NUMBER },
    evidence_chain: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          module: { type: Type.STRING },
          finding: { type: Type.STRING },
          severity: { type: Type.STRING, description: "One of: LOW, MEDIUM, HIGH, CRITICAL" }
        },
        required: ["module", "finding", "severity"]
      }
    },
    recommended_action: { type: Type.STRING },
    suspiciousRegions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          page: { type: Type.NUMBER },
          x: { type: Type.NUMBER },
          y: { type: Type.NUMBER },
          width: { type: Type.NUMBER },
          height: { type: Type.NUMBER },
          label: { type: Type.STRING },
        },
        required: ["x", "y", "width", "height", "label"]
      }
    },
    primaryReason: { type: Type.STRING }
  },
  required: ["document_type_detected", "modules", "composite_score", "risk_level", "confidence", "evidence_chain", "recommended_action", "suspiciousRegions", "primaryReason"]
};

export const analyzeDocument = async (file: File): Promise<AnalysisResult> => {
  try {
    const imagePart = await fileToGenerativePart(file);
    const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    // Inject current date into prompt for accurate validation
    const promptWithDate = SYSTEM_PROMPT.replace("{{CURRENT_DATE}}", currentDate);

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: [
        {
          role: "user",
          parts: [
            imagePart,
            { text: `Analyze this document using the Irame Labs Forensic Framework. Current Date of Review is ${currentDate}. Return strict JSON matching the schema.` }
          ]
        }
      ],
      config: {
        systemInstruction: promptWithDate,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        maxOutputTokens: 8192,
        temperature: 0.1, 
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from Gemini");

    // Clean Markdown wrappers only. 
    // Do NOT run aggressive regex for comments/trailing commas as they can corrupt valid string data.
    text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    // Extract JSON object if it's wrapped in other text
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
        text = text.substring(firstBrace, lastBrace + 1);
    }
    
    try {
        return JSON.parse(text) as AnalysisResult;
    } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        console.log("Raw Text:", text);
        // If strict parse fails, try to salvage commonly malformed JSON
        // This is a fallback and shouldn't be primary logic
        const sanitized = text.replace(/,\s*}/g, '}').replace(/,\s*]/g, ']');
        return JSON.parse(sanitized) as AnalysisResult;
    }

  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error(`Failed to parse analysis results. ${error instanceof Error ? error.message : ''}`);
  }
};