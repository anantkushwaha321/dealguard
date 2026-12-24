export const APP_VERSION_CODE = Number(process.env.NEXT_PUBLIC_APP_VERSION_CODE ?? "1");
export const APP_VERSION_NAME = process.env.NEXT_PUBLIC_APP_VERSION_NAME ?? "1.0.0";

export interface RemoteVersionManifest {
  versionCode: number;
  versionName: string;
  minSupportedVersion?: number;
  title?: string;
  changelog?: string;
  apkUrl?: string;
  releaseDate?: string;
}
