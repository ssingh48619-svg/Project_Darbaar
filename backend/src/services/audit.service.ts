import { Request } from "express";
import { AuditLog } from "../models/AuditLog";

export interface AuditEventPayload {
  userId?: any;
  action: string;
  entityType: string;
  entityId?: string;
  changes?: Record<string, any>;
  req?: Request;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Persists an immutable security/domain audit event and surfaces errors cleanly
 * instead of silently ignoring write failures.
 */
export async function logAuditEvent(payload: AuditEventPayload): Promise<boolean> {
  try {
    const ipAddress =
      payload.ipAddress ??
      (payload.req
        ? (payload.req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
          payload.req.ip
        : undefined);
    const userAgent = payload.userAgent ?? payload.req?.headers["user-agent"];

    await AuditLog.create({
      userId: payload.userId,
      action: payload.action,
      entityType: payload.entityType,
      entityId: payload.entityId,
      ipAddress,
      userAgent,
      changes: payload.changes,
      timestamp: new Date(),
    });
    return true;
  } catch (err: any) {
    console.error("[DARBAAR AuditLog Write Failure]:", {
      action: payload.action,
      entityType: payload.entityType,
      entityId: payload.entityId,
      error: err?.message || err,
    });
    return false;
  }
}
