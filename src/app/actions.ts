"use server";

import { prisma } from "@/lib/prisma";
import { VENDOR_CATEGORIES } from "@/lib/categories";
import { revalidatePath } from "next/cache";

// Membaca dan memvalidasi isi formulir; mengembalikan null kalau tidak valid
function bacaFormulir(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const rawCategory = String(formData.get("category") || "");
  const category = VENDOR_CATEGORIES.includes(rawCategory) ? rawCategory : "Lainnya";
  const price = Number(formData.get("price"));
  const tanggal = String(formData.get("meetingDate") || "");
  const meetingDate = new Date(tanggal);
  const confirmed = formData.get("confirmed") === "on";

  if (!name) return null;
  if (!Number.isInteger(price) || price < 0) return null;
  if (!tanggal || Number.isNaN(meetingDate.getTime())) return null;

  return { name, category, price, meetingDate, confirmed };
}

// READ + SEARCH: contains + insensitive = pencarian nama vendor tanpa peduli huruf besar/kecil
export async function getVendors(keyword?: string) {
  const q = (keyword ?? "").trim();
  return await prisma.vendor.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: { meetingDate: "asc" },
  });
}

// CREATE
export async function createVendor(formData: FormData) {
  const data = bacaFormulir(formData);
  if (!data) return;

  await prisma.vendor.create({ data });
  revalidatePath("/");
}

// UPDATE
export async function updateVendor(formData: FormData) {
  const id = Number(formData.get("id"));
  const data = bacaFormulir(formData);
  if (!id || !data) return;

  await prisma.vendor.update({ where: { id }, data });
  revalidatePath("/");
}

// DELETE
export async function deleteVendor(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!id) return;

  await prisma.vendor.delete({ where: { id } });
  revalidatePath("/");
}
