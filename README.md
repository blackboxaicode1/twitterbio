# [socialbio.io](https://www.socialbio.io/)

This project generates social media bios for any platform using Together AI.

[![Social Media Bio Generator](./public/screenshot.png)](https://www.socialbio.io)

## How it works

This project uses both [Mixtral 8x7B](https://api.together.xyz/playground/chat/mistralai/Mixtral-8x7B-Instruct-v0.1) and [Llama 3.1 8B](https://api.together.xyz/playground/chat/meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo) with streaming to generate social media bios. It constructs a prompt based on the form and user input (platform, vibe, and context), sends it to the [Together.ai](https://togetherai.link/) API, then streams the response back to the application.

## Supported Platforms

- **Twitter/X** - Short and punchy bios (160 characters)
- **LinkedIn** - Professional focus (220 characters)
- **Instagram** - Visual and engaging (150 characters)
- **Facebook** - Personal and friendly (101 characters)
- **TikTok** - Fun and creative (80 characters)
- **Threads** - Conversational (500 characters)

Each platform has optimized character limits and tone guidance to match the platform's style.

## Running Locally

1. Create a `.env` file, make an account at [Together.ai](https://togetherai.link/), and add your API key under `TOGETHER_API_KEY`
2. Run the application with `npm run dev` and it will be available at `http://localhost:3000`.

## One-Click Deploy

Deploy the example using [Vercel](https://vercel.com?utm_source=github&utm_medium=readme&utm_campaign=vercel-examples):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Nutlope/socialbio&env=TOGETHER_API_KEY&project-name=social-bio-generator&repo-name=socialbio)
