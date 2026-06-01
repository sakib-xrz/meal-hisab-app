import { apiRequest } from "@/lib/api/client";
import type {
  BazaarBuyer,
  BazaarEntry,
  BazaarListResponse,
  BazaarPeriodSummary,
  CreateBazaarInput,
  UpdateBazaarInput,
} from "@/lib/api/types";
import { normalizeApiDate } from "@/lib/utils/dates";

function toAmount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

type ApiBazaarBuyer = {
  memberId?: string;
  fullName?: string;
  phone?: string | null;
  avatarUrl?: string | null;
  roomNo?: string | null;
};

function normalizeBazaarBuyer(raw: ApiBazaarBuyer): BazaarBuyer {
  return {
    memberId: raw.memberId ?? "",
    fullName: raw.fullName ?? "Unknown",
    phone: raw.phone,
    avatarUrl: raw.avatarUrl,
    roomNo: raw.roomNo,
  };
}

type ApiBazaarEntry = {
  id: string;
  bazaarDate: string;
  totalAmount?: unknown;
  note?: string | null;
  buyer?: ApiBazaarBuyer;
  buyerMemberId?: string;
};

function normalizeBazaarEntry(raw: ApiBazaarEntry): BazaarEntry {
  const buyer =
    raw.buyer ??
    ({
      memberId: raw.buyerMemberId ?? "",
      fullName: "Unknown",
    } satisfies ApiBazaarBuyer);

  return {
    id: raw.id,
    bazaarDate: normalizeApiDate(raw.bazaarDate),
    totalAmount: toAmount(raw.totalAmount),
    note: raw.note,
    buyer: normalizeBazaarBuyer(buyer),
  };
}

type ApiBazaarPeriodSummary = {
  from: string;
  to: string;
  totalAmount?: unknown;
  entryCount?: unknown;
  byBuyer?: {
    memberId: string;
    fullName: string;
    totalAmount?: unknown;
    entryCount?: unknown;
  }[];
  byDate?: {
    date: string;
    totalAmount?: unknown;
    entryCount?: unknown;
  }[];
};

function normalizeBazaarPeriodSummary(
  raw: ApiBazaarPeriodSummary,
): BazaarPeriodSummary {
  return {
    from: normalizeApiDate(raw.from),
    to: normalizeApiDate(raw.to),
    totalAmount: toAmount(raw.totalAmount),
    entryCount: Math.max(0, Math.floor(toAmount(raw.entryCount))),
    byBuyer: (raw.byBuyer ?? []).map((buyer) => ({
      memberId: buyer.memberId,
      fullName: buyer.fullName,
      totalAmount: toAmount(buyer.totalAmount),
      entryCount: Math.max(0, Math.floor(toAmount(buyer.entryCount))),
    })),
    byDate: (raw.byDate ?? []).map((day) => ({
      date: normalizeApiDate(day.date),
      totalAmount: toAmount(day.totalAmount),
      entryCount: day.entryCount
        ? Math.max(0, Math.floor(toAmount(day.entryCount)))
        : undefined,
    })),
  };
}

export function createBazaarEntry(input: CreateBazaarInput) {
  return apiRequest<ApiBazaarEntry>("/messes/bazaars", {
    method: "POST",
    body: input,
    tenant: true,
  }).then(normalizeBazaarEntry);
}

export function listBazaars(params: {
  from: string;
  to: string;
  buyerMemberId?: string;
}) {
  const search = new URLSearchParams({
    from: params.from,
    to: params.to,
  });
  if (params.buyerMemberId) {
    search.set("buyerMemberId", params.buyerMemberId);
  }

  return apiRequest<
    Omit<BazaarListResponse, "entries"> & { entries?: ApiBazaarEntry[] }
  >(`/messes/bazaars?${search.toString()}`, {
    tenant: true,
  }).then((raw) => ({
    from: normalizeApiDate(raw.from),
    to: normalizeApiDate(raw.to),
    entries: (raw.entries ?? []).map(normalizeBazaarEntry),
  }));
}

export function getBazaarSummary(from: string, to: string) {
  return apiRequest<ApiBazaarPeriodSummary>(
    `/messes/bazaars/summary?from=${from}&to=${to}`,
    { tenant: true },
  ).then(normalizeBazaarPeriodSummary);
}

export function getBazaarEntry(bazaarEntryId: string) {
  return apiRequest<ApiBazaarEntry>(`/messes/bazaars/${bazaarEntryId}`, {
    tenant: true,
  }).then(normalizeBazaarEntry);
}

export function updateBazaarEntry(
  bazaarEntryId: string,
  input: UpdateBazaarInput,
) {
  return apiRequest<ApiBazaarEntry>(`/messes/bazaars/${bazaarEntryId}`, {
    method: "PATCH",
    body: input,
    tenant: true,
  }).then(normalizeBazaarEntry);
}

export function deleteBazaarEntry(bazaarEntryId: string) {
  return apiRequest<ApiBazaarEntry>(`/messes/bazaars/${bazaarEntryId}`, {
    method: "DELETE",
    tenant: true,
  }).then(normalizeBazaarEntry);
}
