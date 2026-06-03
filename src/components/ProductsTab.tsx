import React, { useState } from "react";
import { Product } from "../types";
import { Plus, Edit2, Trash2, Search, Tag, FileText, Check, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProductsTabProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, "id">) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
}

const DEFAULT_CATEGORIES = [
  "Süt & Kahvaltılık",
  "Temel Gıda",
  "Meyve & Sebze",
  "Et, Tavuk & Balık",
  "Atıştırmalık & Tatlı",
  "İçecekler",
  "Temizlik Ürünleri",
  "Kişisel Bakım",
  "Diğer"
];

export default function ProductsTab({
  products,
  onAddProduct,
  onEditProduct,
  onDeleteProduct
}: ProductsTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState("");
  const [useCustomCategory, setUseCustomCategory] = useState(false);
  const [note, setNote] = useState("");

  // Edit State
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editNote, setEditNote] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const finalCategory = useCustomCategory ? (customCategory.trim() || "Diğer") : category;
    onAddProduct({
      name: name.trim(),
      category: finalCategory,
      note: note.trim()
    });

    // Reset Form
    setName("");
    setNote("");
    setCustomCategory("");
    setUseCustomCategory(false);
    setIsAdding(false);
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setEditName(product.name);
    setEditCategory(product.category);
    setEditNote(product.note);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    onEditProduct({
      id,
      name: editName.trim(),
      category: editCategory,
      note: editNote.trim()
    });
    setEditingId(null);
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.note && p.note.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Search and Action Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between md3-card md3-shadow p-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4" />
          <input
            id="product-search"
            type="text"
            placeholder="Ürün ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm transition-all"
          />
        </div>
        <button
          id="btn-add-product-toggle"
          onClick={() => {
            setIsAdding(!isAdding);
            setEditingId(null);
          }}
          className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
        >
          <Plus className="w-4.5 h-4.5" />
          Yeni Ürün Ekle
        </button>
      </div>

      {/* Add Product Collapsible Panel */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form
              id="form-add-product"
              onSubmit={handleCreate}
              className="md3-card md3-shadow p-5 space-y-4"
            >
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                Yeni Ürün Kartı Tanımla
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="product-name" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Ürün Adı *
                  </label>
                  <input
                    id="product-name"
                    type="text"
                    required
                    placeholder="Süt, Yumurta, Süzme Peynir vb."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center mb-0.5">
                    <label htmlFor="product-category" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Kategori
                    </label>
                    <button
                      type="button"
                      onClick={() => setUseCustomCategory(!useCustomCategory)}
                      className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {useCustomCategory ? "Listeden Seç" : "Yeni Kategori Yaz"}
                    </button>
                  </div>
                  {useCustomCategory ? (
                    <input
                      id="product-category-custom"
                      type="text"
                      placeholder="Yeni kategori adı..."
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                  ) : (
                    <select
                      id="product-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                    >
                      {DEFAULT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="product-note" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Not / Açıklama
                </label>
                <textarea
                  id="product-note"
                  rows={2}
                  placeholder="Ürünle ilgili marka tercihi veya ambalaj özellikleri vb."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm"
                />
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
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer shadow-xs"
                >
                  Ürünü Kaydet
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
            <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {searchTerm ? "Aradığınız kriterlere uygun ürün bulunamadı." : "Henüz ürün eklememişsiniz."}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              "Yeni Ürün Ekle" butonunu kullanarak kataloğunuzu doldurmaya başlayabilirsiniz.
            </p>
          </div>
        ) : (
          filteredProducts.map((product) => {
            const isEditing = editingId === product.id;

            return (
              <motion.div
                id={`product-card-${product.id}`}
                layout
                key={product.id}
                className="md3-card md3-shadow p-5 relative flex flex-col justify-between hover:border-blue-600/50 dark:hover:border-slate-700"
              >
                {isEditing ? (
                  <div className="space-y-3 w-full">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ürünü Düzenle</h4>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-lg text-sm"
                        placeholder="Ürün Adı"
                      />
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-lg text-sm"
                      >
                        {DEFAULT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-lg text-sm"
                        placeholder="Not veya açıklama"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded-lg text-xs"
                      >
                        Vazgeç
                      </button>
                      <button
                        onClick={() => handleSaveEdit(product.id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Değişiklikleri Kaydet
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      {/* Category Badge */}
                      <div className="flex items-center gap-1.5 mb-2.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400">
                          <Tag className="w-3 h-3" />
                          {product.category}
                        </span>
                      </div>

                      {/* Product Name */}
                      <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
                        {product.name}
                      </h4>

                      {/* Note */}
                      {product.note ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/60 leading-relaxed">
                          {product.note}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-600 italic mt-1 leading-relaxed">
                          Açıklama veya not eklenmemiş.
                        </p>
                      )}
                    </div>

                    {/* Actions bar at bottom */}
                    <div className="flex justify-end gap-2 pt-4 border-t border-slate-50 dark:border-slate-800/50 mt-4">
                      <button
                        id={`btn-edit-product-${product.id}`}
                        onClick={() => startEdit(product)}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 rounded-lg transition-colors cursor-pointer"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        id={`btn-delete-product-${product.id}`}
                        onClick={() => {
                          if (confirm(`"${product.name}" isimli ürünü silmek istediğinize emin misiniz? (Bu ürüne ait tüm fiyat kayıtları da silinecektir.)`)) {
                            onDeleteProduct(product.id);
                          }
                        }}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
