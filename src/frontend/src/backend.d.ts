import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface MediaItem {
    id: bigint;
    title: string;
    blob: ExternalBlob;
    mediaType: MediaType;
    uploadDate: bigint;
}
export interface MediaInput {
    title: string;
    blob: ExternalBlob;
    mediaType: MediaType;
}
export interface VisitorStats {
    today: bigint;
    thisWeek: bigint;
    totalVisits: bigint;
}
export interface UserProfile {
    name: string;
}
export enum MediaType {
    video = "video",
    photo = "photo"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    adminLogin(username: string, password: string): Promise<string | null>;
    adminLoginSuccess(_token: string): Promise<boolean>;
    adminLogout(token: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMedia(id: bigint, sessionToken: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMedia(id: bigint): Promise<MediaItem | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVisitorStats(sessionToken: string): Promise<VisitorStats>;
    isCallerAdmin(): Promise<boolean>;
    isValidSession(token: string): Promise<boolean>;
    listMedia(): Promise<Array<MediaItem>>;
    recordVisit(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setAdminCredentials(token: string, newUsername: string, newPassword: string): Promise<boolean>;
    uploadMedia(input: MediaInput, sessionToken: string): Promise<bigint>;
}
