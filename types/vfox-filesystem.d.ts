/** @noResolution */
declare module "file" {
  /** @noSelf */
  export function join_path(...parts: string[]): string;

  /** @noSelf */
  export function exists(path: string): boolean;

  /** @noSelf */
  export function move(source: string, destination: string): void;
}

/** @noResolution */
declare module "cmd" {
  interface ExecOptions {
    cwd?: string;
    env?: Record<string, string>;
    timeout?: number;
  }

  /** @noSelf */
  export function exec(command: string, options?: ExecOptions): string;
}
