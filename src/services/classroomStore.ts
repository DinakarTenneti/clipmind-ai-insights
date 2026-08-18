export interface ClassroomLecture {
  id: string;
  classroomId: string;
  title: string;
  description: string;
  videoUrl: string;
  blobUrl?: string;
  file_url?: string;
  stream_url?: string;
  video_url?: string;
  duration?: string;
  createdAt: string;
  status: "READY" | "PROCESSING" | "ready";
  category?: string;
}

const STORAGE_KEY = "clipmind_shared_classroom_videos";
const MAP_KEY = "clipmind_classroom_videos";

/**
 * Retrieves all stored classroom lectures filtered by classroomId.
 */
export const getLecturesByClassroomId = (classroomId: string): ClassroomLecture[] => {
  if (typeof window === "undefined" || !window.localStorage) {
    return [];
  }

  try {
    // 1. Primary Array Store
    const rawArray = localStorage.getItem(STORAGE_KEY);
    let list: ClassroomLecture[] = [];
    if (rawArray) {
      list = JSON.parse(rawArray);
    }

    // 2. Map-based legacy fallback store
    const rawMap = localStorage.getItem(MAP_KEY);
    if (rawMap) {
      const mapObj = JSON.parse(rawMap);
      if (mapObj[classroomId] && Array.isArray(mapObj[classroomId])) {
        mapObj[classroomId].forEach((item: any) => {
          if (!list.some((existing) => existing.id === item.id)) {
            list.push({
              id: item.id || `lec_${Date.now()}`,
              classroomId,
              title: item.title || "Classroom Lecture",
              description: item.description || "Classroom lecture module.",
              videoUrl: item.videoUrl || item.file_url || item.video_url || item.blobUrl || "",
              blobUrl: item.blobUrl,
              file_url: item.file_url,
              stream_url: item.stream_url,
              video_url: item.video_url,
              duration: item.duration || "03:45",
              createdAt: item.createdAt || item.created_at || new Date().toISOString().split("T")[0],
              status: item.status || "READY",
              category: item.category || "Lecture",
            });
          }
        });
      }
    }

    return list.filter((lec) => lec.classroomId === classroomId);
  } catch (err) {
    console.error("Error reading shared classroom videos:", err);
    return [];
  }
};

/**
 * Saves a new lecture into persistent storage across roles and updates local maps.
 */
export const addLectureToClassroom = (
  lecture: Omit<ClassroomLecture, "createdAt" | "id"> & { id?: string; createdAt?: string }
): ClassroomLecture => {
  const id = lecture.id || `lec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const createdAt = lecture.createdAt || new Date().toISOString().split("T")[0];

  const newRecord: ClassroomLecture = {
    ...lecture,
    id,
    createdAt,
    status: lecture.status || "READY",
    videoUrl: lecture.videoUrl || lecture.blobUrl || lecture.video_url || lecture.file_url || "",
  };

  if (typeof window === "undefined" || !window.localStorage) {
    return newRecord;
  }

  try {
    // 1. Update Array Storage
    const rawArray = localStorage.getItem(STORAGE_KEY);
    const currentList: ClassroomLecture[] = rawArray ? JSON.parse(rawArray) : [];
    const filteredList = currentList.filter((l) => l.id !== id);
    const updatedArray = [newRecord, ...filteredList];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedArray));

    // 2. Update Map Storage for Classroom Details compatibility
    const rawMap = localStorage.getItem(MAP_KEY);
    const mapObj = rawMap ? JSON.parse(rawMap) : {};
    const classList: any[] = mapObj[lecture.classroomId] || [];
    const updatedClassList = [newRecord, ...classList.filter((v: any) => v.id !== id)];
    mapObj[lecture.classroomId] = updatedClassList;
    localStorage.setItem(MAP_KEY, JSON.stringify(mapObj));
  } catch (err) {
    console.error("Error saving classroom video to persistent store:", err);
  }

  return newRecord;
};

/**
 * Saves or updates all lectures for a specific classroom ID.
 */
export const saveClassroomVideos = (classroomId: string, lectures: ClassroomLecture[]): void => {
  if (typeof window === "undefined" || !window.localStorage) return;

  try {
    // Update Map
    const rawMap = localStorage.getItem(MAP_KEY);
    const mapObj = rawMap ? JSON.parse(rawMap) : {};
    mapObj[classroomId] = lectures;
    localStorage.setItem(MAP_KEY, JSON.stringify(mapObj));

    // Update Array
    const rawArray = localStorage.getItem(STORAGE_KEY);
    const currentList: ClassroomLecture[] = rawArray ? JSON.parse(rawArray) : [];
    const otherLectures = currentList.filter((l) => l.classroomId !== classroomId);
    const updatedArray = [...lectures, ...otherLectures];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedArray));
  } catch (err) {
    console.error("Error saving classroom lectures:", err);
  }
};

/**
 * Get a single lecture by ID across all classrooms.
 */
export const getLectureById = (videoId: string): ClassroomLecture | null => {
  if (typeof window === "undefined" || !window.localStorage) return null;

  try {
    const rawArray = localStorage.getItem(STORAGE_KEY);
    if (rawArray) {
      const list: ClassroomLecture[] = JSON.parse(rawArray);
      const found = list.find((l) => l.id === videoId);
      if (found) return found;
    }

    const rawMap = localStorage.getItem(MAP_KEY);
    if (rawMap) {
      const mapObj = JSON.parse(rawMap);
      for (const classroomId in mapObj) {
        if (Array.isArray(mapObj[classroomId])) {
          const found = mapObj[classroomId].find((v: any) => v.id === videoId);
          if (found) return found;
        }
      }
    }
  } catch (err) {
    console.error("Error getting lecture by ID:", err);
  }
  return null;
};
