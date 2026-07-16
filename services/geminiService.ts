import { LifetimeResult } from '../store/types';
import { calculateLifetimeCost } from '../utils/calculations';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
  }[];
}

export async function calculateLifetimeWithAI(
  product: string,
  price: number,
  monthlySalary: number,
  currency: string,
  apiKey: string
): Promise<LifetimeResult> {
  const timeCalc = calculateLifetimeCost(price, monthlySalary);

  // If no API key, return local calculation
  if (!apiKey || apiKey.trim() === '') {
    return {
      product,
      price,
      ...timeCalc,
      aiInsight: `Este producto equivale al ${timeCalc.percentage}% de tu salario mensual. Necesitarías trabajar ${timeCalc.totalHours} horas para comprarlo.`,
      aiAlternatives: [
        'Considera buscar alternativas más económicas',
        'Podrías ahorrar un poco cada mes para comprarlo',
        'Evalúa si realmente lo necesitas o es un capricho',
      ],
      aiReflection: timeCalc.percentage > 50
        ? 'Este es un gasto significativo. Tómate un tiempo para pensar si es la mejor decisión financiera.'
        : timeCalc.percentage > 20
        ? 'Es un gasto considerable pero manejable si lo planificas bien.'
        : 'Es un gasto razonable dentro de tu presupuesto.',
    };
  }

  const prompt = `Eres un asesor financiero amigable y directo. Un usuario gana ${currency}${monthlySalary.toLocaleString()} al mes y quiere comprar "${product}" que cuesta ${currency}${price.toLocaleString()}.

Esto equivale a ${timeCalc.days} días, ${timeCalc.hours} horas y ${timeCalc.minutes} minutos de trabajo (${timeCalc.totalHours} horas totales), que es el ${timeCalc.percentage}% de su salario mensual.

Responde SOLO con un JSON válido (sin markdown, sin backticks) con esta estructura exacta:
{
  "insight": "Un párrafo corto (2-3 frases) contextualizando qué significa este gasto en términos de tiempo de vida. Sé creativo, usa analogías interesantes.",
  "alternatives": ["alternativa 1 más económica", "alternativa 2", "alternativa 3"],
  "reflection": "Una reflexión personal breve sobre si vale la pena este gasto"
}`;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data: GeminiResponse = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Clean the response - remove any markdown formatting
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const aiData = JSON.parse(cleanText);

    return {
      product,
      price,
      ...timeCalc,
      aiInsight: aiData.insight || 'No se pudo obtener el análisis de IA.',
      aiAlternatives: aiData.alternatives || [],
      aiReflection: aiData.reflection || '',
    };
  } catch (error) {
    console.error('Gemini API error:', error);
    // Fallback to local calculation
    return {
      product,
      price,
      ...timeCalc,
      aiInsight: `Comprar "${product}" te costará ${timeCalc.totalHours} horas de tu vida laboral. Eso es ${timeCalc.percentage}% de lo que ganas en un mes.`,
      aiAlternatives: [
        'Busca opciones reacondicionadas o de segunda mano',
        'Espera a temporada de descuentos',
        'Divide el pago en cuotas sin interés',
      ],
      aiReflection: 'Recuerda: cada compra es una decisión sobre cómo inviertes tu tiempo de vida.',
    };
  }
}
