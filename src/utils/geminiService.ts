import { AnalyticsSummary } from './analytics';
import { Expense, Category, PeerDue, Subscription } from '../types/expense';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface GeminiContext {
  analytics: AnalyticsSummary;
  expenses: Expense[];
  categories: Category[];
  dues: PeerDue[];
  subscriptions: Subscription[];
}

export const GeminiService = {
  // Conversational Student Copilot
  askGemini: async (
    apiKey: string,
    userQuery: string,
    chatHistory: ChatMessage[],
    context: GeminiContext
  ): Promise<string> => {
    // If no API key is provided, use offline intelligent heuristic student engine
    if (!apiKey || apiKey.trim() === '') {
      return GeminiService.generateOfflineResponse(userQuery, context);
    }

    try {
      const topCat = [...context.analytics.categorySummaries].sort((a, b) => b.spent - a.spent)[0];
      const topCatName = topCat ? topCat.category.name : 'Food & Canteen';
      const topCatSpent = topCat ? topCat.spent : 0;

      const systemInstruction = `
You are "CampusPay Copilot", a friendly, ultra-practical AI financial coach built specifically for college & university students.
Current Student Financial Reality:
- Total Monthly Budget: ₹${context.analytics.totalBudget.toLocaleString()}
- Total Spent This Month: ₹${context.analytics.currentMonthSpent.toLocaleString()} (${context.analytics.percentSpent}%)
- Remaining Safe Spend Allowance: ₹${context.analytics.dailySafeAllowance}/day for the remaining ${context.analytics.daysRemaining} days.
- Student Financial Health Score: ${context.analytics.healthScore}/100.
- Top Spending Category: "${topCatName}" (₹${topCatSpent.toLocaleString()}).
- Unsettled Peer Debts: ${context.dues.filter((d) => !d.isSettled).length} pending loans.
- Active Recurring Subscriptions: ${context.subscriptions.filter((s) => s.status === 'active').length} active plans.

Tone & Rules:
1. Speak in an encouraging, practical, relatable student voice (understand hostel life, canteen food, chai runs, metro passes, group splits).
2. Give actionable, numbered tips with estimated rupee savings.
3. Be concise and scannable (use bullet points, bold text, and emojis).
4. If they ask if they can afford an outing, cross-reference with their ₹${context.analytics.dailySafeAllowance}/day safe allowance.
`;

      const contents = [
        {
          role: 'user',
          parts: [{ text: `${systemInstruction}\n\nStudent question: ${userQuery}` }],
        },
      ];

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 600,
            },
          }),
        }
      );

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        console.warn('Gemini API returned error:', errJson);
        return (
          `⚠️ (Gemini API returned status ${response.status}: ${errJson?.error?.message || 'Check your API key'}). ` +
          `Here is advice from the CampusPay offline engine instead:\n\n` +
          GeminiService.generateOfflineResponse(userQuery, context)
        );
      }

      const data = await response.json();
      const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      return answer || GeminiService.generateOfflineResponse(userQuery, context);
    } catch (err: any) {
      console.warn('Gemini fetch failed, falling back:', err);
      return (
        `⚠️ Network error communicating with Gemini API. Showing offline Campus Coach insights:\n\n` +
        GeminiService.generateOfflineResponse(userQuery, context)
      );
    }
  },

  // Multimodal Receipt Vision OCR
  analyzeReceiptImage: async (
    apiKey: string,
    base64Data: string,
    mimeType: string,
    categories: Category[]
  ): Promise<{
    title: string;
    amount: number;
    date: string;
    categoryId: string;
    tags: string[];
    notes: string;
  }> => {
    if (!apiKey) {
      throw new Error('No Gemini API key provided');
    }

    const availableCategories = categories.map((c) => c.id).join(', ');
    const prompt = `
Analyze this receipt or bill image. Extract:
1. Store or merchant title (short, clean)
2. Total amount paid (number only, in INR or local currency)
3. Transaction date (YYYY-MM-DD format, fallback to today)
4. Most appropriate categoryId from this list: [${availableCategories}]
5. 2-3 relevant tags as array
6. Brief notes summarizing line items

Respond ONLY with raw JSON matching this schema:
{
  "title": "string",
  "amount": number,
  "date": "YYYY-MM-DD",
  "categoryId": "string",
  "tags": ["string"],
  "notes": "string"
}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey.trim()}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: mimeType || 'image/jpeg',
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini Vision API error: ${response.statusText}`);
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const cleanJson = rawText.replace(/```json|```/g, '').trim();
    return JSON.parse(cleanJson);
  },

  // Offline Smart Heuristic Responder
  generateOfflineResponse: (query: string, context: GeminiContext): string => {
    const q = query.toLowerCase();
    const allowance = context.analytics.dailySafeAllowance;
    const remainingDays = context.analytics.daysRemaining;
    const remainingBudget = context.analytics.remainingBudget;

    const topCat = [...context.analytics.categorySummaries].sort((a, b) => b.spent - a.spent)[0];
    const topCatName = topCat ? topCat.category.name : 'Food & Canteen';
    const topCatSpent = topCat ? topCat.spent : 0;

    // Outing / Affordability Query
    if (/afford|outing|dinner|party|weekend|movie|go out/i.test(q)) {
      if (allowance < 180) {
        return (
          `⚠️ **Caution: Tight Campus Buffer Ahead!**\n\n` +
          `• Your current safe allowance is **₹${allowance}/day** with **${remainingDays} days** left in the month.\n` +
          `• Spending ₹400–₹500 on a dinner will crush your daily budget down to ~₹${Math.max(20, Math.round(allowance - 400 / remainingDays))}/day.\n\n` +
          `🎯 **Smart Student Compromise:** Suggest a campus coffee meetup or hostel Maggi/movie night instead of a fancy cafe! You'll save ₹350 easily.`
        );
      } else {
        return (
          `✅ **Safe to Celebrate!**\n\n` +
          `• You have **₹${remainingBudget.toFixed(0)}** remaining and a healthy **₹${allowance}/day** buffer.\n` +
          `• A ₹350–₹500 outing will keep you comfortably on track for month-end.\n` +
          `💡 **Hack:** Split the bill immediately on CampusPay's Bill Splitter so you don't get stuck footing the tip!`
        );
      }
    }

    // Save Money / Budget Cut Query
    if (/save|cut|reduce|leak|tight|broke/i.test(q)) {
      return (
        `💡 **Top 3 High-Impact Savings Hacks for You This Month:**\n\n` +
        `1. **Tackle "${topCatName}" (Currently ₹${topCatSpent.toFixed(0)}):** This is your #1 spending drain. Limiting food deliveries to once a week saves ~₹600/month.\n` +
        `2. **Transit Optimization:** Swap auto-rickshaws for the student metro/bus pass (est. ₹400 saved).\n` +
        `3. **Audit Canteen Chai & Samosa runs:** Buying hostel snacks in weekly bulk cuts daily ₹40 micro-transactions in half (~₹300 saved).\n\n` +
        `💰 **Total Potential Savings:** ~₹1,300 before month-end!`
      );
    }

    // Meal / Hostel Food Survival
    if (/meal|food|canteen|eat|cook|mess|survive/i.test(q)) {
      return (
        `🍲 **Hostel Student Survival Meal Strategy (₹${allowance}/day limit):**\n\n` +
        `• **Breakfast (₹20-30):** College mess eggs / poha or oats with hot water.\n` +
        `• **Lunch (₹50-70):** Subsidized campus canteen thali (best calorie-to-rupee ratio).\n` +
        `• **Evening Fuel (₹20):** Tea/Chai + Marie biscuits instead of overpriced cafe frappes.\n` +
        `• **Dinner (₹60-80):** Hostel mess regular menu. Keep emergency cup noodles only for 2 AM exam study sessions.\n\n` +
        `✨ Stick to this routine for 4 days to reclaim ₹400 in buffer!`
      );
    }

    // Books / Academics
    if (/book|stationery|print|xerox|notes|exam/i.test(q)) {
      return (
        `📚 **Academic Spending Hacks:**\n\n` +
        `• **Don't buy brand-new textbooks:** Check senior student resale groups or borrow the university library reference copies.\n` +
        `• **Duplex Printing:** Request 2-sided printing at the campus photocopy depot (saves 40% on spiral bindings).\n` +
        `• **PDF Annotation:** Use free student Notion / tablet tools instead of printing 200-page slides.`
      );
    }

    // Default financial health overview
    return (
      `🎓 **CampusPay Financial Copilot Summary:**\n\n` +
      `• **Daily Safe Allowance:** ₹${allowance}/day (${remainingDays} days remaining)\n` +
      `• **Financial Health Score:** ${context.analytics.healthScore}/100 (${context.analytics.healthScore > 75 ? 'Excellent' : 'Needs attention'})\n` +
      `• **Biggest Money Sink:** ${topCatName} at ₹${topCatSpent.toFixed(0)}\n\n` +
      `Ask me anything specific like *"How can I cut ₹800 this week?"* or *"Plan my weekend outing limit"*!`
    );
  },
};
