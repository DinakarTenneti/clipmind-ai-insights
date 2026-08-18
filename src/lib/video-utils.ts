export const getPlayableVideoUrl = (video: any): string => {
  if (!video) return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

  // 1. Direct object / blob URL from immediate upload session
  if (video?.blobUrl && typeof video.blobUrl === "string") {
    return video.blobUrl;
  }
  if (video?.videoUrl && typeof video.videoUrl === "string" && video.videoUrl.startsWith("http")) {
    return video.videoUrl;
  }

  // Check if clipmind_active_video is saved in localStorage
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const activeStored = localStorage.getItem("clipmind_active_video");
      if (activeStored) {
        const parsed = JSON.parse(activeStored);
        if (parsed.videoUrl && (!video || video.id === parsed.id || !video.id)) {
          return parsed.videoUrl;
        }
      }
    } catch (e) {}

    if (video?.id) {
      const cachedBlob = localStorage.getItem(`clipmind_video_blob_${video.id}`);
      if (cachedBlob) return cachedBlob;
    }
  }

  // 2. Full HTTP/HTTPS stream URL
  if (video.video_url && typeof video.video_url === "string" && video.video_url.startsWith("http")) {
    return video.video_url;
  }
  if (video.file_url && typeof video.file_url === "string" && video.file_url.startsWith("http")) {
    return video.file_url;
  }
  if (video.stream_url && typeof video.stream_url === "string" && video.stream_url.startsWith("http")) {
    return video.stream_url;
  }

  // 3. FastAPI backend mounted static path
  if (video.file_path || video.video_path || video.video_url || video.file_url) {
    const targetPath = video.file_path || video.video_path || video.video_url || video.file_url;
    if (typeof targetPath === "string" && targetPath.trim() !== "") {
      const rawPath = targetPath.replace(/^(\.?\/)+/, "").replace(/^app\//, "");
      return `http://127.0.0.1:8000/${rawPath}`;
    }
  }

  // 4. Reliable default HTML5 video fallback stream
  return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
};

export const resolveVideoSrc = getPlayableVideoUrl;
