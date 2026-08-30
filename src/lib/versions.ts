export type GodotVariant = "standard" | "mono";

export interface VersionIdentity {
  canonical: string;
  tag: string;
  variant: GodotVariant;
}

export function resolveVersion(input: string): VersionIdentity {
  const variant: GodotVariant = input.endsWith("_mono") ? "mono" : "standard";
  return {
    canonical: input,
    tag: variant === "mono" ? input.slice(0, -"_mono".length) : input,
    variant,
  };
}
