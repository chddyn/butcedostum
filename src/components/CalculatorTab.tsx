import React, { useState, useMemo } from "react";
import { Product, Store, PriceRecord, ShoppingItem } from "../types";
import { 
  Calculator, Sparkles, Store as StoreIcon, AlertTriangle, ArrowRight,
  TrendingDown, Download, FileSpreadsheet, Printer, SlidersHorizontal, Calendar, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CalculatorTabProps {
  products: Product[];
  stores: Store[];
  priceRecords: PriceRecord[];
  shoppingList: ShoppingItem[];
}

export default function CalculatorTab({
  products,
  stores,
  priceRecords,
  shoppingList
}: CalculatorTabProps) {
  // Filters for results
  const [selectedStoreId, setSelectedStoreId] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [brandFilter, setBrandFilter] = useState("");
  const [dateFilterDays, setDateFilterDays] = useState("all"); // all, 7, 15, 30, 90
  const [showFilters, setShowFilters] = useState(false);

  // Currency utility helper
  const tryFormatTRY = (val: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);
  };

  // Convert shopping list into active products
  const activeProducts = useMemo(() => {
    const listMap = new Map(shoppingList.map(item => [item.productId, item.isChecked]));
    return products.filter(p => listMap.get(p.id) === true);
  }, [products, shoppingList]);

  // Determine standard categories present in active products
  const activeCategories = useMemo(() => {
    return Array.from(new Set(activeProducts.map(p => p.category)));
  }, [activeProducts]);

  // Generate calculations for lowest and highest prices
  const calculations = useMemo(() => {
    if (activeProducts.length === 0) return null;

    const resultList: Array<{
      product: Product;
      cheapestRecord: PriceRecord | null;
      expensiveRecord: PriceRecord | null;
      allRecordsForProductCount: number;
    }> = [];

    // Filter price records by date first
    let filteredRecords = [...priceRecords];
    if (dateFilterDays !== "all") {
      const days = parseInt(dateFilterDays);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      filteredRecords = filteredRecords.filter(r => new Date(r.date) >= cutoffDate);
    }

    activeProducts.forEach(product => {
      // Find all records for this product
      let records = filteredRecords.filter(r => r.productId === product.id);

      // Apply result filters (specifically Store name or brand if configured)
      if (selectedStoreId !== "all") {
        records = records.filter(r => r.storeId === selectedStoreId);
      }
      if (brandFilter.trim() !== "") {
        records = records.filter(r => r.brand.toLowerCase().includes(brandFilter.toLowerCase()));
      }
      if (selectedCategory !== "all" && product.category !== selectedCategory) {
        // If product category doesn't match the category filter, skip entirely or clear records
        records = [];
      }

      // If the product category doesn't match selectedCategory, skip adding to calculation
      if (selectedCategory !== "all" && product.category !== selectedCategory) {
        return;
      }

      const count = records.length;

      if (count === 0) {
        // No records of pricing
        resultList.push({
          product,
          cheapestRecord: null,
          expensiveRecord: null,
          allRecordsForProductCount: 0
        });
      } else {
        // Sort to find cheapest and most expensive
        const sorted = [...records].sort((a, b) => a.price - b.price);
        resultList.push({
          product,
          cheapestRecord: sorted[0],
          expensiveRecord: sorted[sorted.length - 1],
          allRecordsForProductCount: count
        });
      }
    });

    return resultList;
  }, [activeProducts, priceRecords, selectedStoreId, selectedCategory, brandFilter, dateFilterDays]);

  // Stats summaries
  const stats = useMemo(() => {
    if (!calculations) return { totalCheapest: 0, totalExpensive: 0, totalSaved: 0, isPartial: false };

    let totalCheapest = 0;
    let totalExpensive = 0;
    let isPartial = false;

    calculations.forEach(item => {
      if (item.cheapestRecord) {
        totalCheapest += item.cheapestRecord.price;
        totalExpensive += item.expensiveRecord?.price ?? item.cheapestRecord.price;
      } else {
        isPartial = true; // some checked products have NO data entered
      }
    });

    const totalSaved = Math.max(0, totalExpensive - totalCheapest);

    return {
      totalCheapest,
      totalExpensive,
      totalSaved,
      isPartial
    };
  }, [calculations]);

  // Group items by store to display "Market Bazlı Özet"
  const storeSummary = useMemo(() => {
    if (!calculations) return [];

    const summaryMap: { [storeId: string]: { storeName: string; count: number; itemsList: string[]; cost: number } } = {};

    calculations.forEach(item => {
      if (item.cheapestRecord) {
        const sid = item.cheapestRecord.storeId;
        const storeName = stores.find(s => s.id === sid)?.name || "Bilinmeyen Market";
        
        if (!summaryMap[sid]) {
          summaryMap[sid] = {
            storeName,
            count: 0,
            itemsList: [],
            cost: 0
          };
        }
        
        summaryMap[sid].count += 1;
        summaryMap[sid].itemsList.push(`${item.product.name} (${item.cheapestRecord.brand}) - ${tryFormatTRY(item.cheapestRecord.price)}`);
        summaryMap[sid].cost += item.cheapestRecord.price;
      }
    });

    return Object.values(summaryMap).sort((a, b) => b.count - a.count);
  }, [calculations, stores]);

  const handleExportCSV = () => {
    if (!calculations || calculations.length === 0) return;

    let csvContent = "\ufeff"; // UTF-8 BOM
    csvContent += "Ürün Adı;Kategori;En Uygun Market;Marka;Birim / Gramaj;Fiyat TL;Tarih;Tasarruflu mu\r\n";

    calculations.forEach(item => {
      if (item.cheapestRecord) {
        const storeName = stores.find(s => s.id === item.cheapestRecord!.storeId)?.name || "Silinmiş Market";
        const hasAlternative = (item.expensiveRecord?.price ?? 0) > item.cheapestRecord.price;
        csvContent += `"${item.product.name}";"${item.product.category}";"${storeName}";"${item.cheapestRecord.brand}";"${item.cheapestRecord.amount}";${item.cheapestRecord.price.toFixed(2)};"${item.cheapestRecord.date}";"${hasAlternative ? 'EVET' : 'TEK_KAYIT'}"\r\n`;
      } else {
        csvContent += `"${item.product.name}";"${item.product.category}";"FİYAT KAYDI YOK";"-";"-";0.00;"-";"HAYIR"\r\n`;
      }
    });

    csvContent += `\r\n;;;;TOPLAM EN AVANTAJLI TUTAR;${stats.totalCheapest.toFixed(2)};;\r\n`;
    csvContent += `;;;;TOPLAM TASARRUF;${stats.totalSaved.toFixed(2)};;\r\n`;

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Hesapli_Alisveris_Plani.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors print:hidden">
        <div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block mb-1">
            Optimizasyon Motoru
          </span>
          <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-lg flex items-center gap-2">
            <Calculator className="w-5.5 h-5.5 text-emerald-600" />
            Hesaplı Liste & Alışveriş Rotası
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            İşaretlediğiniz ürünlerin fiyat verileri taranmış ve en az masraflı plan çıkartılmıştır.
          </p>
        </div>

        {activeProducts.length > 0 && calculations && calculations.length > 0 && (
          <div className="flex gap-2 self-start md:self-center">
            <button
              id="btn-filter-toggle"
              onClick={() => setShowFilters(!showFilters)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                showFilters || selectedStoreId !== "all" || selectedCategory !== "all" || brandFilter || dateFilterDays !== "all"
                  ? "bg-slate-100 dark:bg-slate-800 border-zinc-300 dark:border-slate-600 text-slate-800 dark:text-zinc-150"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 dark:text-slate-400"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filtreler {(selectedStoreId !== "all" || selectedCategory !== "all" || brandFilter || dateFilterDays !== "all") ? "(*)" : ""}
            </button>

            <button
              id="btn-export-csv"
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-transparent transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              Excel'e Aktar (CSV)
            </button>

            <button
              id="btn-print"
              onClick={handlePrint}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-transparent transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Yazdır / PDF
            </button>
          </div>
        )}
      </div>

      {/* Conditionally expanded interactive filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden print:hidden"
          >
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200/60 dark:border-slate-800 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Sonuç Önizleme Filtreleri</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStoreId("all");
                    setSelectedCategory("all");
                    setBrandFilter("");
                    setDateFilterDays("all");
                  }}
                  className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <RefreshCw className="w-2.5 h-2.5" /> Tümünü Sıfırla
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Store selection */}
                <div className="space-y-1">
                  <label htmlFor="filter-calc-store" className="text-[10px] uppercase font-bold text-slate-400 block">Sadece Bu Marketi Hesaba Kat</label>
                  <select
                    id="filter-calc-store"
                    value={selectedStoreId}
                    onChange={(e) => setSelectedStoreId(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-150 rounded-lg cursor-pointer"
                  >
                    <option value="all">Fark Etmez (Tüm Marketler Sınırsız)</option>
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Category Selection */}
                <div className="space-y-1">
                  <label htmlFor="filter-calc-category" className="text-[10px] uppercase font-bold text-slate-400 block">Kategori</label>
                  <select
                    id="filter-calc-category"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-150 rounded-lg cursor-pointer"
                  >
                    <option value="all">Hepsi</option>
                    {activeCategories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Brand Type */}
                <div className="space-y-1">
                  <label htmlFor="filter-calc-brand" className="text-[10px] uppercase font-bold text-slate-400 block">Marka Adı İçeriği</label>
                  <input
                    id="filter-calc-brand"
                    type="text"
                    placeholder="Sütaş, Mis vb. kelime..."
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-150 rounded-lg"
                  />
                </div>

                {/* Days Filter */}
                <div className="space-y-1">
                  <label htmlFor="filter-calc-days" className="text-[10px] uppercase font-bold text-slate-400 block">Kayıt Zaman Aşımı</label>
                  <select
                    id="filter-calc-days"
                    value={dateFilterDays}
                    onChange={(e) => setDateFilterDays(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-150 rounded-lg cursor-pointer"
                  >
                    <option value="all">Kayıt Tarihi Bağımsız (Tümü)</option>
                    <option value="7">Son 7 Gün içinde girilmiş</option>
                    <option value="15">Son 15 Gün içinde girilmiş</option>
                    <option value="30">Son 30 Gün içinde girilmiş</option>
                    <option value="90">Son 90 Gün içinde girilmiş</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No active products alert */}
      {activeProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 py-12 p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-750 dark:text-slate-200">
            Alışveriş listeniz şu anda boş!
          </p>
          <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto">
            "Alışveriş Listem" ekranına gidip satın almak istediğiniz süt, yumurta vb. ürünleri işaretleyin, ardından bu sayfayı açın.
          </p>
        </div>
      ) : !calculations || calculations.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 py-12 p-8 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-750 dark:text-slate-200">
            Filtreleme kriterlerine uyan ürün kalmadı!
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Lütfen filtreleri sıfırlayarak tekrar deneyin.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Row: General advantageous sum up + savings widget */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Toplam Avantajli Alisveris Tutar */}
            <div className="stat-card p-5 rounded-2xl md3-shadow flex flex-col justify-between h-32 relative overflow-hidden">
              <div>
                <p className="text-blue-100 text-xs font-medium uppercase tracking-wider">Toplam Maliyet</p>
                <h3 className="text-3xl font-bold">{tryFormatTRY(stats.totalCheapest)}</h3>
              </div>
              <div className="text-[10px] bg-white/20 w-max px-2 py-0.5 rounded-md font-bold">
                {calculations.filter(c => c.cheapestRecord !== null).length} Kalem Ürün
              </div>
            </div>

            {/* Toplam Tasarruf Bilgisi */}
            <div className="savings-card p-5 rounded-2xl md3-shadow flex flex-col justify-between h-32 relative overflow-hidden">
              <div>
                <p className="text-emerald-100 text-xs font-medium uppercase tracking-wider">Toplam Tasarruf</p>
                <h3 className="text-3xl font-bold">{tryFormatTRY(stats.totalSaved)}</h3>
              </div>
              <div className="text-[10px] bg-white/20 w-max px-2 py-0.5 rounded-md font-bold">
                En Pahalıya Göre
              </div>
            </div>

            {/* Listede Kaç Ürün Var */}
            <div className="md3-card md3-shadow p-5 flex flex-col justify-between h-32">
              <div>
                <p className="text-slate-400 dark:text-slate-500 text-xs font-medium uppercase tracking-wider">En Ucuz Market Analizi</p>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 truncate">
                  {storeSummary.length > 0 ? storeSummary[0].storeName : "-"}
                </h3>
              </div>
              <div className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 w-max px-2 py-0.5 rounded-md font-bold">
                {storeSummary.length > 0 ? `${storeSummary[0].count} Ürün Buradan` : "Kayıt Bulunmuyor"}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Market rotasi tablosu (Market Bazlı Özet) */}
            <div className="lg:col-span-1 space-y-4">
              <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-4 bg-blue-600 rounded-xs"></span>
                Market Bazlı Rota Özeti
              </h4>

              {storeSummary.length === 0 ? (
                <div className="md3-card md3-shadow p-5 text-center text-xs text-slate-400">
                  Rota oluşturmak için ürünlere fiyat kaydı girilmelidir.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {storeSummary.map((item, idx) => (
                    <div 
                      key={idx}
                      className="md3-card md3-shadow p-4"
                    >
                      <div className="flex justify-between items-center pb-2.5 border-b border-slate-50 dark:border-slate-800/50">
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-1.5">
                          <span className="w-5 h-5 flex items-center justify-center text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-full">
                            {idx + 1}
                          </span>
                          {item.storeName}
                        </span>
                        <span className="p-1 px-2.5 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg">
                          {item.count} Ürün
                        </span>
                      </div>

                      <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                        {item.itemsList.map((str, sIdx) => (
                          <li key={sIdx} className="flex items-center gap-1.5">
                            <span className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></span>
                            {str}
                          </li>
                        ))}
                      </ul>

                      <div className="flex justify-between items-center text-xs font-semibold text-slate-800 dark:text-slate-300 pt-3 mt-3 border-t border-dashed border-slate-100 dark:border-slate-800">
                        <span>Tahmini Ara Maliyet</span>
                        <span className="text-emerald-700 dark:text-emerald-400 text-sm font-bold">
                          {tryFormatTRY(item.cost)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: En Ucuz Alisveris Plani Listesi */}
            <div className="lg:col-span-2 space-y-4">
              <h4 className="font-bold text-sm text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-4 bg-blue-600 rounded-xs"></span>
                En Hesaplı Tedarik Listesi
              </h4>

              <div className="md3-card md3-shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 font-bold uppercase border-b border-slate-100 dark:border-slate-800">
                        <th className="px-5 py-3.5">Ürün</th>
                        <th className="px-5 py-3.5">En Avantajlı Market</th>
                        <th className="px-5 py-3.5">Marka & Ölçü</th>
                        <th className="px-5 py-3.5 text-right">En Düşük Fiyat</th>
                        <th className="px-5 py-3.5 text-right">Fırsat Farkı</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150/60 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                      {calculations.map((item) => {
                        const hasCheapest = item.cheapestRecord !== null;
                        const cheapestStore = hasCheapest 
                          ? stores.find(s => s.id === item.cheapestRecord!.storeId)?.name || "Silinmiş Market"
                          : "-";
                        
                        // Calculate price spread
                        const diff = hasCheapest 
                          ? (item.expensiveRecord!.price - item.cheapestRecord!.price)
                          : 0;

                        return (
                          <tr
                            id={`calc-item-row-${item.product.id}`}
                            key={item.product.id}
                            className="hover:bg-slate-50/10 dark:hover:bg-slate-950/5 transition-colors"
                          >
                            <td className="px-5 py-4">
                              <div className="font-bold text-slate-900 dark:text-slate-100">
                                {item.product.name}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {item.product.category}
                              </div>
                            </td>

                            <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">
                              {hasCheapest ? (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400">
                                  <StoreIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  {cheapestStore}
                                </span>
                              ) : (
                                <span className="text-amber-500 font-medium text-xs flex items-center gap-1">
                                  <AlertTriangle className="w-3.5 h-3.5" /> Fiyat girmek gerek
                                </span>
                              )}
                            </td>

                            <td className="px-5 py-4">
                              {hasCheapest ? (
                                <div>
                                  <span className="font-medium text-slate-700 dark:text-slate-300">{item.cheapestRecord!.brand}</span>
                                  <span className="block text-[10px] text-slate-400 mt-0.5">{item.cheapestRecord!.amount}</span>
                                </div>
                              ) : (
                                <span className="text-slate-400 italic text-[11px]">-</span>
                              )}
                            </td>

                            <td className="px-5 py-4 text-right font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              {hasCheapest ? (
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  {tryFormatTRY(item.cheapestRecord!.price)}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic text-[11px]">-</span>
                              )}
                            </td>

                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              {hasCheapest && diff > 0 ? (
                                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 p-1 px-2 rounded-lg" title="En pahalı seçeneğe göre bu kadar daha ucuza alıyorsunuz">
                                  {tryFormatTRY(diff)} Tasarruf!
                                </span>
                              ) : hasCheapest ? (
                                <span className="text-[10px] text-slate-400">Tek Fiyat Kaydı</span>
                              ) : (
                                <span className="text-slate-450 italic text-[11px]">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
