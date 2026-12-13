import Link from "next/link";
import { createVendor, deleteVendor, getVendors, updateVendor } from "./actions";
import { VENDOR_CATEGORIES } from "@/lib/categories";

const rupiah = (n: number) => "Rp " + n.toLocaleString("id-ID");
const tanggalIndo = (d: Date) =>
  d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const nilaiInputTanggal = (d: Date) => d.toISOString().slice(0, 10);

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const vendors = await getVendors(q);

  const totalBiaya = vendors.reduce((sum, v) => sum + v.price, 0);
  const terkonfirmasi = vendors.filter((v) => v.confirmed).length;

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Vendor Tracker Event</h1>
        <p className="text-sm text-slate-600">
          Next.js + Prisma ORM + Supabase (PostgreSQL) | Muhammad Alvis Rafiffawaz
        </p>
      </header>

      {/* RINGKASAN */}
      <section className="grid grid-cols-3 gap-3 text-center">
        <div className="border rounded bg-white p-3">
          <div className="text-xl font-bold">{vendors.length}</div>
          <div className="text-xs text-slate-500">VENDOR</div>
        </div>
        <div className="border rounded bg-white p-3">
          <div className="text-xl font-bold">{terkonfirmasi}</div>
          <div className="text-xs text-slate-500">TERKONFIRMASI</div>
        </div>
        <div className="border rounded bg-white p-3">
          <div className="text-xl font-bold">{rupiah(totalBiaya)}</div>
          <div className="text-xs text-slate-500">TOTAL BIAYA</div>
        </div>
      </section>

      {/* FORMULIR CREATE */}
      <form action={createVendor} className="border rounded bg-white p-4 space-y-3">
        <h2 className="font-semibold text-sm">Tambah Vendor Baru</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input
            name="name"
            placeholder="Nama vendor"
            required
            className="border p-2 rounded text-sm"
          />
          <select name="category" defaultValue="Lainnya" className="border p-2 rounded text-sm">
            {VENDOR_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            name="price"
            type="number"
            min={0}
            placeholder="Biaya (Rp)"
            required
            className="border p-2 rounded text-sm"
          />
          <input name="meetingDate" type="date" required className="border p-2 rounded text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input name="confirmed" type="checkbox" /> Sudah konfirmasi
        </label>
        <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded text-sm">
          Simpan Vendor
        </button>
      </form>

      {/* PENCARIAN */}
      <form action="/" method="get" className="flex gap-2">
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Cari nama vendor..."
          className="flex-1 border p-2 rounded text-sm bg-white"
        />
        <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded text-sm">
          Cari
        </button>
        {q ? (
          <Link href="/" className="px-3 py-2 text-sm underline">
            Reset
          </Link>
        ) : null}
      </form>

      {/* DAFTAR: READ, UPDATE, DELETE */}
      <section className="space-y-3">
        <h2 className="font-semibold text-sm">
          Daftar Vendor ({vendors.length}){q ? ` untuk kata kunci "${q}"` : ""}
        </h2>

        {vendors.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada vendor yang cocok.</p>
        ) : (
          vendors.map((v) => (
            <div key={v.id} className="border rounded bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="border rounded px-2 py-0.5 bg-slate-100">{v.category}</span>
                <span className={v.confirmed ? "text-green-700 font-semibold" : "text-amber-700 font-semibold"}>
                  {v.confirmed ? "Terkonfirmasi" : "Belum konfirmasi"}
                </span>
              </div>
              <p className="text-sm text-slate-600">
                {rupiah(v.price)} | Meeting: {tanggalIndo(v.meetingDate)}
              </p>

              <form action={updateVendor} className="space-y-2">
                <input type="hidden" name="id" value={v.id} />
                <div className="grid gap-2 md:grid-cols-2">
                  <input name="name" defaultValue={v.name} required className="border p-2 rounded text-sm" />
                  <select name="category" defaultValue={v.category} className="border p-2 rounded text-sm">
                    {VENDOR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    name="price"
                    type="number"
                    min={0}
                    defaultValue={v.price}
                    required
                    className="border p-2 rounded text-sm"
                  />
                  <input
                    name="meetingDate"
                    type="date"
                    defaultValue={nilaiInputTanggal(v.meetingDate)}
                    required
                    className="border p-2 rounded text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input name="confirmed" type="checkbox" defaultChecked={v.confirmed} /> Sudah konfirmasi
                </label>
                <button type="submit" className="bg-blue-600 text-white px-3 py-1 rounded text-xs">
                  Simpan Perubahan
                </button>
              </form>

              <form action={deleteVendor}>
                <input type="hidden" name="id" value={v.id} />
                <button type="submit" className="text-red-600 text-xs underline">
                  Hapus Vendor
                </button>
              </form>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
