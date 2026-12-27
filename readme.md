## giovanemachado.github.io

<li><a href="https://giovanemachado.github.io/">giovanemachado.github.io</a></li>

Static personal site built with Astro and deployed to GitHub Pages. The build output is plain HTML/CSS in `dist/`.

### utils

- `npm install` — install dependencies.
- `npm run dev` — local dev server with hot reload.
- `npm run build` — generate the static site into `dist/`.
- `npm run preview` — serve the built `dist/` locally.
- You can also serve a build with anything, for example `python3 -m http.server` inside `dist/`.
- Tailwind is pinned to `3.4.18` and runs during the Astro build. There is no CDN script and no separate CSS build step.
- Autodeploy on merge with `main` via GitHub Actions (`.github/workflows/deploy.yml`). After the first deploy, set **Settings → Pages → Source: GitHub Actions** once.

### blog

The home pages have no posts list in the main column — posts live in the sidebar `posts` box. The sidebar shows up to 3 recent posts and links to the archive only when there are more than 3. Portuguese lives at `/posts/` and English at `/en/posts/`.

Each post is a folder under `src/content/posts/<slug>/` with two Markdown files, one per language:

```
src/content/posts/my-post/
  pt.md
  en.md
```

Frontmatter:

```md
---
title: meu post
date: "2026-11-08"
---

Text of the post in Markdown.
```

- `title`, `date` are required.
- `sidebar` is optional and defaults to `true`. Set `sidebar: false` to hide the post from the sidebar `posts` box only; its page and archive entries stay live.
- `slug` and language come from the path: `my-post/pt.md` → `/posts/my-post/`, `my-post/en.md` → `/en/posts/my-post/`.

#### rated lists

The rated lists (`books`, `games-i-ve-played`, `watched`) keep their entries in one place: `src/data/lists.ts`, keyed by post slug. Write each entry once there — both languages read the same list, so you no longer duplicate it in `pt.md` and `en.md`.

- Entries are shown in file order; there is no automatic sorting. Put your highest-rated entries first, because the sidebar shows the first 3.
- The Markdown files for a list only hold the per-language `title` and prose.
- A regular post can still define an inline `items:` array in its frontmatter; it is only used when the slug is not in `src/data/lists.ts`.
- The rated-list posts are `src/content/posts/games-i-ve-played/`, `src/content/posts/books/`, and `src/content/posts/watched/`.

To add an entry, put it in the matching array in `src/data/lists.ts` and rebuild. To add a new rated list, add a key to `LISTS`, create `src/content/posts/<slug>/{pt,en}.md` with titles and prose, add a sidebar label to `src/i18n.ts`, and add a box to `src/components/Sidebar.astro`.

#### add a new blog post

1. Create `src/content/posts/<slug>/pt.md` and `src/content/posts/<slug>/en.md` with the frontmatter and Markdown body.
2. Build (`npm run build`) or run `npm run dev`. Astro generates both language routes automatically.

#### delete a blog post

1. Delete the `src/content/posts/<slug>/` folder.
2. Its generated routes disappear on the next build.

#### games

Games are regular posts with `type: game` and an `embed` URL. They live under `src/content/posts/<slug>/` and use the same routes and language toggles as any post.

```md
---
title: contact at 6 o'clock
date: "2026-11-09"
type: game
embed: "https://itch.io/embed-upload/14523908?color=2C2E2D"
---

Short description in Markdown.
```

- `embed` is rendered as a responsive iframe above the Markdown body.
- A game is added and deleted like any other post.

Games are currently disabled. `GAMES_ENABLED = false` in `src/lib/posts.ts` filters every `type: game` post from the blog lists and skips its page. The sidebar "my games" box only appears when at least one game is visible.

To re-enable:

1. Set `GAMES_ENABLED = true` in `src/lib/posts.ts`.
2. Restore the `/my-games/` and `/en/my-games/` archive pages, `src/components/GameArchiveContent.astro`, and `src/data/games.ts` (removed while disabled).
3. Rebuild and check the sidebar box, the game post pages, and the archive links.

#### disable the blog

1. Remove the `posts` box from `src/components/Sidebar.astro`.
2. Remove `src/pages/posts/` and `src/pages/en/posts/`.
3. Rebuild and check both languages.

### protect main — local pre-push hook

Direct pushes to `main` are blocked by a local `pre-push` hook. Work on a feature branch and open a PR instead. Local commits on any branch (including `main`) are still allowed — only the push to `main` is blocked.

One-time setup per clone (`.git/hooks/` is not versioned, so each fresh clone needs this):

```sh
cp hooks/pre-push .git/hooks/pre-push
chmod +x .git/hooks/pre-push
```

Verify:

```sh
git checkout -b test-hook
git push origin test-hook:main  # should be blocked
git push --no-verify origin test-hook:main  # bypass, not recommended
```

Notes:

- The hook lives at `hooks/pre-push` in the repo; the installed copy at `.git/hooks/pre-push` is what git actually runs.
- Local hooks can be bypassed with `--no-verify` and only apply after the setup step above. For hard enforcement, also enable branch protection in GitHub settings (not configured here).
