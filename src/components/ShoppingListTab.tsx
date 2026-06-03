import React, { useState } from "react";
import { Product, Store, ShoppingItem, ShoppingTrip, TripPriceRecord } from "../types";
import { 
  Square, ShoppingCart, Play, 
  CheckCircle2, AlertCircle, Plus, Trash2, History, 
  Calendar, ArrowLeft, Check, Undo, DollarSign, Store as StoreIcon, Tag,
  Scale, Calculator, ArrowRight, Star, ClipboardList, RefreshCw, Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ShoppingListTabProps {
  products: Product[];
  stores: Store[];
  shoppingList: ShoppingItem[];
  onToggleShoppingItem: (productId: string) => void;
  onClearShoppingList: () => void;
  onCheckAll: () => void;
  onGoToCalculate: () => void;
  
  // Custom multi-trip additions
  shoppingTrips?: ShoppingTrip[];
  onAddShoppingTrip?: (tripData: Omit<ShoppingTrip, "id" | "createdAt" | "isCompleted">) => void;
  onToggleTripItemBought?: (tripId: string, productId: string) => void;
  onToggleAllTripItems?: (tripId: string, markAllBought: boolean) => void;
  onCompleteShoppingTrip?: (tripId: string, isCompleted: boolean) => void;
  onDeleteShoppingTrip?: (tripId: string) => void;
  onLoadTripToCalculator?: (tripId: string) => void;

  // Local-pricing actions specifically requested
  onAddTripPriceRecord?: (tripId: string, productId: string, record: { storeId: string; brand: string; amount: string; price: number }) => void;
  onDeleteTripPriceRecord?: (tripId: string, productId: string, recordId: string) => void;
}

export default function ShoppingListTab({
  products,
  stores = [],
  shoppingList,
  onToggleShoppingItem,
  onClearShoppingList,
  onCheckAll,
  onGoToCalculate,
  
  shoppingTrips = [],
  onAddShoppingTrip,
  onToggleTripItemBought,
  onToggleAllTripItems,
  onCompleteShoppingTrip,
  onDeleteShoppingTrip,
  onLoadTripToCalculator,
  onAddTripPriceRecord,
  onDeleteTripPriceRecord
}: ShoppingListTabProps) {
  // Navigation inside the tab
  const [subTab, setSubTab] = useState<"plans" | "quick-list">("plans");
  
  // Search and creation states
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isCreating, setIsCreating] = useState(false);
  
  // Creation form states
  const [newTripTitle, setNewTripTitle] = useState("");
  const [newTripPeriod, setNewTripPeriod] = useState<"weekly" | "monthly" | "onetime">("weekly");
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(new Set());

  // Active active trip viewport
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);

  // Price Entry Modal States
  const [pricingProdId, setPricingProdId] = useState<string | null>(null);
  const [priceFormStoreId, setPriceFormStoreId] = useState("");
  const [customStoreText, setCustomStoreText] = useState("");
  const [priceFormBrand, setPriceFormBrand] = useState("");
  const [priceFormAmount, setPriceFormAmount] = useState("");
  const [priceFormPrice, setPriceFormPrice] = useState("");

  // Live Optimizer breakdown toggle
  const [showLocalOptimizer, setShowLocalOptimizer] = useState(false);

  // Get categories for filters
  const categories = Array.from(new Set(products.map((p) => p.category)));

  const formatTRY = (val: number) => {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(val);
  };

  // Filter products for catalog search/check
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const isChecked = (productId: string) => {
    return shoppingList.find((item) => item.productId === productId)?.isChecked ?? false;
  };

  const selectedCount = shoppingList.filter((item) => item.isChecked).length;

  // Active viewing trip details
  const activeTrip = shoppingTrips.find(t => t.id === selectedTripId);

  // Form product selection toggle
  const handleFormProductToggle = (productId: string) => {
    const updated = new Set(selectedProductIds);
    if (updated.has(productId)) {
      updated.delete(productId);
    } else {
      updated.add(productId);
    }
    setSelectedProductIds(updated);
  };

  // Submit new trip
  const handleCreateTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTripTitle.trim()) {
      alert("Lütfen listenize açıklayıcı bir ad verin.");
      return;
    }
    if (selectedProductIds.size === 0) {
      alert("Lütfen listenize en az bir ürün işaretleyin.");
      return;
    }

    if (onAddShoppingTrip) {
      const items = Array.from(selectedProductIds).map(id => ({
        productId: id as string,
        isBought: false,
        priceRecords: []
      }));

      onAddShoppingTrip({
        title: newTripTitle,
        period: newTripPeriod,
        items
      });
    }

    // Reset Form
    setNewTripTitle("");
    setNewTripPeriod("weekly");
    setSelectedProductIds(new Set());
    setIsCreating(false);
  };

  // Select/Deselect all products under form creation
  const handleFormSelectAll = () => {
    if (selectedProductIds.size === products.length) {
      setSelectedProductIds(new Set());
    } else {
      setSelectedProductIds(new Set(products.map(p => p.id)));
    }
  };

  // Pricing entry submit
  const handlePriceEntrySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrip || !pricingProdId) return;

    let finalStoreId = priceFormStoreId;
    
    // If user typed a custom store
    if (priceFormStoreId === "custom" && customStoreText.trim() !== "") {
      finalStoreId = customStoreText.trim();
    }

    if (!finalStoreId) {
      alert("Lütfen bir market seçin veya özel market ismi girin.");
      return;
    }

    const priceNum = parseFloat(priceFormPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert("Lütfen geçerli pozitif bir tutar girin.");
      return;
    }

    if (onAddTripPriceRecord) {
      onAddTripPriceRecord(activeTrip.id, pricingProdId, {
        storeId: finalStoreId,
        brand: priceFormBrand.trim() || "-",
        amount: priceFormAmount.trim() || "1 Adet",
        price: priceNum
      });
    }

    // Reset Form fields, leave modal open to add more or close it
    setPriceFormBrand("");
    setPriceFormAmount("");
    setPriceFormPrice("");
    setCustomStoreText("");
  };

  // Helpers to resolve store name
  const getStoreName = (id: string) => {
    const s = stores.find(store => store.id === id);
    return s ? s.name : id; // fallbacks to ID if it's custom text
  };

  // --- LOCAL COMPARATIVE CALCULATOR (TRIP-BASED) ---
  // Calculates live results based entirely on the active trip's item.priceRecords
  const computeTripOptimization = () => {
    if (!activeTrip) return { cheapestBasket: [], partial: false, totalCheapest: 0, totalSaved: 0, storeSplitted: {} };

    const cheapestBasket: {
      productId: string;
      productName: string;
      category: string;
      cheapestRecord: TripPriceRecord | null;
      allRecords: TripPriceRecord[];
    }[] = [];

    let totalCheapest = 0;
    let totalSaved = 0;
    let isPartial = false;

    activeTrip.items.forEach((item) => {
      const prod = products.find(p => p.id === item.productId);
      if (!prod) return;

      const records = item.priceRecords || [];
      if (records.length === 0) {
        cheapestBasket.push({
          productId: item.productId,
          productName: prod.name,
          category: prod.category,
          cheapestRecord: null,
          allRecords: []
        });
        isPartial = true;
      } else {
        // Find minimum price record
        const minRecord = records.reduce((prev, curr) => (prev.price < curr.price ? prev : curr), records[0]);
        // Find maximum price record (to estimate potential savings)
        const maxRecord = records.reduce((prev, curr) => (prev.price > curr.price ? prev : curr), records[0]);

        cheapestBasket.push({
          productId: item.productId,
          productName: prod.name,
          category: prod.category,
          cheapestRecord: minRecord,
          allRecords: records
        });

        totalCheapest += minRecord.price;
        totalSaved += (maxRecord.price - minRecord.price);
      }
    });

    // Group items by market location
    const storeSplitted: { [storeName: string]: typeof cheapestBasket } = {};
    cheapestBasket.forEach((item) => {
      if (item.cheapestRecord) {
        const storeName = getStoreName(item.cheapestRecord.storeId);
        if (!storeSplitted[storeName]) {
          storeSplitted[storeName] = [];
        }
        storeSplitted[storeName].push(item);
      } else {
        const fallbackKey = "Fiyat Kontrolü Yapılmadı";
        if (!storeSplitted[fallbackKey]) {
          storeSplitted[fallbackKey] = [];
        }
        storeSplitted[fallbackKey].push(item);
      }
    });

    return {
      cheapestBasket,
      isPartial,
      totalCheapest,
      totalSaved,
      storeSplitted
    };
  };

  const localStats = computeTripOptimization();

  return (
    <div className="space-y-6">
      {/* Dynamic Header Tab switcher */}
      <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl w-full sm:w-max border border-slate-200/50 dark:border-slate-800">
        <button
          onClick={() => { setSubTab("plans"); setSelectedTripId(null); setShowLocalOptimizer(false); }}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            subTab === "plans"
              ? "bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-3xs"
              : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          Planlı Alışveriş Listeleri
          {shoppingTrips.filter(t => !t.isCompleted).length > 0 && (
            <span className="ml-1.5 px-2 py-0.5 bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 rounded-full text-[10px] font-black">
              {shoppingTrips.filter(t => !t.isCompleted).length}
            </span>
          )}
        </button>
        <button
          onClick={() => { setSubTab("quick-list"); setSelectedTripId(null); setShowLocalOptimizer(false); }}
          className={`flex-1 sm:flex-none px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            subTab === "quick-list"
              ? "bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 shadow-3xs"
              : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          Hızlı Kıyaslama Havuzu
          {selectedCount > 0 && (
            <span className="ml-1.5 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-full text-[10px] font-black">
              {selectedCount}
            </span>
          )}
        </button>
      </div>

      {subTab === "plans" ? (
        // ------------------------- SCHEDULED MULTI-LIST TAB -------------------------
        <div className="space-y-6">
          {activeTrip ? (
            // Immersive view of a single selected list trip (shopping mode)
            <div className="space-y-6">
              {/* Back to lists panel */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  onClick={() => { setSelectedTripId(null); setShowLocalOptimizer(false); }}
                  className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-amber-400 transition-colors w-max cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Alışveriş Listelerime Dön
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowLocalOptimizer(!showLocalOptimizer)}
                    className={`px-4.5 py-2.5 font-bold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-3xs ${
                      showLocalOptimizer 
                        ? "bg-slate-800 dark:bg-slate-700 text-white" 
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    <Calculator className="w-4 h-4" />
                    {showLocalOptimizer ? "Sepet Checklist Görünümüne Geç" : "Mevcut Fiyatlarla Rota Analizi"}
                  </button>
                  {!activeTrip.isCompleted ? (
                    <button
                      onClick={() => {
                        if (confirm("Bu listedeki alışveriş tamamlandı mı? Tamamlandı olarak işaretleyerek geçmiş arşivine kaydedebilirsiniz.") && onCompleteShoppingTrip) {
                          onCompleteShoppingTrip(activeTrip.id, true);
                          setSelectedTripId(null);
                          setShowLocalOptimizer(false);
                        }
                      }}
                      className="px-4.5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-3xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Alışverişi Bitir & Arşivle
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (onCompleteShoppingTrip) {
                          onCompleteShoppingTrip(activeTrip.id, false);
                        }
                      }}
                      className="px-4.5 py-2.5 bg-amber-50 border border-amber-200 text-amber-700 font-bold text-xs rounded-xl hover:bg-amber-100 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-400 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Undo className="w-3.5 h-3.5" />
                      Aktif Duruma Geri Al
                    </button>
                  )}
                </div>
              </div>

              {/* Banner detail card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md3-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                      activeTrip.period === "weekly"
                        ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400"
                        : activeTrip.period === "monthly"
                        ? "bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-400"
                        : "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400"
                    }`}>
                      {activeTrip.period === "weekly" ? "Haftalık Liste Planı" : activeTrip.period === "monthly" ? "Aylık Liste Planı" : "Özel Liste Planı"}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium font-mono">Tarih: {activeTrip.createdAt}</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-2 font-sans tracking-tight">
                    {activeTrip.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 lines-spaced">
                    🔍 Bu listede fiyat kayıtları <strong>tamamen baştan</strong> yapılır, başka listeleri etkilemez. 
                    Aşağıdaki ürünlerin üzerine tıklayarak o an gezdiğiniz <strong>farklı marketlerdeki</strong> fiyatlarını girin.
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-5 py-4 rounded-xl text-center md:min-w-[150px]">
                  <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Alınan Ürünler</div>
                  <div className="text-xl font-black text-blue-700 dark:text-blue-400 mt-1.5">
                    {activeTrip.items.filter(i => i.isBought).length} / {activeTrip.items.length}
                  </div>
                  <div className="w-24 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2 mx-auto overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-300" 
                      style={{ width: `${(activeTrip.items.filter(i => i.isBought).length / activeTrip.items.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* LIVE OPTIMIZER RENDERING (Calculated directly from local, non-persistent trip data) */}
              {showLocalOptimizer ? (
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="stat-card p-5 rounded-2xl md3-shadow flex flex-col justify-between h-28">
                      <div>
                        <p className="text-blue-100/90 text-[10px] uppercase font-bold tracking-wider">OPTIZE TOPLAM TUTAR</p>
                        <h3 className="text-2xl font-black mt-1 text-white">{formatTRY(localStats.totalCheapest)}</h3>
                      </div>
                      <p className="text-[9.5px] opacity-80 leading-snug">Girilen en hesaplı market alternatifleri toplamı.</p>
                    </div>

                    <div className="savings-card p-5 rounded-2xl md3-shadow flex flex-col justify-between h-28">
                      <div>
                        <p className="text-emerald-100/90 text-[10px] uppercase font-bold tracking-wider">TASARRUF TUTARINIZ</p>
                        <h3 className="text-2xl font-black mt-1 text-white">{formatTRY(localStats.totalSaved)}</h3>
                      </div>
                      <p className="text-[9.5px] opacity-80 leading-snug">En pahalı market tercihlerine göre sağladığınız avantaj.</p>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl md3-shadow flex flex-col justify-between h-28">
                      <div>
                        <p className="text-slate-400 dark:text-slate-500 text-[10px] uppercase font-bold tracking-wider">VERİ HAZIRLIĞI</p>
                        <h3 className="text-xl font-bold mt-1 text-slate-800 dark:text-slate-100 font-mono">
                          {activeTrip.items.filter(i => (i.priceRecords || []).length > 0).length} / {activeTrip.items.length} Ürün fiyatlandı
                        </h3>
                      </div>
                      <div className="text-[9.5px] text-slate-400">
                        {localStats.isPartial ? (
                          <span className="text-amber-500 font-bold">🔍 Bazı ürünlerde henüz fiyat kaydı yok!</span>
                        ) : (
                          <span className="text-emerald-600 font-bold">✓ Listedeki tüm ürünlere fiyat girildi.</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Market splitting results */}
                  <div className="space-y-4">
                    <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200 flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-emerald-600 rounded-xs"></span>
                      Marketlere Göre Bölünmüş Alışveriş Plânı
                    </h4>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {Object.keys(localStats.storeSplitted).map((storeName, index) => {
                        const itemsForStore = localStats.storeSplitted[storeName];
                        const sumForStore = itemsForStore.reduce((acc, current) => acc + (current.cheapestRecord?.price || 0), 0);
                        const isNoFiyat = storeName === "Fiyat Kontrolü Yapılmadı";
                        
                        return (
                          <div 
                            key={index} 
                            className={`p-5 rounded-2xl border md3-card md3-shadow space-y-3 ${
                              isNoFiyat ? "border-amber-200 bg-amber-50/5 dark:border-amber-900/40" : "border-slate-200 bg-white"
                            }`}
                          >
                            <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 dark:border-slate-800/60">
                              <span className="font-extrabold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                <StoreIcon className={`w-4 h-4 ${isNoFiyat ? "text-amber-500" : "text-blue-600"}`} />
                                {storeName}
                              </span>
                              {!isNoFiyat && (
                                <span className="text-xs bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-black px-2 py-0.5 rounded-md">
                                  {formatTRY(sumForStore)} Toplam
                                </span>
                              )}
                            </div>

                            <div className="space-y-2">
                              {itemsForStore.map((it, idx) => (
                                <div key={idx} className="flex justify-between items-center text-xs py-1">
                                  <div>
                                    <span className="text-slate-700 dark:text-slate-300 font-semibold">{it.productName}</span>
                                    {it.cheapestRecord && (
                                      <span className="block text-[10px] text-slate-400">
                                        Marka: {it.cheapestRecord.brand} | Paket: {it.cheapestRecord.amount}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    {it.cheapestRecord ? (
                                      <span className="font-bold text-slate-800 dark:text-slate-200">
                                        {formatTRY(it.cheapestRecord.price)}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 px-2 py-0.5 rounded font-black">
                                        Fiyat Girilmedi
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                // NORMAL CHECKLIST WITH LOCAL PRICING TRIGGER
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
                    <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200">
                      Listedeki Ürünler ({activeTrip.items.length} Kalem)
                    </h4>
                    <div className="flex gap-2.5">
                      <button
                        onClick={() => {
                          if (onToggleAllTripItems) onToggleAllTripItems(activeTrip.id, true);
                        }}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-bold"
                      >
                        Hepsini Alındı Sürükle
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        onClick={() => {
                          if (onToggleAllTripItems) onToggleAllTripItems(activeTrip.id, false);
                        }}
                        className="text-[11px] text-slate-500 dark:text-slate-400 hover:underline font-bold"
                      >
                        Hepsini Temizle
                      </button>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 italic">
                    💡 İpucu: Ürün kartlarının içine tıklayarak o ürüne ait fırın/market fiyat arşivlerini detaylandırın; dilediğiniz kadar alternatif mağaza fiyatı ekleyebilirsiniz.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeTrip.items.map((item) => {
                      const product = products.find(p => p.id === item.productId);
                      if (!product) return null;
                      const hasPrices = (item.priceRecords || []).length > 0;
                      return (
                        <div
                          key={item.productId}
                          className={`p-4 md3-card md3-shadow flex flex-col justify-between cursor-pointer transition-all hover:border-blue-600/60 relative ${
                            item.isBought
                              ? "bg-slate-50/50 dark:bg-slate-950/20 opacity-70 border-slate-300 dark:border-slate-800"
                              : "bg-white dark:bg-slate-900 border-slate-200"
                          }`}
                          onClick={() => setPricingProdId(product.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3">
                              <div 
                                className={`p-1 mt-0.5 rounded-lg transition-colors cursor-pointer`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onToggleTripItemBought) {
                                    onToggleTripItemBought(activeTrip.id, item.productId);
                                  }
                                }}
                              >
                                {item.isBought ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-50 dark:fill-emerald-950" />
                                ) : (
                                  <div className="w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded-sm" />
                                )}
                              </div>
                              <div>
                                <span className={`font-bold transition-all text-sm block ${
                                  item.isBought ? "text-slate-400 line-through" : "text-slate-800 dark:text-slate-200"
                                }`}>
                                  {product.name}
                                </span>
                                <span className="block text-[9px] uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-0.5">
                                  {product.category}
                                </span>
                              </div>
                            </div>

                            {/* Circular badge for entered local prices for this product */}
                            <div className="text-right">
                              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                                hasPrices 
                                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400" 
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                              }`}>
                                <DollarSign className="w-3 h-3" />
                                {hasPrices ? `${item.priceRecords.length} fiyat` : "Fiyatsız"}
                              </span>
                            </div>
                          </div>

                          {/* Render preview of recorded prices inside the card */}
                          {hasPrices && (
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/50 space-y-1 bg-slate-50/50 dark:bg-slate-950/20 p-2 rounded-lg">
                              <p className="text-[9px] uppercase font-black tracking-wider text-slate-400 mb-1.5">Girilen Market Fiyatları:</p>
                              {item.priceRecords.map((rec) => (
                                <div key={rec.id} className="flex justify-between items-center text-[11px] text-slate-600 dark:text-slate-400">
                                  <span className="truncate max-w-[120px] font-medium" title={getStoreName(rec.storeId)}>
                                    • {getStoreName(rec.storeId)} ({rec.brand})
                                  </span>
                                  <span className="font-bold text-slate-800 dark:text-slate-200">{formatTRY(rec.price)}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Quick Add button overlay */}
                          <div className="mt-3.5 flex justify-end">
                            <span 
                              className="text-[11px] font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 flex items-center gap-1 cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPricingProdId(product.id);
                              }}
                            >
                              <Plus className="w-3 h-3" />
                              Fiyat Ekle / Gör ({item.priceRecords?.length || 0})
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* IMMERSIVE COMPACT PRICE ENTRY DIALOG / DRAWER FOR SELECTED PRODUCT */}
              {pricingProdId && activeTrip && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-xs">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md md3-shadow border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]"
                  >
                    {/* Header */}
                    <div className="p-4 px-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-black text-slate-400">Bu Listede Mukayese Yapılan Ürün:</span>
                        <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                          {products.find(p => p.id === pricingProdId)?.name}
                        </h4>
                      </div>
                      <button
                        onClick={() => {
                          setPricingProdId(null);
                          setPriceFormStoreId("");
                          setCustomStoreText("");
                        }}
                        className="p-1 px-2.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 transition-all font-bold cursor-pointer"
                      >
                        Kapat
                      </button>
                    </div>

                    <div className="p-5 overflow-y-auto space-y-4 flex-1">
                      {/* Form to add a price */}
                      <form onSubmit={handlePriceEntrySubmit} className="space-y-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                        <p className="font-bold text-slate-700 dark:text-slate-300 text-sm flex items-center gap-1.5 mb-1">
                          <Plus className="w-4 h-4 text-emerald-600" />
                          Alternatif Market Fiyatı Kaydet
                        </p>

                        <div className="grid grid-cols-2 gap-3">
                          {/* Store selection registry option */}
                          <div className="space-y-1 col-span-2">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Market / Mağaza Seçimi</label>
                            <select
                              value={priceFormStoreId}
                              required
                              onChange={(e) => setPriceFormStoreId(e.target.value)}
                              className="w-full px-3 py-2 border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl font-bold cursor-pointer"
                            >
                              <option value="">-- Market Seçin --</option>
                              {stores.map((st) => (
                                <option key={st.id} value={st.id}>
                                  🏢 {st.name} (Kayıtlı)
                                </option>
                              ))}
                              <option value="custom">✍️ Özel / Listede Olmayan...</option>
                            </select>
                          </div>

                          {/* Custom Text input if custom selected */}
                          {priceFormStoreId === "custom" && (
                            <div className="space-y-1 col-span-2 animate-fade-in">
                              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Özel Market İsmi Yazın</label>
                              <input
                                type="text"
                                required
                                value={customStoreText}
                                onChange={(e) => setCustomStoreText(e.target.value)}
                                placeholder="Örn: Yerel Manav, Bakkal vs."
                                className="w-full px-3 py-1.5 border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl"
                              />
                            </div>
                          )}

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Markası (Örn: Dost, Sütaş)</label>
                            <input
                              type="text"
                              required
                              value={priceFormBrand}
                              onChange={(e) => setPriceFormBrand(e.target.value)}
                              placeholder="Firma/Marka adı"
                              className="w-full px-3 py-1.5 border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Gramaj/Ölçü (Örn: 1L, 500g)</label>
                            <input
                              type="text"
                              required
                              value={priceFormAmount}
                              onChange={(e) => setPriceFormAmount(e.target.value)}
                              placeholder="Seçilen paket hacmi"
                              className="w-full px-3 py-1.5 border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl"
                            />
                          </div>

                          <div className="space-y-1 col-span-2">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">Birim Fiyatı (TRY ₺)</label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 font-bold">₺</span>
                              <input
                                type="number"
                                step="any"
                                required
                                value={priceFormPrice}
                                onChange={(e) => setPriceFormPrice(e.target.value)}
                                placeholder="0.00"
                                className="w-full pl-7 pr-3 py-1.5 border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 rounded-xl font-bold text-slate-800 dark:text-slate-200"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          <button
                            type="submit"
                            className="px-4.5 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors shadow-xs"
                          >
                            Market Fiyatını Listeye Ekle
                          </button>
                        </div>
                      </form>

                      {/* List of existing prices entered in this trip for this item */}
                      <div className="space-y-2">
                        <p className="font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wide">
                          Kayıtlı Alışveriş Alternatifleri
                        </p>
                        
                        {(() => {
                          const item = activeTrip.items.find(i => i.productId === pricingProdId);
                          const records = item?.priceRecords || [];

                          if (records.length === 0) {
                            return (
                              <div className="text-center py-6 text-slate-400 bg-slate-50 dark:bg-slate-950 rounded-xl">
                                Bu liste için henüz fırın/market fiyat alternatifi girilmemiş. Üstteki formu doldurarak mukayese etmeye başlayın.
                              </div>
                            );
                          }

                          return (
                            <div className="space-y-2">
                              {records.map((rec) => (
                                <div 
                                  key={rec.id} 
                                  className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/20 rounded-xl"
                                >
                                  <div>
                                    <div className="font-bold text-slate-800 dark:text-slate-200">
                                      🏢 {getStoreName(rec.storeId)}
                                    </div>
                                    <div className="text-[10px] text-slate-450 dark:text-slate-500">
                                      Marka: {rec.brand} | Paket: {rec.amount}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-black text-sm text-slate-800 dark:text-slate-100">
                                      {formatTRY(rec.price)}
                                    </span>
                                    <button
                                      onClick={() => {
                                        if (onDeleteTripPriceRecord && pricingProdId) {
                                          onDeleteTripPriceRecord(activeTrip.id, pricingProdId, rec.id);
                                        }
                                      }}
                                      className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded-lg transition-colors"
                                      title="Sil"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          ) : (
            // General List management home view
            <div className="space-y-6">
              {/* Top actions block */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                    Dönemsel Alışveriş Listeleri Planlayıcı
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Haftalık veya aylık alışverişlerinizi önceden planlayın, markete çıktığınızda fiyatları baştan girerek karşılaştırın.
                  </p>
                </div>
                {!isCreating && (
                  <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    Yeni Liste Planla
                  </button>
                )}
              </div>

              {/* Form card when isCreating is true */}
              {isCreating && (
                <motion.form
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onSubmit={handleCreateTripSubmit}
                  className="md3-card md3-shadow p-5 bg-white dark:bg-slate-900 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">Yeni Alışveriş Listesi Tanımla</h4>
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-amber-500"
                    >
                      İptal Et
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* List name */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Liste Adı</label>
                      <input
                        type="text"
                        required
                        placeholder="Örn: Haftalık Manav, Aylık Mutfak"
                        value={newTripTitle}
                        onChange={(e) => setNewTripTitle(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl text-xs focus:outline-hidden"
                      />
                    </div>

                    {/* Period frequency */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Dönem Sıklığı</label>
                      <select
                        value={newTripPeriod}
                        onChange={(e) => setNewTripPeriod(e.target.value as any)}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        <option value="weekly">📆 Haftalık Hazırlanır</option>
                        <option value="monthly">📅 Aylık Hazırlanır</option>
                        <option value="onetime">🛍️ Tek Seferlik / Genel</option>
                      </select>
                    </div>

                    {/* Quick helper indicator */}
                    <div className="flex items-center">
                      <p className="text-[11px] leading-relaxed text-slate-400 italic">
                        * Listeyi telefona sürekli olarak kayıt eder. Sık kullanılan şablonlar olarak tekrar tekrar doldurabilirsiniz.
                      </p>
                    </div>
                  </div>

                  {/* Product selector picker layout */}
                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-[11px] font-black text-slate-600 dark:text-slate-400 uppercase">
                        Hangi Ürünleri Ekleyeceksiniz? ({selectedProductIds.size} ürün seçildi)
                      </span>
                      <button
                        type="button"
                        onClick={handleFormSelectAll}
                        className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-bold"
                      >
                        {selectedProductIds.size === products.length ? "Seçimleri Temizle" : "Tüm Sistem Ürünlerini Ekle"}
                      </button>
                    </div>

                    {products.length === 0 ? (
                      <div className="text-center py-4 bg-slate-50 dark:bg-slate-950 text-slate-400 rounded-xl text-xs">
                        Önce sisteme ürün eklemelisiniz.
                      </div>
                    ) : (
                      <div className="max-h-52 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50 dark:bg-slate-950 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                        {products.map((p) => {
                          const isSel = selectedProductIds.has(p.id);
                          return (
                            <div
                              key={p.id}
                              onClick={() => handleFormProductToggle(p.id)}
                              className={`p-2 rounded-lg border text-xs font-semibold flex items-center gap-2 select-none cursor-pointer transition-all ${
                                isSel
                                  ? "bg-blue-50/50 dark:bg-blue-950/20 border-blue-500 text-blue-700 dark:text-blue-300"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                              }`}
                            >
                              <div className={`p-0.5 rounded ${isSel ? "text-blue-600" : "text-slate-300"}`}>
                                {isSel ? <CheckCircle2 className="w-4 h-4 fill-blue-55" /> : <div className="w-4 h-4 border-2 border-slate-300 rounded-sm" />}
                              </div>
                              <div className="truncate">
                                <div>{p.name}</div>
                                <div className="text-[9px] text-slate-400 lowercase font-normal">{p.category}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Submit actions */}
                  <div className="flex justify-end gap-2 text-xs font-bold pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl font-bold cursor-pointer"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 cursor-pointer font-bold"
                    >
                      Alışveriş Listesini Oluştur
                    </button>
                  </div>
                </motion.form>
              )}

              {/* Active list grid view */}
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <span className="w-1.5 h-4 bg-blue-600 rounded-xs"></span>
                  Gezilip Doldurulmaya Hazır Aktif Alışveriş Planları ({shoppingTrips.filter(t => !t.isCompleted).length})
                </h4>

                {shoppingTrips.filter(t => !t.isCompleted).length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 md3-shadow">
                    <ShoppingCart className="w-8 h-8 text-slate-300 dark:text-slate-700 mb-2.5" />
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Aktif bir listelenmiş planınız yok.</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Sağ üstteki "Yeni Liste Planla" butonuna basarak haftalık veya aylık bir alışveriş listesi taslağı belirleyebilirsiniz!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {shoppingTrips.filter(t => !t.isCompleted).map((trip) => {
                      const completedCount = trip.items.filter(i => i.isBought).length;
                      const hasItems = trip.items.length > 0;
                      const percent = hasItems ? Math.round((completedCount / trip.items.length) * 100) : 0;
                      return (
                        <div
                          key={trip.id}
                          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 md3-card md3-shadow p-5 flex flex-col justify-between h-44 relative group hover:border-blue-600 transition-all cursor-pointer"
                          onClick={() => setSelectedTripId(trip.id)}
                        >
                          <div>
                            <div className="flex items-center justify-between pb-1">
                              <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                                trip.period === "weekly"
                                  ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400"
                                  : trip.period === "monthly"
                                  ? "bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-400"
                                  : "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400"
                              }`}>
                                {trip.period === "weekly" ? "Haftalık Sıklık" : trip.period === "monthly" ? "Aylık Sıklık" : "Özel / Tekrar"}
                              </span>
                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => {
                                    if (confirm("Bu listeyi ve içine girdiğiniz özel fiyat kayıtlarını tamamen silmek istiyor musunuz?") && onDeleteShoppingTrip) {
                                      onDeleteShoppingTrip(trip.id);
                                    }
                                  }}
                                  className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg text-rose-600 transition-colors"
                                  title="Sil"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <h5 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate mt-1.5">
                              {trip.title}
                            </h5>
                            <p className="text-[10px] text-slate-400 mt-1 font-mono">Tarih: {trip.createdAt}</p>
                          </div>

                          <div className="mt-4">
                            <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mb-1">
                              <span>İlerleme (Alındı)</span>
                              <span>{completedCount} / {trip.items.length} ({percent}%)</span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-blue-600 h-full transition-all" 
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Shopping Trip archive (past shopping sessions) */}
              <div className="space-y-4 pt-4 border-t border-slate-150 dark:border-slate-800/80">
                <h4 className="font-bold text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <History className="w-4 h-4 text-slate-400" />
                  Geçmişte Tamamlanan Alışveriş Listeleriniz (Arşiv)
                </h4>

                {shoppingTrips.filter(t => t.isCompleted).length === 0 ? (
                  <p className="text-xs text-slate-400 italic">Henüz geçmişte tamamladığınız bir alışveriş listesi bulunmuyor.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {shoppingTrips.filter(t => t.isCompleted).map((trip) => {
                      return (
                        <div
                          key={trip.id}
                          className="bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850 p-4 rounded-xl flex flex-col justify-between h-36 relative hover:border-slate-450 transition-all cursor-pointer"
                          onClick={() => setSelectedTripId(trip.id)}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-wide">
                                Tamamlandı ✓
                              </span>
                              <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => {
                                    if (confirm("Bu tarihi arşiv kaydını kalıcı olarak silmek istediğinizden emin misiniz?") && onDeleteShoppingTrip) {
                                      onDeleteShoppingTrip(trip.id);
                                    }
                                  }}
                                  className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-rose-500 rounded"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <h5 className="font-bold text-xs text-slate-600 dark:text-slate-350 truncate mt-1.5 line-through">
                              {trip.title}
                            </h5>
                            <span className="text-[9px] text-slate-400 block mt-0.5">{trip.createdAt}</span>
                          </div>

                          <div className="mt-3 flex items-center justify-between text-[10px] text-slate-40/80">
                            <span>{trip.items.length} Ürün Alındı</span>
                            <span className="text-emerald-600 font-bold">Tamamlandı ✓</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        // ------------------------- ORIGINAL QUICK BASKET TAB -------------------------
        <div className="space-y-6">
          {/* Informative Stats Card */}
          <div className="savings-card p-5 rounded-2xl md3-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-2xl">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">Modüler Fiyat Karşılaştırma Sepeti</h3>
                <p className="text-xs text-emerald-100 mt-1 max-w-md">
                  Önceden eklenen ürünlerden hangilerini hesaplamak istediğinizi tek adımda işaretleyin. 
                  Dönemsel plansız, hızlı mukayeseler için bu alanı kullanabilirsiniz.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-end md:self-center">
              <div className="text-right mr-3">
                <div className="text-xs text-emerald-200">Kıyaslanan Ürün</div>
                <div className="text-2xl font-black">{selectedCount} <span className="text-sm font-normal text-emerald-100">/ {products.length}</span></div>
              </div>
              {selectedCount > 0 && (
                <button
                  id="btn-nav-calculate-directly"
                  onClick={onGoToCalculate}
                  className="px-5 py-2.5 bg-white text-emerald-700 font-bold text-sm rounded-xl hover:bg-emerald-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs animate-pulse"
                >
                  <Play className="w-4 h-4 fill-emerald-700" />
                  Kıyaslamayı Hesapla
                </button>
              )}
            </div>
          </div>

          {/* Action panel with quick searches/filters */}
          <div className="flex flex-col sm:flex-row gap-3 md3-card md3-shadow p-4">
            <input
              id="shopping-search"
              type="text"
              placeholder="Listelemek istediğiniz ürünü yazın..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl text-sm focus:outline-hidden"
            />

            <select
              id="shopping-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
            >
              <option value="all">Tüm Kategoriler</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                id="btn-shopping-check-all"
                onClick={onCheckAll}
                className="flex-1 sm:flex-none px-3.5 py-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-slate-300 text-slate-600 rounded-xl text-xs font-medium cursor-pointer font-bold"
              >
                Hepsini Seç
              </button>
              <button
                id="btn-shopping-clear"
                onClick={onClearShoppingList}
                className="flex-1 sm:flex-none px-3.5 py-2 border border-rose-250 dark:border-rose-950/40 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded-xl text-xs font-medium cursor-pointer font-bold"
              >
                Tümünü Kaldır
              </button>
            </div>
          </div>

          {/* Products Check Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
              <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-3" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Arama kriterine uygun ürün bulunamadı.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Lütfen "Ürünler" sekmesinden yeni ürünler eklediğinize emin olun.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredProducts.map((product) => {
                const checked = isChecked(product.id);
                return (
                  <motion.div
                    id={`shopping-item-${product.id}`}
                    whileHover={{ y: -2 }}
                    key={product.id}
                    onClick={() => onToggleShoppingItem(product.id)}
                    className={`p-4 md3-card md3-shadow flex items-center justify-between cursor-pointer transition-all select-none ${
                      checked
                        ? "bg-emerald-50/45 dark:bg-emerald-950/15 border-emerald-600 dark:border-emerald-500/50"
                        : "hover:border-blue-600/50 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1 rounded-lg transition-colors ${
                        checked ? "text-emerald-600 dark:text-emerald-400" : "text-slate-300 dark:text-slate-700"
                      }`}>
                        {checked ? (
                          <CheckCircle2 className="w-6 h-6 fill-emerald-100 dark:fill-emerald-950/60" />
                        ) : (
                          <div className="w-6 h-6 border-2 border-slate-300 dark:border-slate-600 rounded-sm" />
                        )}
                      </div>
                      <div>
                        <span className={`font-semibold transition-all ${
                          checked ? "text-emerald-950 dark:text-emerald-300 line-through opacity-85" : "text-slate-800 dark:text-slate-200"
                        }`}>
                          {product.name}
                        </span>
                        <span className="block text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-0.5">
                          {product.category}
                        </span>
                      </div>
                    </div>

                    {product.note && (
                      <span className="text-[11px] text-slate-400 max-w-[120px] truncate text-right italic" title={product.note}>
                        {product.note}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
