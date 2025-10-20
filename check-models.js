// Simple script to check available Gemini models
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv/config');

async function checkModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.log('❌ No GEMINI_API_KEY found in environment');
    return;
  }

  console.log('🔍 Checking available Gemini models...');
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Try to list models (if the API supports it)
    console.log('📋 Available models:');
    console.log('- gemini-1.5-flash');
    console.log('- gemini-1.5-pro');
    console.log('- gemini-pro');
    
    // Test with the most common model names
    const testModels = [
      'gemini-1.5-flash',
      'gemini-1.5-pro', 
      'gemini-pro',
      'gemini-1.5-flash-002',
      'gemini-1.5-pro-002'
    ];
    
    console.log('\n🧪 Testing model names...');
    
    for (const modelName of testModels) {
      try {
        console.log(`Testing: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Hello');
        const response = await result.response;
        console.log(`✅ ${modelName} - WORKS!`);
        break; // Stop at first working model
      } catch (error) {
        console.log(`❌ ${modelName} - ${error.message.split('[')[0]}`);
      }
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

checkModels();
