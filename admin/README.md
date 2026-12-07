# Blog draft workspace

Run `npm run blog-admin` or double-click `start-blog-admin.bat`, then open the private link shown in the terminal. Keep the terminal open while using the panel. Each restart generates a new private link.

This is a local-only draft editor bound to `127.0.0.1`. It lists and saves Markdown files under `drafts/blog/`; the folder is excluded from Git to avoid accidentally publishing drafts in the public repository. It does not provide remote access, account login, image uploads, online publishing, or a subdomain. Protect the computer and the private link; other users of the same computer may still access local files.

The current website is deployed as static GitHub Pages. Connecting an admin subdomain needs a separately hosted authenticated backend, an approved admin identity, and DNS access. Do not expose this local server on the internet or treat its access token as a multi-user authentication system.
