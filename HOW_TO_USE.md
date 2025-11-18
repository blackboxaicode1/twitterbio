# How to Use Twitter Bio Generator

A comprehensive guide to setting up, running, and using the AI-powered Twitter Bio Generator.

## Table of Contents
- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Using the App](#using-the-app)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## Overview

This application generates creative Twitter (X) bios using AI. It leverages Together AI's powerful language models (Mixtral 8x7B and Llama 3.1 8B) to create personalized, engaging bios based on your job, hobbies, and preferred tone.

**Key Features:**
- 🤖 AI-powered bio generation using state-of-the-art models
- 🎨 Three vibe options: Professional, Casual, and Funny
- 🔄 Toggle between Mixtral and Llama models
- 📋 One-click copy to clipboard
- ⚡ Real-time streaming responses
- 📱 Fully responsive design

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or higher)
- **npm** (comes with Node.js)
- A **Together AI account** (free tier available)

---

## Installation

### Step 1: Clone or Download the Repository

```bash
# If using git
git clone <repository-url>
cd twitterbio

# Or download and extract the ZIP file
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js 14
- React 18
- Together AI SDK
- Tailwind CSS
- And other dependencies

---

## Configuration

### Step 1: Get Your Together AI API Key

1. Visit [Together AI](https://api.together.xyz/)
2. Sign up for a free account or log in
3. Navigate to your API settings
4. Copy your API key

### Step 2: Set Up Environment Variables

1. Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

2. Open the `.env` file and add your API key:

```env
TOGETHER_API_KEY=your_api_key_here
```

⚠️ **Important:** Never commit your `.env` file to version control. It's already included in `.gitignore`.

---

## Running the Application

### Development Mode

Start the development server:

```bash
npm run dev
```

The application will be available at **http://localhost:3000**

### Production Build

To create an optimized production build:

```bash
npm run build
npm start
```

---

## Using the App

### Step-by-Step Guide

#### 1. **Enter Your Information**
   - In the text area, describe your job, role, or favorite hobby
   - Examples:
     - "Software Engineer at Google"
     - "Freelance Designer"
     - "Coffee enthusiast and travel blogger"
     - "Startup founder in the AI space"

#### 2. **Select Your Vibe**
   - Click the dropdown menu to choose your preferred tone:
     - **Professional**: Formal, business-oriented bios
     - **Casual**: Relaxed, friendly bios
     - **Funny**: Humorous, entertaining bios

#### 3. **Choose Your AI Model** (Optional)
   - Toggle between two powerful models:
     - **Mixtral 8x7B** (default): Great for professional and varied content
     - **Llama 3.1 8B**: Fast and efficient alternative

#### 4. **Generate Your Bio**
   - Click the **"Generate your bio →"** button
   - Wait a few seconds as the AI generates 3 unique bios
   - The results will appear below with smooth scrolling

#### 5. **Copy Your Favorite Bio**
   - Click on any generated bio to copy it to your clipboard
   - A confirmation toast will appear: "Bio copied to clipboard ✂️"
   - Paste it directly into your Twitter profile!

### Tips for Best Results

✅ **Be Specific**: Include relevant details about your role or interests
- Good: "Full-stack developer specializing in React and Node.js"
- Less effective: "Developer"

✅ **Keep It Concise**: The AI works best with 1-2 sentences of context

✅ **Experiment**: Try different vibes to see which style fits you best

✅ **Iterate**: Generate multiple times to get more options

---

## Deployment

### Deploy to Vercel (Recommended)

The easiest way to deploy this app is using Vercel:

1. **One-Click Deploy:**
   - Click the "Deploy with Vercel" button in the README
   - Connect your GitHub account
   - Add your `TOGETHER_API_KEY` environment variable
   - Deploy!

2. **Manual Deploy:**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel
   ```

3. **Add Environment Variables:**
   - Go to your Vercel project settings
   - Navigate to "Environment Variables"
   - Add `TOGETHER_API_KEY` with your API key
   - Redeploy if necessary

### Deploy to Other Platforms

