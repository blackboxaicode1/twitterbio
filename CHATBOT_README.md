# AI Help Chatbot Integration

## Overview
A simple AI-powered help chatbot has been integrated into the twitterbio.io application. The chatbot helps users understand how to use the Twitter bio generator.

## Features
- **Floating Chat Button**: Located in the bottom-right corner of every page
- **Expandable Chat Interface**: Click the button to open/close the chat window
- **AI-Powered Responses**: Uses Together AI's Llama 3.1 8B model to provide helpful answers
- **Contextual Help**: The chatbot is trained to help users with questions about the Twitter bio generator
- **Session Memory**: Maintains conversation history during the session
- **Responsive Design**: Works on all screen sizes

## Files Added/Modified

### New Files
1. **`/app/api/chat/route.ts`** - API endpoint for handling chat messages
   - Uses Together AI streaming API
   - Includes system prompt with context about the app
   - Handles errors gracefully

2. **`/components/ChatBot.tsx`** - React component for the chatbot UI
   - Floating button with chat icon
   - Expandable chat window
   - Message history display
   - Input field with send button
   - Loading states and animations

### Modified Files
1. **`/app/layout.tsx`** - Added ChatBot component to the root layout
   - Makes chatbot available on all pages

## Usage

### For Users
1. Look for the black circular chat button in the bottom-right corner
2. Click the button to open the chat window
3. Type your question in the input field
4. Press Enter or click the send button
5. The AI will respond with helpful information about using the app
6. Click the X button to close the chat window

### For Developers
The chatbot requires a valid `TOGETHER_API_KEY` environment variable to function. 

**Setup:**
1. Get an API key from [Together AI](https://api.together.xyz/)
2. Add it to your `.env` file:
   ```
   TOGETHER_API_KEY=your_actual_api_key_here
   ```
3. Restart the development server

## Customization

### Changing the AI Model
Edit `/app/api/chat/route.ts` and modify the model parameter:
```typescript
model: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo", // Change this
```

### Updating the System Prompt
Edit the `systemPrompt` variable in `/app/api/chat/route.ts` to change how the chatbot behaves.

### Styling
The chatbot uses Tailwind CSS classes and follows the existing design system (black/white/gray theme). Modify the classes in `/components/ChatBot.tsx` to customize the appearance.

## Technical Details
- **Framework**: Next.js 14 with App Router
- **AI Provider**: Together AI
- **Model**: Llama 3.1 8B Instruct Turbo
- **Streaming**: Uses Server-Sent Events for real-time responses
- **State Management**: React hooks (useState, useRef, useEffect)
- **Styling**: Tailwind CSS

## Testing
The chatbot has been tested and verified to:
- ✅ Build successfully without TypeScript errors
- ✅ Render correctly on the page
- ✅ Open and close properly
- ✅ Accept user input
- ✅ Display messages correctly
- ✅ Handle errors gracefully (shows error message when API key is invalid)
- ✅ Maintain responsive design

## Notes
- The chatbot requires a valid Together AI API key to provide AI responses
- Without a valid API key, the chatbot will display an error message
- The chatbot is available on all pages of the application
- Conversation history is maintained only during the current session
