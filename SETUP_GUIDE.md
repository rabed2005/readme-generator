# README Auto-Generator

Generate professional README.md files instantly using Claude AI.

## Features

- 🚀 One-click README generation from GitHub repos
- 📝 Professional, well-structured output
- ⚙️ Optional project description and tech stack input
- 💾 Copy or download as .md file
- 🎨 Beautiful dark-mode UI

## Getting Started

### Prerequisites

- Node.js 18+
- An Anthropic API key ([get one here](https://console.anthropic.com))
- A GitHub repository to generate README for

### Local Setup

1. **Clone the repo and install dependencies:**

```bash
cd readme-auto-gen
npm install
```

2. **Set up environment variables:**

Create a `.env.local` file:

```
ANTHROPIC_API_KEY=your_api_key_here
```

3. **Run the development server:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

1. **Push to GitHub:**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/readme-auto-gen.git
git push -u origin main
```

2. **Deploy:**

- Go to [vercel.com](https://vercel.com)
- Import your GitHub repository
- Add environment variable: `ANTHROPIC_API_KEY` with your API key
- Deploy

Your app will be live at `https://your-project.vercel.app`

## How It Works

1. User enters a GitHub repository URL
2. App clones the repo (shallow, ~5MB max)
3. Analyzes: `package.json`, `requirements.txt`, file structure, sample source files
4. Sends analysis to Claude API with a carefully crafted prompt
5. Claude generates a comprehensive README
6. User can copy or download the generated README

## API Endpoint

**POST** `/api/generate`

Request body:

```json
{
  "repoUrl": "https://github.com/username/repo",
  "description": "Optional project description",
  "techStack": ["React", "Node.js", "TypeScript"]
}
```

Response:

```json
{
  "success": true,
  "readme": "# Project Name\n\n..."
}
```

## Monetization Ideas

- **Free tier:** 1 README per month
- **Pro ($5/mo):** Unlimited READMEs + custom templates
- **Team ($20/mo):** Shared workspaces + API access

## Tech Stack

- **Frontend:** Next.js 14 + React + TypeScript + Tailwind CSS
- **Backend:** Next.js API Routes
- **AI:** Anthropic Claude API
- **Deployment:** Vercel
- **Utilities:** simple-git, axios

## File Structure

```
readme-auto-gen/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts      # Main API endpoint
│   ├── page.tsx               # Main UI component
│   ├── layout.tsx             # Root layout
│   └── globals.css            # Tailwind styles
├── .env.local                 # Environment variables
├── next.config.ts             # Next.js config
├── package.json               # Dependencies
└── README.md                  # This file
```

## Next Steps

1. Test with a few GitHub repos
2. Deploy to Vercel
3. List on Upwork/Fiverr
4. Add templates and custom styling
5. Implement payment processing

## License

MIT
