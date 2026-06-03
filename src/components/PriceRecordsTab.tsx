import React, { useState } from "react";
import { Product, Store, PriceRecord } from "../types";
import { Plus, Trash2, Calendar, DollarSign, Scale, Tag, Store as StoreIcon, AlertCircle, Edit2, Check, ArrowUpDown } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PriceRecordsTabProps {
  products: Product[];
  stores: Store[];
  priceRecords: PriceRecord[];
  onAddPriceRecord: (record: Omit<PriceRecord, "id">) => void;
  onEditPriceRecord: (record: PriceRecord) => void;
  onDeletePriceRecord: (id: string) => void;
}

export default function PriceRecordsTab({
  products,
  stores,
  priceRecords,
  onAddPriceRecord,
  onEditPriceRecord,
  onDeletePriceRecord
}: PriceRecordsTabProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [productId, setProductId] = useState("");
  const [storeId, setStoreId] = useState("");
  const [brand, setBrand] = useState("");
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  // Edit item states
  const [editPrice, setEditPrice] = useState("");
  const [editBrand, setEditBrand] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editDate, setEditDate] = useState("");

  // Filters
  const [filterProductId, setFilterProductId] = useState("all");
  const [filterStoreId, setFilterStoreId] = useState("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Format currency helpers
  const formatTRY = (val: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !storeId || !price) {
      alert("Lütfen Ürün, Market ve Fiyat alanlarını doldurunuz.");
      return;
    }

    const priceNum = parseFloat(price.replace(",", "."));
    if (isNaN(priceNum) || priceNum <= 0) {
      alert("Lütfen geçerli bir fiyat giriniz.");
      return;
    }

    onAddPriceRecord({
      productId,
      storeId,
      brand: brand.trim() || "Diğer",
      amount: amount.trim() || "Paket",
      price: priceNum,
      date: date || new Date().toISOString().split('T')[0]
    });

    // Reset Form
    setIsAdding(false);
    setProductId("");
    setStoreId("");
    setBrand("");
    setAmount("");
    setPrice("");
  };

  const startEdit = (record: PriceRecord) => {
    setEditingId(record.id);
    setEditPrice(record.price.toString());
    setEditBrand(record.brand);
    setEditAmount(record.amount);
    setEditDate(record.date);
  };

  const handleSaveEdit = (record: PriceRecord) => {
    const parsedPrice = parseFloat(editPrice.replace(",", "."));
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      alert("Lütfen geçerli bir fiyat giriniz.");
      return;
    }
    onEditPriceRecord({
      ...record,
      price: parsedPrice,
      brand: editBrand,
      amount: editAmount,
      date: editDate
    });
    setEditingId(null);
  };

  // Get matching names
  const getProductName = (id: string) => products.find((p) => p.id === id)?.name || "Silinmiş Ürün";
  const getProductCategory = (id: string) => products.find((p) => p.id === id)?.category || "Kategorisiz";
  const getStoreName = (id: string) => stores.find((s) => s.id === id)?.name || "Silinmiş Market";

  // Filter & sort list
  const filteredRecords = priceRecords
    .filter((r) => {
      const matchProduct = filterProductId === "all" || r.productId === filterProductId;
      const matchStore = filterStoreId === "all" || r.storeId === filterStoreId;
      return matchProduct && matchStore;
    })
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className="space-y-6">
      {/* Upper Panel controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between md3-card md3-shadow p-4">
        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
          {/* Product Filter */}
          <select
            id="filter-product"
            value={filterProductId}
            onChange={(e) => setFilterProductId(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-medium cursor-pointer"
          >
            <option value="all">Tüm Ürünler ({products.length})</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Store Filter */}
          <select
            id="filter-store"
            value={filterStoreId}
            onChange={(e) => setFilterStoreId(e.target.value)}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-medium cursor-pointer"
          >
            <option value="all">Tüm Marketler ({stores.length})</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          {/* Sort Control */}
          <button
            id="btn-sort-price"
            type="button"
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:bg-slate-150 transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            Tarih: {sortOrder === "desc" ? "En Yeni" : "En Eski"}
          </button>
        </div>

        <button
          id="btn-add-price-toggle"
          onClick={() => {
            setIsAdding(!isAdding);
            if (products.length > 0 && !productId) setProductId(products[0].id);
            if (stores.length > 0 && !storeId) setStoreId(stores[0].id);
          }}
          className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
        >
          <Plus className="w-4.5 h-4.5" />
          Yeni Fiyat Girişi Yap
        </button>
      </div>

      {/* Add Price Form Panel */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form
              id="form-add-price"
              onSubmit={handleCreate}
              className="md3-card md3-shadow p-5 space-y-4"
            >
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                Fiyat Kaydı Veri Formu
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Product Dropdown */}
                <div className="space-y-1">
                  <label htmlFor="price-product-select" className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Ürün Seçin *
                  </label>
                  {products.length === 0 ? (
                    <div className="text-xs text-rose-500 p-2 bg-rose-50 rounded-lg">
                      Lütfen önce Ürünler ekranından bir ürün ekleyin.
                    </div>
                  ) : (
                    <select
                      id="price-product-select"
                      required
                      value={productId}
                      onChange={(e) => setProductId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-sm"
                    >
                      <option value="">Lütfen seçin...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.category})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Store Dropdown */}
                <div className="space-y-1">
                  <label htmlFor="price-store-select" className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <StoreIcon className="w-3.5 h-3.5" /> Market Seçin *
                  </label>
                  {stores.length === 0 ? (
                    <div className="text-xs text-rose-500 p-2 bg-rose-50 rounded-lg">
                      Lütfen önce Marketler ekranından bir market ekleyin.
                    </div>
                  ) : (
                    <select
                      id="price-store-select"
                      required
                      value={storeId}
                      onChange={(e) => setStoreId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-sm"
                    >
                      <option value="">Lütfen seçin...</option>
                      {stores.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Marka */}
                <div className="space-y-1">
                  <label htmlFor="price-brand" className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    Marka
                  </label>
                  <input
                    id="price-brand"
                    type="text"
                    placeholder="Sütaş, Yudum, Dost vb."
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                {/* Gramaj / Miktar */}
                <div className="space-y-1">
                  <label htmlFor="price-amount" className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5" /> Miktar / Gramaj / Litre
                  </label>
                  <input
                    id="price-amount"
                    type="text"
                    placeholder="1 Litre, 500g, 30 Adet vb."
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                {/* Fiyat */}
                <div className="space-y-1">
                  <label htmlFor="price-value" className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5" /> Fiyat (TL) *
                  </label>
                  <input
                    id="price-value"
                    type="text"
                    required
                    placeholder="52.90"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                {/* Tarih */}
                <div className="space-y-1">
                  <label htmlFor="price-date" className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Kayıt Tarihi
                  </label>
                  <input
                    id="price-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-medium transition-colors cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={products.length === 0 || stores.length === 0}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                >
                  Kaydı Tamamla
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Price Records Table Section */}
      <div className="md3-card md3-shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/55 dark:bg-slate-950/20 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
            Girilen Fiyat Arşivi ({filteredRecords.length} kayıt)
          </h3>
          {(filterProductId !== "all" || filterStoreId !== "all") && (
            <button
              onClick={() => {
                setFilterProductId("all");
                setFilterStoreId("all");
              }}
              className="text-xs text-emerald-600 hover:underline cursor-pointer"
            >
              Filtreleri Temizle
            </button>
          )}
        </div>

        {filteredRecords.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center p-8">
            <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Bu kriterlere uygun kayıt bulunmuyor.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              "Yeni Fiyat Girişi Yap" diyerek yukarıdaki veri formunu kullanabilirsiniz.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-3.5">Ürün</th>
                  <th className="px-6 py-3.5">Market</th>
                  <th className="px-6 py-3.5">Marka</th>
                  <th className="px-6 py-3.5">Miktar/Ölçü</th>
                  <th className="px-6 py-3.5 text-right">Fiyat</th>
                  <th className="px-6 py-3.5">Tarih</th>
                  <th className="px-6 py-3.5 text-center">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-slate-700 dark:text-slate-300">
                {filteredRecords.map((record) => {
                  const isEditing = editingId === record.id;
                  return (
                    <tr
                      id={`price-row-${record.id}`}
                      key={record.id}
                      className="hover:bg-slate-50/20 dark:hover:bg-slate-950/10 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {getProductName(record.productId)}
                        </div>
                        <div className="text-xs text-slate-400 dark:text-slate-500">
                          {getProductCategory(record.productId)}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {getStoreName(record.storeId)}
                      </td>
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editBrand}
                            onChange={(e) => setEditBrand(e.target.value)}
                            className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-sm w-24 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                          />
                        ) : (
                          <span className="text-slate-600 dark:text-slate-400">{record.brand}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-sm w-24 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                          />
                        ) : (
                          <span className="text-slate-600 dark:text-slate-400">{record.amount}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-sm w-16 text-right bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                          />
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400">{formatTRY(record.price)}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            className="px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-sm bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                          />
                        ) : (
                          <span>{record.date}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleSaveEdit(record)}
                                className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-md"
                                title="Onayla"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                                title="İptal"
                              >
                                <Trash2 className="w-4 h-4 text-rose-500" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                id={`btn-edit-price-${record.id}`}
                                onClick={() => startEdit(record)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-emerald-600 rounded-lg transition-colors cursor-pointer"
                                title="Hızlı Düzenle"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                id={`btn-delete-price-${record.id}`}
                                onClick={() => {
                                  if (confirm("Bu fiyat kaydını kalıcı olarak silmek istediğinize emin misiniz?")) {
                                    onDeletePriceRecord(record.id);
                                  }
                                }}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                                title="Uçur"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
