// FILE: apps/frontend/lib/stock-loss-return-scale.actions.ts
//
// Scale-inventory counterpart to stock-loss-return.actions.ts. Same
// mechanics — targets one specific batch directly (no FIFO), decrements
// that batch's remainingQty and ScaleInventory.quantity together — just
// Decimal-quantity and unit-aware.

"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "./auth.actions";
import { assertSubscriptionActive } from "./subscription-guard";

const LOSS_REASONS = ["Damaged", "Expired", "Theft", "Spillage", "Other"] as const;

export async function recordScaleStockLossAction(
  formData: FormData
): Promise<{ success: true } | { success: false; error: string }> {
  const session = await getSessionUser();
  if (!session || session.role !== "owner") throw new Error("Unauthorized");

  try {
    await assertSubscriptionActive(session.id);
  } catch (err: any) {
    return { success: false, error: err?.message || "Your trial or subscription has ended." };
  }

  const batchId = Number(formData.get("batchId"));
  const quantity = Number(formData.get("quantity"));
  const reasonRaw = (formData.get("reason") as string) || "Other";
  const reason = (LOSS_REASONS as readonly string[]).includes(reasonRaw) ? reasonRaw : "Other";
  const note = (formData.get("note") as string) || null;

  if (!Number.isSafeInteger(batchId) || batchId <= 0 || !Number.isFinite(quantity) || quantity <= 0) {
    return { success: false, error: "Enter a valid quantity." };
  }

  const batch = await prisma.scaleStockBatch.findFirst({
    where: { id: batchId, ownerId: session.id },
  });
  if (!batch) return { success: false, error: "Batch not found." };
  if (quantity > Number(batch.remainingQty)) {
    return { success: false, error: `Only ${Number(batch.remainingQty)} left in this batch.` };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const batchUpdate = await tx.scaleStockBatch.updateMany({
      where: { id: batch.id, remainingQty: batch.remainingQty },
      data: { remainingQty: { decrement: quantity } },
    });

    // A concurrent sale, loss or return may have changed this batch after
    // the initial read. Abort before touching inventory or writing a ledger row.
    if (batchUpdate.count !== 1) return false;

    await tx.scaleInventory.update({
      where: { id: batch.scaleInventoryId },
      data: { quantity: { decrement: quantity } },
    });

    await tx.scaleStockLoss.create({
      data: {
        scaleInventoryId: batch.scaleInventoryId,
        scaleStockBatchId: batch.id,
        ownerId: session.id,
        storeId: batch.storeId ?? undefined,
        quantity,
        reason,
        note,
        recordedById: session.id,
      },
    });
    return true;
  });

  if (!updated) {
    return { success: false, error: "This batch changed while you were recording the adjustment. Refresh and try again." };
  }

  revalidatePath("/owner/inventory");
  return { success: true };
}

export async function recordScaleStockReturnAction(
  formData: FormData
): Promise<{ success: true } | { success: false; error: string }> {
  const session = await getSessionUser();
  if (!session || session.role !== "owner") throw new Error("Unauthorized");

  try {
    await assertSubscriptionActive(session.id);
  } catch (err: any) {
    return { success: false, error: err?.message || "Your trial or subscription has ended." };
  }

  const batchId = parseInt(formData.get("batchId") as string, 10);
  const quantity = parseFloat(formData.get("quantity") as string);
  const supplierName = (formData.get("supplierName") as string) || null;
  const reason = (formData.get("reason") as string) || null;
  const refundAmountRaw = String(formData.get("refundAmount") ?? "").trim();
  const refundAmount = refundAmountRaw ? Number(refundAmountRaw) : null;
  if (refundAmount !== null && (!Number.isFinite(refundAmount) || refundAmount < 0)) {
    return { success: false, error: "Enter a valid refund amount." };
  }
  const note = (formData.get("note") as string) || null;

  if (isNaN(batchId) || isNaN(quantity) || quantity <= 0) {
    return { success: false, error: "Enter a valid quantity." };
  }

  const batch = await prisma.scaleStockBatch.findFirst({
    where: { id: batchId, ownerId: session.id },
  });
  if (!batch) return { success: false, error: "Batch not found." };
  if (quantity > Number(batch.remainingQty)) {
    return { success: false, error: `Only ${Number(batch.remainingQty)} left in this batch.` };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const batchUpdate = await tx.scaleStockBatch.updateMany({
      where: { id: batch.id, remainingQty: batch.remainingQty },
      data: { remainingQty: { decrement: quantity } },
    });

    // A concurrent sale, loss or return may have changed this batch after
    // the initial read. Abort before touching inventory or writing a ledger row.
    if (batchUpdate.count !== 1) return false;

    await tx.scaleInventory.update({
      where: { id: batch.scaleInventoryId },
      data: { quantity: { decrement: quantity } },
    });

    await tx.scaleStockReturn.create({
      data: {
        scaleInventoryId: batch.scaleInventoryId,
        scaleStockBatchId: batch.id,
        ownerId: session.id,
        storeId: batch.storeId ?? undefined,
        quantity,
        supplierName,
        reason,
        refundAmount: refundAmount ?? undefined,
        note,
        recordedById: session.id,
      },
    });
    return true;
  });

  if (!updated) {
    return { success: false, error: "This batch changed while you were recording the adjustment. Refresh and try again." };
  }

  revalidatePath("/owner/inventory");
  return { success: true };
}