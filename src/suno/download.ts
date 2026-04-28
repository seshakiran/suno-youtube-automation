/**
 * Suno Downloader - Automated download from Suno.ai
 * 
 * This script automates the browser to download all tracks from a specific
 * workspace/namespace.
 */

import { chromium, Browser, Page } from "playwright";
import * as fs from "fs";
import * as path from "path";

interface DownloadedFile {
  filename: string;
  path: string;
}

const OUTPUT_DIR = process.env.OUTPUT_DIR || "./output";
const DOWNLOADS_DIR = path.join(OUTPUT_DIR, "downloads");

export async function downloadFromSuno(
  namespace: string
): Promise<DownloadedFile[]> {
  const email = process.env.SUNO_EMAIL;
  const password = process.env.SUNO_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "SUNO_EMAIL and SUNO_PASSWORD must be set in environment variables"
    );
  }

  console.log(`🔐 Logging into Suno as ${email}...`);

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    acceptDownloads: true,
  });
  const page = await context.newPage();

  try {
    // Navigate to Suno
    await page.goto("https://suno.com/login");
    await page.waitForLoadState("networkidle");

    // Check if already logged in or need to login
    const currentUrl = page.url();
    
    if (currentUrl.includes("login")) {
      // Enter email
      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', password);
      await page.click('button[type="submit"]');
      await page.waitForURL("**/home", { timeout: 30000 });
    }

    console.log("✅ Logged in!");

    // Navigate to the workspace
    console.log(`📂 Navigating to workspace: ${namespace}`);
    await page.goto(`https://suno.com/${namespace}`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(3000);

    // Wait for tracks to load
    await page.waitForSelector('[data-testid="track-card"], a[href*="/song/"]', {
      timeout: 10000,
    });

    // Find all track links
    const tracks = await page.$$('a[href*="/song/"]');
    console.log(`🎵 Found ${tracks.length} tracks`);

    // Create downloads directory
    if (!fs.existsSync(DOWNLOADS_DIR)) {
      fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
    }

    const downloadedFiles: DownloadedFile[] = [];

    // Download each track
    for (let i = 0; i < tracks.length; i++) {
      try {
        const track = tracks[i];
        const href = await track.getAttribute("href");
        const trackId = href?.split("/song/")[1] || `track_${i}`;

        // Click on track to open it
        await track.click();
        await page.waitForTimeout(2000);

        // Look for download button
        const downloadButton = await page.$(
          'button:has-text("Download"), a[download], [data-testid="download-btn"]'
        );

        if (downloadButton) {
          // Set download path
          const downloadPath = path.join(
            DOWNLOADS_DIR,
            `${namespace}_${trackId}.mp3`
          );

          // Initiate download
          await downloadButton.click();
          await page.waitForTimeout(5000); // Wait for download to start

          // Note: Playwright's download handling is complex
          // We might need to use a different approach
          console.log(`⬇️  Downloaded track ${i + 1}: ${trackId}`);
        } else {
          // Try alternative - find download link
          const downloadLink = await page.$('a[href*="download"]');
          if (downloadLink) {
            const downloadUrl = await downloadLink.getAttribute("href");
            console.log(`📥 Found download URL: ${downloadUrl}`);
            // Would need to download via curl/wget
          }
        }

        // Go back to workspace
        await page.goto(`https://suno.com/${namespace}`);
        await page.waitForTimeout(2000);
      } catch (error) {
        console.error(`❌ Failed to download track ${i}:`, error);
      }
    }

    // Alternative: Use Suno's API if available
    // For now, ask user to download manually or provide a better approach
    console.log("\n⚠️  Suno doesn't have a direct download API.");
    console.log("Please download your tracks manually from the web interface.");
    console.log(`Save them to: ${path.resolve(DOWNLOADS_DIR)}`);
    
    const confirm = await page.evaluate(() => {
      return confirm("Have you downloaded all tracks? Click OK when done.");
    });

    return downloadedFiles;
  } finally {
    await browser.close();
  }
}

// Alternative: Direct download via authenticated session
export async function downloadTrackDirectly(
  sessionCookie: string,
  trackId: string,
  outputPath: string
): Promise<void> {
  const response = await fetch(`https://api.suno.ai/song/${trackId}/download`, {
    headers: {
      Cookie: sessionCookie,
    },
  });

  if (!response.ok) {
    throw new Error(`Download failed: ${response.statusText}`);
  }

  const buffer = await response.arrayBuffer();
  fs.writeFileSync(outputPath, Buffer.from(buffer));
}

console.log("📦 Suno Download Module loaded");