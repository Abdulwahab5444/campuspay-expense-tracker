import { PaymentMethod, VoiceParsedExpense } from '../types/expense';

interface CategoryKeywordMap {
  categoryId: string;
  keywords: string[];
}

const CATEGORY_KEYWORDS: CategoryKeywordMap[] = [
  {
    categoryId: 'food',
    keywords: [
      'canteen',
      'lunch',
      'dinner',
      'breakfast',
      'chai',
      'tea',
      'coffee',
      'samosa',
      'maggi',
      'biryani',
      'burger',
      'pizza',
      'swiggy',
      'zomato',
      'mess',
      'snacks',
      'sandwich',
      'cafe',
      'juice',
      'dosa',
      'thali',
    ],
  },
  {
    categoryId: 'transport',
    keywords: [
      'auto',
      'cab',
      'uber',
      'ola',
      'rapido',
      'bus',
      'metro',
      'train',
      'pass',
      'ticket',
      'petrol',
      'fuel',
      'rickshaw',
      'commute',
      'travel',
    ],
  },
  {
    categoryId: 'education',
    keywords: [
      'book',
      'textbook',
      'photocopy',
      'xerox',
      'print',
      'printout',
      'notes',
      'assignment',
      'stationery',
      'pen',
      'register',
      'notebook',
      'lab',
      'manual',
    ],
  },
  {
    categoryId: 'subs',
    keywords: [
      'netflix',
      'spotify',
      'wifi',
      'broadband',
      'internet',
      'youtube',
      'prime',
      'hotstar',
      'notion',
      'subscription',
      'recharge',
      'jio',
      'airtel',
    ],
  },
  {
    categoryId: 'entertainment',
    keywords: [
      'movie',
      'cinema',
      'outing',
      'party',
      'game',
      'bowling',
      'billiards',
      'fest',
      'concert',
      'hangout',
      'treat',
    ],
  },
  {
    categoryId: 'shopping',
    keywords: [
      'shopping',
      'clothes',
      'shoes',
      'shirt',
      'amazon',
      'flipkart',
      'myntra',
      'accessories',
      'bag',
      'watch',
    ],
  },
  {
    categoryId: 'housing',
    keywords: [
      'rent',
      'hostel',
      'pg',
      'room',
      'maintenance',
      'maid',
    ],
  },
  {
    categoryId: 'health',
    keywords: [
      'medicine',
      'medical',
      'pharmacy',
      'doctor',
      'clinic',
      'tablet',
      'health',
      'gym',
    ],
  },
  {
    categoryId: 'utilities',
    keywords: [
      'electricity',
      'water',
      'laundry',
      'iron',
      'gas',
      'bill',
    ],
  },
];

// Helper to convert word numbers into numeric digits
const WORD_TO_NUMBER: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  thousand: 1000,
};

export const parseVoiceExpense = (rawText: string): VoiceParsedExpense => {
  const text = rawText.trim().toLowerCase();

  // 1. Detect Payment Method
  let paymentMethod: PaymentMethod = 'UPI';
  if (/cash|notes|coins/i.test(text)) {
    paymentMethod = 'Cash';
  } else if (/card|debit|credit|swipe/i.test(text)) {
    paymentMethod = 'Card';
  } else if (/wallet|paytm wallet/i.test(text)) {
    paymentMethod = 'Online Wallet';
  } else if (/bank transfer|neft|rtgs|imps/i.test(text)) {
    paymentMethod = 'Bank Transfer';
  } else {
    paymentMethod = 'UPI'; // default student method
  }

  // 2. Detect Amount
  let amount = 0;
  // Match patterns like "₹50", "50 rupees", "rs 50", "50 bucks", "$50", or standalone numbers
  const currencyMatch = text.match(/(?:(?:rs\.?|inr|₹|\$)\s*(\d+(?:\.\d{1,2})?))|(?:(\d+(?:\.\d{1,2})?)\s*(?:rupees|rs|bucks|dollars|cents)?)/i);

  if (currencyMatch) {
    const rawVal = currencyMatch[1] || currencyMatch[2];
    if (rawVal) {
      amount = parseFloat(rawVal);
    }
  }

  // Fallback: check word numbers (e.g. "forty rupees", "hundred bucks")
  if (amount === 0) {
    for (const [word, val] of Object.entries(WORD_TO_NUMBER)) {
      if (new RegExp(`\\b${word}\\b`, 'i').test(text)) {
        amount = val;
        break;
      }
    }
  }

  // Keep 0 if no amount detected so user explicitly enters it
  if (amount < 0 || isNaN(amount)) amount = 0;

  // 3. Detect Category
  let categoryId = 'food'; // student baseline
  let maxKeywordScore = 0;

  for (const cat of CATEGORY_KEYWORDS) {
    let score = 0;
    for (const kw of cat.keywords) {
      if (new RegExp(`\\b${kw}\\b`, 'i').test(text)) {
        score++;
      }
    }
    if (score > maxKeywordScore) {
      maxKeywordScore = score;
      categoryId = cat.categoryId;
    }
  }

  // 4. Clean and Extract Title
  let title = rawText;

  // Remove common prefix filler phrases
  title = title.replace(/^(spent|paid|spend|bought|got|expense of|logged|record)\s+/i, '');
  title = title.replace(/\s+(via|through|using|by|with)\s+(upi|gpay|google pay|phonepe|paytm|cash|card|wallet).*/i, '');
  title = title.replace(/(?:(?:rs\.?|inr|₹|\$)\s*\d+(?:\.\d{1,2})?)|(?:\d+(?:\.\d{1,2})?\s*(?:rupees|rs|bucks|dollars|cents)?)/gi, '');
  title = title.replace(/\b(for|on|in|at)\b/gi, ' ');
  title = title.replace(/\s+/g, ' ').trim();

  // If title was completely wiped, create fallback from category
  if (title.length < 2) {
    if (categoryId === 'food') title = 'Canteen & Snacks';
    else if (categoryId === 'transport') title = 'Campus Transit';
    else if (categoryId === 'education') title = 'Coursework & Xerox';
    else if (categoryId === 'subs') title = 'Tech Subscription';
    else if (categoryId === 'entertainment') title = 'Outing & Social';
    else if (categoryId === 'health') title = 'Health & Pharmacy';
    else if (categoryId === 'utilities') title = 'Utilities & Services';
    else title = 'Campus Expense';
  } else {
    // Capitalize each word
    title = title
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  return {
    title,
    amount: Number(amount.toFixed(2)),
    categoryId,
    paymentMethod,
    notes: `Logged via Voice: "${rawText}"`,
    confidence: maxKeywordScore > 0 ? 0.95 : 0.82,
  };
};
