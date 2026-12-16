# Atlas password recovery

Both verified individual accounts can use /forgot-password → email → /recover → password → home. No database migration or admin reset is required. Use the stable branch hostname, not deployment-specific URLs.

## One-time Supabase dashboard configuration

Authentication → URL Configuration: set Site URL to https://atlas-next-generation-git-codex-atlas-ne-d280c9-my-little-atlas.vercel.app and add the exact redirect URL https://atlas-next-generation-git-codex-atlas-ne-d280c9-my-little-atlas.vercel.app/recover (retain any other necessary allowed URLs). Authentication → Email Templates → Reset Password: optional recommended direct recovery link for opening email on another device:

```html
<h2>Reset your Atlas password</h2>
<p><a href="https://atlas-next-generation-git-codex-atlas-ne-d280c9-my-little-atlas.vercel.app/recover#type=recovery&amp;token_hash={{ .TokenHash }}">Choose a new password</a></p>
<p>If you did not request this, ignore this email.</p>
```

The application verifies the email credential through Supabase, never a database-issued replacement token. The direct template avoids PKCE same-device limitations, and the fragment is removed after loading. The default Supabase link works with a configured allowlist and the same browser used to request it. Preserve existing templates for invitations and other email types. Existing /activate and owner /reset-password routes remain available as fallback. No account credentials should be shared in chat.
