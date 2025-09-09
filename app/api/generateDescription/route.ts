import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

export async function POST(request: NextRequest) {
  try {
    const mealData = await request.json();

    const prompt = `
      Describe this meal succinctly in a single paragraph:

      Name: ${mealData.name}
      Price: ${mealData.price}
      Ingredients: ${mealData.ingredients.join(", ")}
      User Description: ${mealData.description}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return NextResponse.json({ description: response.text });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
