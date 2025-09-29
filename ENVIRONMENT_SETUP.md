# Environment Variables Setup

## Local Development (.env.local)

Create a `.env.local` file in your project root with these variables:

```bash
# Database Configuration
# Your Neon PostgreSQL connection string
DATABASE_URL=postgresql://username:password@ep-xxx-xxx.us-east-1.aws.neon.tech/dbname?sslmode=require

# API Security
# Long random string to protect the /api/lookup endpoint
AGENT_API_KEY=your-long-random-secret-key-here

# Next.js Environment
NODE_ENV=development
```

## Vercel Production Setup

1. Go to your Vercel dashboard
2. Navigate to your project → **Settings** → **Environment Variables**
3. Add these variables:

| Name | Value | Environment |
|------|-------|-------------|
| `DATABASE_URL` | Your Neon connection string | Production, Preview, Development |
| `AGENT_API_KEY` | Your long random secret key | Production, Preview, Development |
| `NODE_ENV` | `production` | Production |

## Security Best Practices

✅ **DO:**
- Keep `.env.local` in `.gitignore` (already configured)
- Use long, random strings for `AGENT_API_KEY` (32+ characters)
- Access environment variables only in server-side code
- Use different API keys for development vs production

❌ **DON'T:**
- Commit `.env.local` to Git
- Use environment variables in client components
- Share API keys in plain text

## Usage in Next.js Server Code

```typescript
// In API routes or server components
const dbUrl = process.env.DATABASE_URL;
const apiKey = process.env.AGENT_API_KEY;

// Example: API route protection
export async function POST(request: Request) {
  const providedKey = request.headers.get('x-api-key');
  
  if (providedKey !== process.env.AGENT_API_KEY) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Your protected logic here...
}
```

## Generate Secure API Key

Use this command to generate a secure API key:

```bash
# Generate a 32-character random string
openssl rand -hex 32
```

Or use Node.js:

```javascript
// In Node.js REPL or script
require('crypto').randomBytes(32).toString('hex')
```
