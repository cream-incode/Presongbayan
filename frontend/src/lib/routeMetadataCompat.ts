
import type { ComponentType } from "react";

/**
 * Migration adapter for imported page modules.
 * React Router DOM owns the actual route tree.
 * This file does not import or depend on TanStack Router.
 */

export type RouteOptions = {
  component?: ComponentType<object>;
  [key: string]: unknown;
};

export function createFileRoute(path: string) {
  return (options: RouteOptions = {}) => ({
    path,
    options,
  });
}
