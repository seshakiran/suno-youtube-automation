# Suno YouTube Automation

Automated pipeline to download music from Suno.ai, merge into video, generate thumbnail, and upload to YouTube.

## Features

- 🤖 **Automated Suno Download** - Log in and download tracks from your workspace
- 🎬 **Video Merging** - Merge multiple audio files into one video with FFmpeg
- 🖼️ **Thumbnail Generator** - Create viral thumbnails (lofi, neon, wave styles)
- 🚀 **YouTube Upload** - Direct upload via YouTube Data API v3

## Setup

1. **Install Dependencies**
   ```bash
   pnpm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   ```

3. **Set YouTube Credentials**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create project → Enable YouTube Data API v3
   - Create OAuth credentials
   - Get refresh token

4. **Set Suno Credentials**
   - Your Suno email and password

## Usage

```bash
# Run the full pipeline
pnpm run run
```

The pipeline will:
1. Ask for the Suno workspace/namespace
2. Download tracks from that workspace
3. Ask for a title
4. Merge all tracks into one video
5. Generate a thumbnail
6. Upload to YouTube

## Individual Commands

```bash
# Download only
pnpm run download

# Merge only
pnpm run merge

# Generate thumbnail only
pnpm run thumbnail

# Upload only
pnpm run upload
```

## Thumbnail Styles

- `lofi` - Cozy, dark, vinyl aesthetic (default)
- `neon` - Glowing, colorful
- `wave` - Audio visualization
- `minimal` - Clean and simple

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SUNO_EMAIL` | Yes | Your Suno email |
| `SUNO_PASSWORD` | Yes | Your Suno password |
| `YOUTUBE_CLIENT_ID` | Yes | OAuth client ID |
| `YOUTUBE_CLIENT_SECRET` | Yes | OAuth client secret |
| `YOUTUBE_REFRESH_TOKEN` | Yes | OAuth refresh token |
| `OPENAI_API_KEY` | No | For AI thumbnail generation |
| `OUTPUT_DIR` | No | Output folder (default: ./output) |

## Getting YouTube OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable **YouTube Data API v3**
4. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
5. Set application type: **Desktop app**
6. Download the JSON and extract:
   - `client_id`
   - `client_secret`
7. Use the OAuth flow to get a refresh_token

## Requirements

- Node.js 20+
- FFmpeg (for video merging)
- Chromium browser (for Suno download)

## License

MIT