This Next.js app can be deployed to:
- **Netlify**: Use the Next.js plugin
- **AWS Amplify**: Connect your repository
- **Railway**: One-click deploy
- **DigitalOcean App Platform**: Connect via GitHub

Make sure to add the `TOGETHER_API_KEY` environment variable in your platform's settings.

---

## Troubleshooting

### Common Issues

#### ❌ "Missing Together env var" Error

**Problem:** The API key is not configured properly.

**Solution:**
1. Ensure `.env` file exists in the root directory
2. Verify `TOGETHER_API_KEY` is set correctly
3. Restart the development server after adding the key

```bash
# Stop the server (Ctrl+C) and restart
npm run dev
```

---

#### ❌ API Request Fails

**Problem:** Network error or invalid API key.

**Solution:**
1. Check your internet connection
2. Verify your API key is valid at [Together AI](https://api.together.xyz/)
3. Check if you have API credits remaining
4. Look at the browser console for specific error messages

---

#### ❌ Port 3000 Already in Use

**Problem:** Another application is using port 3000.

**Solution:**
```bash
# Use a different port
PORT=3001 npm run dev

# Or kill the process using port 3000
# On Mac/Linux:
lsof -ti:3000 | xargs kill -9

# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

#### ❌ Styles Not Loading

**Problem:** Tailwind CSS not compiling properly.

**Solution:**
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Restart dev server
npm run dev
```

---

#### ❌ Generated Bios Not Appearing

**Problem:** Response streaming issue or parsing error.

**Solution:**
1. Check browser console for JavaScript errors
2. Try a different browser
3. Clear browser cache
4. Ensure you're using a modern browser (Chrome, Firefox, Safari, Edge)

---

### Getting Help

If you encounter issues not covered here:

1. **Check the Console**: Open browser DevTools (F12) and check for errors
2. **Review Logs**: Check terminal output for server-side errors
3. **API Status**: Verify Together AI service status
4. **GitHub Issues**: Search or create an issue in the repository

---

## Technical Details

### Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI Provider**: Together AI
- **Models**: Mixtral 8x7B, Llama 3.1 8B
- **Deployment**: Vercel (Edge Runtime)

### Project Structure
```
twitterbio/
├── app/
│   ├── api/together/     # API route for Together AI
│   ├── page.tsx          # Main application page
│   ├── layout.tsx        # Root layout with metadata
│   └── globals.css       # Global styles
├── components/           # React components
├── public/              # Static assets
├── .env                 # Environment variables (create this)
├── .env.example         # Environment template
└── package.json         # Dependencies and scripts
```

### API Usage

The app makes requests to `/api/together` which:
1. Receives the prompt and model selection
2. Streams responses from Together AI
3. Returns the generated bios in real-time

**Rate Limits**: Check Together AI's documentation for current rate limits on the free tier.

---

## Best Practices

### Security
- ✅ Never commit `.env` files
- ✅ Use environment variables for API keys
- ✅ Rotate API keys periodically
- ✅ Monitor API usage to prevent abuse

### Performance
- ✅ The app uses Edge Runtime for fast responses
- ✅ Streaming provides real-time feedback
- ✅ Optimized for mobile and desktop

### Customization
Want to modify the app? Key files to edit:
- `app/page.tsx` - Main UI and logic
- `app/api/together/route.ts` - API configuration
- `tailwind.config.js` - Styling customization
- `components/` - Individual UI components

---

## FAQ

**Q: Is this free to use?**  
A: The app is free, but you need a Together AI API key. They offer a free tier with credits.

**Q: Can I use other AI models?**  
A: Yes! Edit `app/api/together/route.ts` to use any Together AI supported model.

**Q: How many bios can I generate?**  
A: Unlimited, subject to your Together AI API rate limits and credits.

**Q: Can I customize the prompt?**  
A: Yes! Edit the `prompt` variable in `app/page.tsx` to change how bios are generated.

**Q: Does it work offline?**  
A: No, it requires an internet connection to access the Together AI API.

---

## License

Check the LICENSE file in the repository for licensing information.

---

## Support

Enjoy creating amazing Twitter bios! 🚀✨

For more information, visit [twitterbio.io](https://www.twitterbio.io/)
