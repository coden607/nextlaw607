/**
 * Authenticated RPC for server matters / research trails / saved authorities.
 * Every function sits behind authMiddleware (401 signed out) and scopes by
 * the verified context.userId — see ./core.ts for validation + ownership.
 */
import { createServerFn } from "@tanstack/react-start";
import { randomUUID } from "node:crypto";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  createAuthority, createMatter, createTrail, deleteAuthority, deleteMatter,
  deleteTrail, exportAccountData, listAuthorities, listMatters, listTrails,
  updateMatter,
} from "./core";

export const listServerMatters = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => listMatters(await getSql(), context.userId));

export const createServerMatter = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ context, data }) =>
    createMatter(await getSql(), context.userId, `mat_${randomUUID()}`, data));

export const updateServerMatter = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string } & Record<string, unknown>) => input)
  .handler(async ({ context, data }) =>
    updateMatter(await getSql(), context.userId, data.id, data));

export const deleteServerMatter = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }) =>
    deleteMatter(await getSql(), context.userId, data.id));

export const listServerTrails = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => listTrails(await getSql(), context.userId));

export const createServerTrail = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown> & { matterId?: string | null }) => input)
  .handler(async ({ context, data }) =>
    createTrail(await getSql(), context.userId, `trl_${randomUUID()}`, data));

export const deleteServerTrail = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }) =>
    deleteTrail(await getSql(), context.userId, data.id));

export const listSavedAuthorities = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => listAuthorities(await getSql(), context.userId));

export const createSavedAuthority = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Record<string, unknown> & { matterId?: string | null }) => input)
  .handler(async ({ context, data }) =>
    createAuthority(await getSql(), context.userId, `aut_${randomUUID()}`, data));

export const deleteSavedAuthority = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }) =>
    deleteAuthority(await getSql(), context.userId, data.id));

export const exportMyData = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => exportAccountData(await getSql(), context.userId));
