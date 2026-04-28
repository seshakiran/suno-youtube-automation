import { createInterface } from "readline";
import { downloadFromSuno } from "../suno/download.js";
import { mergeVideos } from "../video/merge.js";
import { generateThumbnail } from "../thumbnail/generate.js";
import { uploadToYouTube } from "../youtube/upload.js";
import * as fs from "fs";
import * as path from "path";

const OUTPUT_DIR = process.env.OUTPUT_DIR || "./output";

// Prompts for user input
async function prompt(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  console.log("🎵 Suno YouTube Automation 🎵\n");

  // Step 1: Get the namespace/workspace
  const namespace = await prompt(
    "📂 Enter the Suno workspace/namespace to download from: "
  );

  if (!namespace.trim()) {
    console.error("❌ Namespace is required!");
    process.exit(1);
  }

  console.log(`\n📁 Workspace: ${namespace}`);

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Step 2: Download from Suno
  console.log("\n⬇️  Downloading from Suno...");
  try {
    const downloadedFiles = await downloadFromSuno(namespace.trim());
    console.log(`✅ Downloaded ${downloadedFiles.length} files`);
  } catch (error) {
    console.error("❌ Download failed:", error);
    process.exit(1);
  }

  // Step 3: Get video title for merged file
  const videoTitle = await prompt(
    "\n📝 Enter title for the merged video: "
  );

  // Step 4: Merge videos
  console.log("\n🎬 Merging videos...");
  let mergedFile = "";
  try {
    mergedFile = await mergeVideos(
      path.join(OUTPUT_DIR, "downloads"),
      path.join(OUTPUT_DIR, `merged_${Date.now()}.mp4`)
    );
    console.log(`✅ Merged video: ${mergedFile}`);
  } catch (error) {
    console.error("❌ Merge failed:", error);
    process.exit(1);
  }

  // Step 5: Generate thumbnail
  console.log("\n🖼️  Generating thumbnail...");
  let thumbnailPath = "";
  try {
    thumbnailPath = await generateThumbnail(videoTitle || "Focus Music");
    console.log(`✅ Thumbnail created: ${thumbnailPath}`);
  } catch (error) {
    console.error("❌ Thumbnail generation failed:", error);
    // Continue without thumbnail
    thumbnailPath = "";
  }

  // Step 6: Upload to YouTube
  console.log("\n🚀 Uploading to YouTube...");
  try {
    const videoUrl = await uploadToYouTube({
      filePath: mergedFile,
      title: videoTitle || videoTitle || `Focus Music - ${namespace}`,
      description:
        process.env.VIDEO_DESCRIPTION ||
        "Relaxing focus music for study and work. #focus #study #lofi #music",
      tags: (process.env.VIDEO_TAGS || "focus music,study music,lofi").split(
        ","
      ),
      categoryId: process.env.VIDEO_CATEGORY || "10",
      thumbnailPath: thumbnailPath,
    });
    console.log(`✅ Uploaded! Watch at: ${videoUrl}`);
  } catch (error) {
    console.error("❌ Upload failed:", error);
    process.exit(1);
  }

  console.log("\n🎉 All done! Your video is live on YouTube!");
}

main().catch(console.error);