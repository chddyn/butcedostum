import React, { useState } from "react";
import { Store } from "../types";
import { Plus, Edit2, Trash2, Search, Store as StoreIcon, Check, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StoresTabProps {
  stores: Store[];
  onAddStore: (store: Omit<Store, "id">) => void;
  onEditStore: (store: Store) => void;
  onDeleteStore: (id: string) => void;
}

export default function StoresTab({
  stores,
  onAddStore,
  onEditStore,
  onDeleteStore
}: StoresTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");

  // Edit State
  const [editName, setEditName] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddStore({
      name: name.trim()
    });

    setName("");
    setIsAdding(false);
  };

  const startEdit = (store: Store) => {
    setEditingId(store.id);
    setEditName(store.name);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    onEditStore({
      id,
      name: editName.trim()
    });
    setEditingId(null);
  };

  const filteredStores = stores.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Search and Action Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between md3-card md3-shadow p-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4" />
          <input
            id="store-search"
            type="text"
            placeholder="Market ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500 text-sm transition-all"
          />
        </div>
        <button
          id="btn-add-store-toggle"
          onClick={() => {
            setIsAdding(!isAdding);
            setEditingId(null);
          }}
          className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
        >
          <Plus className="w-4.5 h-4.5" />
          Yeni Market Ekle
        </button>
      </div>

      {/* Add Store Collapsible Panel */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form
              id="form-add-store"
              onSubmit={handleCreate}
              className="md3-card md3-shadow p-5 space-y-4"
            >
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base">
                Yeni Market Kaydı Yap
              </h3>
              <div className="space-y-1">
                <label htmlFor="store-name" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Market Adı *
                </label>
                <input
                  id="store-name"
                  type="text"
                  required
                  placeholder="Örn. File Market, Tarım Kredi Kooperatifi vb."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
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
                  Marketi Kaydet
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stores List Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filteredStores.length === 0 ? (
          <div className="col-span-full py-12 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
            <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {searchTerm ? "Aradığınız kriterlere uygun market bulunamadı." : "Henüz market eklememişsiniz."}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              "Yeni Market Ekle" butonuna basarak marketlerinizi kaydedebilirsiniz.
            </p>
          </div>
        ) : (
          filteredStores.map((store) => {
            const isEditing = editingId === store.id;

            return (
              <motion.div
                id={`store-card-${store.id}`}
                layout
                key={store.id}
                className="md3-card md3-shadow p-4 flex items-center justify-between hover:border-blue-600/50 dark:hover:border-slate-700"
              >
                {isEditing ? (
                  <div className="flex items-center gap-2 w-full">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-lg text-sm"
                    />
                    <button
                      onClick={() => handleSaveEdit(store.id)}
                      className="p-1 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Koru
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1 px-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs cursor-pointer"
                    >
                      İptal
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
                        <StoreIcon className="w-5 h-5" />
                      </div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {store.name}
                      </span>
                    </div>

                    <div className="flex gap-1">
                      <button
                        id={`btn-edit-store-${store.id}`}
                        onClick={() => startEdit(store)}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-emerald-600 rounded-lg transition-colors cursor-pointer"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        id={`btn-delete-store-${store.id}`}
                        onClick={() => {
                          if (confirm(`"${store.name}" marketini silmek istediğinize emin misiniz? (Bu markete ait tüm fiyat kayıtları da silinecektir.)`)) {
                            onDeleteStore(store.id);
                          }
                        }}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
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
