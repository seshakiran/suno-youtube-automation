/**
 * Video Merger - Merge multiple audio files into one video
 * 
 * Uses FFmpeg to concatenate audio files and create a video with static image
 */

import * as fs from "fs";
import * as path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

interface MergeOptions {
  inputDir: string;
  outputPath: string;
  fadeIn?: number;
  fadeOut?: number;
  crossfade?: number;
}

export async function mergeVideos(
  inputDir: string,
  outputPath: string,
  options: Partial<MergeOptions> = {}
): Promise<string> {
  const { fadeIn = 2, fadeOut = 2, crossfade = 1 } = options;

  // Find all audio files
  const audioExtensions = [".mp3", ".wav", ".flac", ".m4a", ".aac"];
  const audioFiles = fs
    .readdirSync(inputDir)
    .filter((file) =>
      audioExtensions.some((ext) => file.toLowerCase().endsWith(ext))
    )
    .sort();

  if (audioFiles.length === 0) {
    throw new Error(`No audio files found in ${inputDir}`);
  }

  console.log(`🎵 Found ${audioFiles.length} audio files to merge`);

  // Create a file list for FFmpeg
  const fileListPath = path.join(path.dirname(outputPath), "filelist.txt");
  let fileListContent = "";
  let totalDuration = 0;

  for (const file of audioFiles) {
    const filePath = path.join(inputDir, file);
    const duration = await getAudioDuration(filePath);
    totalDuration += duration;

    fileListContent += `file '${filePath}'\n`;
    // FFmpeg concat demuxer requires duration for crossfade
    fileListContent += `duration ${duration}\n`;
  }

  fs.writeFileSync(fileListPath, fileListContent);

  // Get video duration for proper ending
  const fullDuration = totalDuration;

  // Default thumbnail image (simple gradient)
  const thumbnailPath = path.join(
    path.dirname(outputPath),
    "thumbnail_bg.jpg"
  );

  // Create a simple thumbnail if not exists
  if (!fs.existsSync(thumbnailPath)) {
    await createDefaultThumbnail(thumbnailPath, fullDuration);
  }

  // Build FFmpeg command for concatenation with effects
  const command = `ffmpeg -f concat -safe 0 -i "${fileListPath}" \
    -loop 1 -i "${thumbnailPath}" \
    -filter_complex "\
      [0:a]afade=t=in:st=0:d=${fadeIn},afade=t=out:st=${totalDuration - fadeOut}:d=${fadeOut}[aout];\
      [1:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black[vout]" \
    -map "[vout]" -map "[aout]" \
    -c:v libx264 -tune stillimage \
    -c:a aac -b:a 192k \
    -shortest \
    -movflags +faststart \
    "${outputPath}"`;

  console.log("🔄 Merging videos (this may take a while)...");

  try {
    await execAsync(command);
    console.log(`✅ Merged video saved to: ${outputPath}`);
  } catch (error) {
    // Fallback: simple concat without fancy filters
    console.log("⚠️  Advanced merge failed, trying simple merge...");

    const simpleCommand = `ffmpeg -f concat -safe 0 -i "${fileListPath}" \
      -c copy "${outputPath}"`;

    await execAsync(simpleCommand);
    console.log(`✅ Merged (simple mode): ${outputPath}`);
  }

  // Cleanup
  fs.unlinkSync(fileListPath);

  return outputPath;
}

async function getAudioDuration(filePath: string): Promise<number> {
  try {
    const { stdout } = await execAsync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`
    );
    return parseFloat(stdout.trim()) || 0;
  } catch {
    return 180; // Default 3 minutes if can't detect
  }
}

async function createDefaultThumbnail(
  outputPath: string,
  duration: number
): Promise<void> {
  // Create a simple black image with FFmpeg
  const command = `ffmpeg -f lavfi -i "color=c=black:s=1920x1080:d=${duration}" \
    -frames:v 1 -c:v mjpeg "${outputPath}"`;

  await execAsync(command);
}

// Simple merge without video (audio only)
export async function mergeAudioOnly(
  inputDir: string,
  outputPath: string
): Promise<string> {
  const audioExtensions = [".mp3", ".wav", ".flac", ".m4a", ".aac"];
  const audioFiles = fs
    .readdirSync(inputDir)
    .filter((file) =>
      audioExtensions.some((ext) => file.toLowerCase().endsWith(ext))
    )
    .sort();

  if (audioFiles.length === 0) {
    throw new Error(`No audio files found in ${inputDir}`);
  }

  const fileListPath = path.join(path.dirname(outputPath), "filelist.txt");
  let fileListContent = "";

  for (const file of audioFiles) {
    const filePath = path.join(inputDir, file);
    fileListContent += `file '${filePath}'\n`;
  }

  fs.writeFileSync(fileListPath, fileListContent);

  const command = `ffmpeg -f concat -safe 0 -i "${fileListPath}" -c:a copy "${outputPath}"`;

  await execAsync(command);

  fs.unlinkSync(fileListPath);

  return outputPath;
}

console.log("🎬 Video Merge Module loaded");