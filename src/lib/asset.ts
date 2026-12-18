// next/link adds basePath automatically. Static files and history writes need it explicitly.
export const asset = (path:string) => (process.env.NEXT_PUBLIC_BASE_PATH || '') + path;
