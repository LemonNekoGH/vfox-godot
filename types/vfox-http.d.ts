/** @noResolution */
declare module "http" {
  interface Request {
    url: string;
    headers?: Record<string, string>;
  }

  interface Response {
    status_code: number;
    headers: Record<string, string>;
    body: string;
  }

  /** @noSelf */
  export function get(request: Request): Response;
}
