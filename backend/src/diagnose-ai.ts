import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
dotenv.config();

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
    // Note: listModels is actually a top level method in some versions or requires a specific approach
    // In @google/generative-ai, it's not directly on the class in all versions.
    // We can try to use the fetch API directly if the SDK is being difficult, 
    // but let's try to just hit a model we KNOW exists in v1 (not v1beta).

    console.log("Testing gemini-1.5-flash with v1...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }, { apiVersion: "v1" });
        const result = await model.generateContent("Hello?");
        console.log("Success with gemini-1.5-flash (v1)!");
        console.log(result.response.text());
    } catch (e: any) {
        console.error("Failed with gemini-1.5-flash (v1):", e.message);
    }

    console.log("\nTesting gemini-1.5-flash-latest...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
        const result = await model.generateContent("Hello?");
        console.log("Success with gemini-1.5-flash-latest!");
        console.log(result.response.text());
    } catch (e: any) {
        console.error("Failed with gemini-1.5-flash-latest:", e.message);
    }

    console.log("\nAttempting raw fetch to list models...");
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data: any = await response.json();
        if (data.models) {
            console.log("Available model names:", data.models.map((m: any) => m.name));
        } else {
            console.log("No models found or error:", JSON.stringify(data));
        }
    } catch (e: any) {
        console.error("Failed to fetch models list:", e.message);
    }

    console.log("\nTesting gemini-pro...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent("Hello?");
        console.log("Success with gemini-pro!");
        console.log(result.response.text());
    } catch (e: any) {
        console.error("Failed with gemini-pro:", e.message);
    }
}

listModels();
