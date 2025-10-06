# Gemini API Setup Guide

## Overview

The AI Designer uses Google's Gemini AI to generate component code based on natural language descriptions. This guide will help you set up the Gemini API integration.

## Prerequisites

1. Google Cloud Platform account
2. Gemini API access (currently in limited access)
3. API key for Gemini

## Setup Steps

### 1. Get Gemini API Access

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Create a new API key
4. Copy the API key for later use

### 2. Configure Environment Variables

Create or update your `.env.local` file in the root directory:

```bash
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here
```

**Note:** The API URL is hardcoded to the standard Gemini endpoint, so you only need to provide the API key.

### 3. Alternative: Use Google AI SDK

If you prefer to use the official Google AI SDK, install it first:

```bash
npm install @google/generative-ai
```

Then update the `lib/api-utils.ts` file to use the SDK:

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function generateComponentWithGemini(prompt: string, code: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })
    
    const fullPrompt = `You are a React/Next.js component generator. 
    Based on the following prompt and original code, generate an improved version:
    
    PROMPT: ${prompt}
    
    ORIGINAL CODE:
    ${code}
    
    Please return only the modified React component code, no explanations.`
    
    const result = await model.generateContent(fullPrompt)
    const response = await result.response
    return response.text()
  } catch (error) {
    console.error('Gemini API error:', error)
    return generateFallbackComponent(prompt, code)
  }
}
```

## Fallback Implementation

If the Gemini API is not configured or fails, the system will use a fallback implementation that:

1. **Analyzes the prompt** for common keywords
2. **Applies simple transformations** based on the prompt
3. **Returns modified code** with basic improvements

### Supported Fallback Transformations

- **Dark theme**: Converts light backgrounds to dark
- **Green color scheme**: Changes orange/blue colors to green
- **Enhanced shadows**: Increases shadow intensity
- **Rounded corners**: Makes corners more rounded
- **Larger text**: Increases text sizes
- **Social media icons**: Adds social media icons to components
- **Logo addition**: Adds logo components
- **Background changes**: Handles lighter/darker backgrounds

## Testing the Integration

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Navigate to the AI Designer**:
   - Go to `/admin/ai-designer`
   - Click on any component
   - Enter a prompt like "Make the background dark"

3. **Check the results**:
   - If Gemini API is configured: You'll see AI-generated code
   - If not configured: You'll see fallback-generated code with a warning

## Troubleshooting

### Common Issues

1. **"Gemini API error"**
   - Check if your API key is correct
   - Verify the API key has the necessary permissions
   - Ensure the API is enabled in your Google Cloud Console

2. **"API not configured"**
   - Add the `GEMINI_API_KEY` environment variable to your `.env.local` file
   - Restart your development server
   - Check that the variable name matches exactly

3. **Rate limiting**
   - Gemini API has rate limits
   - Consider implementing caching for repeated requests
   - Monitor your API usage in Google Cloud Console

### Debug Mode

To enable debug logging, add this to your `.env.local`:

```bash
DEBUG_GEMINI=true
```

This will log detailed information about API requests and responses.

## Security Considerations

1. **Never commit API keys** to version control
2. **Use environment variables** for all sensitive data
3. **Implement rate limiting** in production
4. **Monitor API usage** to avoid unexpected costs

## Production Deployment

For production deployment:

1. **Set environment variables** in your hosting platform
2. **Configure CORS** if needed
3. **Implement proper error handling**
4. **Add monitoring** for API usage and errors

## Alternative AI Services

If you prefer to use other AI services, you can modify the `generateComponentWithGemini` function to use:

- **OpenAI GPT-4**: Replace with OpenAI API
- **Claude**: Use Anthropic's Claude API
- **Local models**: Use local AI models like Ollama

Example with OpenAI:

```typescript
export async function generateComponentWithOpenAI(prompt: string, code: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a React component generator.'
        },
        {
          role: 'user',
          content: `Prompt: ${prompt}\n\nCode: ${code}`
        }
      ]
    })
  })
  
  const data = await response.json()
  return data.choices[0].message.content
}
```
