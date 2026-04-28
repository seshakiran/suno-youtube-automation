/**
 * YouTube Uploader - Upload videos to YouTube using Data API v3
 * 
 * Handles authentication, upload, and thumbnail setting
 */

import { google, YouTube_v3 } from "googleapis";
import * as fs from "fs";

interface YouTubeVideoMetadata {
  filePath: string;
  title: string;
  description?: string;
  tags?: string[];
  categoryId?: string;
  privacyStatus?: "public" | "private" | "unlisted";
  thumbnailPath?: string;
}

interface UploadResult {
  videoId: string;
  videoUrl: string;
}

// Initialize YouTube API
function getYouTubeClient(): YouTube_v3 {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "YouTube credentials not configured. Set YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, and YOUTUBE_REFRESH_TOKEN"
    );
  }

  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, "http://localhost");
  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  return google.youtube({ version: "v3", auth: oauth2Client });
}

export async function uploadToYouTube(
  metadata: YouTubeVideoMetadata
): Promise<string> {
  const {
    filePath,
    title,
    description = "",
    tags = [],
    categoryId = "10",
    privacyStatus = "private",
    thumbnailPath,
  } = metadata;

  if (!fs.existsSync(filePath)) {
    throw new Error(`Video file not found: ${filePath}`);
  }

  console.log(`📤 Uploading "${title}" to YouTube...`);

  const youtube = getYouTubeClient();

  // Read the video file
  const videoContent = fs.readFileSync(filePath);

  // Create snippet
  const snippet = {
    snippet: {
      title,
      description,
      tags,
      categoryId,
    },
    status: {
      privacyStatus,
      selfDeclaredMadeForKids: false,
    },
  };

  try {
    // Upload video
    const res = await youtube.videos.insert({
      requestBody: snippet,
      media: {
        mimeType: "video/mp4",
        body: videoContent,
      },
      part: ["snippet", "status"],
    });

    const videoId = res.data.id || "";
    const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

    console.log(`✅ Video uploaded! ID: ${videoId}`);

    // Set thumbnail if provided
    if (thumbnailPath && fs.existsSync(thumbnailPath)) {
      console.log("🖼️ Setting thumbnail...");
      
      await youtube.thumbnails.set({
        videoId,
        media: {
          mimeType: "image/png",
          body: fs.createReadStream(thumbnailPath),
        },
      });

      console.log("✅ Thumbnail set!");
    }

    return videoUrl;
  } catch (error: any) {
    console.error("❌ YouTube upload failed:", error.response?.data || error);
    throw error;
  }
}

// Get video details
export async function getVideoDetails(videoId: string): Promise<any> {
  const youtube = getYouTubeClient();

  const res = await youtube.videos.list({
    id: [videoId],
    part: ["snippet", "status", "statistics"],
  });

  return res.data.items?.[0];
}

// Update video metadata
export async function updateVideo(
  videoId: string,
  metadata: Partial<YouTubeVideoMetadata>
): Promise<void> {
  const youtube = getYouTubeClient();

  const updateData: any = {
    id: videoId,
    requestBody: {
      snippet: {
        title: metadata.title,
        description: metadata.description,
        tags: metadata.tags,
        categoryId: metadata.categoryId,
      },
    },
    part: ["snippet"],
  };

  await youtube.videos.update(updateData);
  console.log(`✅ Video ${videoId} updated!`);
}

// Delete video
export async function deleteVideo(videoId: string): Promise<void> {
  const youtube = getYouTubeClient();

  await youtube.videos.delete({ id: [videoId] });
  console.log(`✅ Video ${videoId} deleted!`);
}

// List my videos
export async function listMyVideos(maxResults: number = 10): Promise<any[]> {
  const youtube = getYouTubeClient();

  const res = await youtube.search.list({
    mine: true,
    type: ["video"],
    part: ["snippet"],
    maxResults,
  });

  return res.data.items || [];
}

console.log("🚀 YouTube Upload Module loaded");