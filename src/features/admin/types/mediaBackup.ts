export type MediaPart = { from: number; to: number; fileCount: number; size: number };

export type MediaBackupOverview = {
  photoCount: number;
  videoCount: number;
  size: number;
  parts: MediaPart[];
  missingCount: number;
  missing: { name: string; album: string }[];
};

export type MediaPartResult = {
  installed: number;
  present: number;
  different: number;
  unknown: number;
  damaged: string[];
  missingCount: number;
};
