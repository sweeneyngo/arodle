# arodle

A clone of [Worldle](https://www.nytimes.com/games/wordle/), users can guess songs/videos from [Rouon Aro (狼音アロ)](https://vocadb.net/Ar/21545) everyday!

The application is built using **TypeScript + React** for the frontend and **Go** for the backend.
Video data is fetched via the **YouTube API**, and game sessions are served in real-time.

---

## Building

### Prerequisites

- [Go 1.20](https://go.dev/) for the backend.
- [Node.js v22](https://nodejs.org/en/) + [pnpm v9](https://pnpm.io/) for the frontend.
- Optional: Docker for containerized builds.

```bash
# Install Node & pnpm if you don’t have them
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash
nvm install node
npm install -g pnpm

# Install dependencies in project root
pnpm install

# Start dev server
pnpm run dev
