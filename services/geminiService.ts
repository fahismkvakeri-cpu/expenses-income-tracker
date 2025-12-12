import { GoogleGenAI, Type } from "@google/genai";
import { Category, TransactionType, PaymentMethod } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseTransactionWithGemini = async (input: string): Promise<{
  amount: number;
  type: TransactionType;
  category: Category;
  description: string;
  date: string;
  paymentMethod: PaymentMethod;
} | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Parse the following financial text into structured data. 
      Input: "${input}"
      
      Rules:
      1. **Type Detection**: Determine if this is an 'income' (earning, salary, sold something) or 'expense' (spending, bill, buying).
      2. **Amount**: Extract the number.
      3. **Date**: YYYY-MM-DD format. Default to today (${new Date().toISOString().split('T')[0]}) if not specified.
      4. **Category**: Infer the best category from the list. 
         - Expenses: Food, Transport, Utilities, Entertainment, Shopping, Health, Housing, Education, Other.
         - Income: Salary, Freelance, Investment, Gift, Refund, Other.
      5. **Payment Method**: specific words imply the method. 
         - 'cash', 'bills' -> 'cash'
         - 'card', 'credit', 'debit', 'visa', 'amex' -> 'card'
         - 'account', 'transfer', 'bank', 'wire' -> 'account'
         - If unspecified, default to 'card' for expenses and 'account' for income.
      6. **Description**: Short and clean (e.g., "Monthly Salary" or "Grocery Shopping").
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER, description: "The value of the transaction" },
            type: { 
              type: Type.STRING, 
              enum: Object.values(TransactionType),
              description: "Income or Expense" 
            },
            category: { 
              type: Type.STRING, 
              enum: Object.values(Category),
              description: "The category of the transaction" 
            },
            paymentMethod: {
              type: Type.STRING,
              enum: Object.values(PaymentMethod),
              description: "Method of payment"
            },
            description: { type: Type.STRING, description: "A brief description" },
            date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" }
          },
          required: ["amount", "type", "category", "paymentMethod", "description", "date"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error parsing transaction with Gemini:", error);
    return null;
  }
};