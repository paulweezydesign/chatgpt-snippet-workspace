import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { magicLink } from 'better-auth/plugins';
import { mongodb, client } from './db';

export const auth = betterAuth({
  database: mongodbAdapter(mongodb, { client }),
  trustedOrigins: [
    'http://localhost:8000',
    'https://satyr-router.exe.xyz:8000',
  ],
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || 'placeholder',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || 'placeholder',
      enabled: !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || 'placeholder',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder',
      enabled: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    },
  },
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        // For development: log magic link to console
        // In production: integrate with an email provider (Resend, SendGrid, etc.)
        console.log(`\n[Magic Link] Email: ${email}\n[Magic Link] URL: ${url}\n`);
      },
    }),
  ],
});
