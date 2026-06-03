import React, { useState, useEffect } from "react";
import { Product, Store, PriceRecord, ShoppingItem, ShoppingTrip } from "./types";
import { 
  INITIAL_PRODUCTS, 
  INITIAL_STORES, 
  INITIAL_PRICE_RECORDS, 
  INITIAL_SHOPPING_LIST 
} from "./initialData";

// Tabs
import Dashboard from "./components/Dashboard";
import ProductsTab from "./components/ProductsTab";
import StoresTab from "./components/StoresTab";
import PriceRecordsTab from "./components/PriceRecordsTab";
import ShoppingListTab from "./components/ShoppingListTab";
import CalculatorTab from "./components/CalculatorTab";
import SettingsTab from "./components/SettingsTab";

// Icons
import { 
  LayoutDashboard, ShoppingCart, Tag, Store as StoreIcon, 
  DollarSign, Calculator, Settings, Sun, Moon, Sparkles, HelpCircle 
} from "lucide-react";

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("pricing_compare_dark_mode") === "true";
  });

  // Database states
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [priceRecords, setPriceRecords] = useState<PriceRecord[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [shoppingTrips, setShoppingTrips] = useState<ShoppingTrip[]>([]);

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Load state on mount
  useEffect(() => {
    const localProducts = localStorage.getItem("pricing_compare_products");
    const localStores = localStorage.getItem("pricing_compare_stores");
    const localPrices = localStorage.getItem("pricing_compare_prices");
    const localShopping = localStorage.getItem("pricing_compare_shopping_list");
    const localTrips = localStorage.getItem("pricing_compare_shopping_trips");

    if (localProducts && localStores && localPrices) {
      setProducts(JSON.parse(localProducts));
      setStores(JSON.parse(localStores));
      setPriceRecords(JSON.parse(localPrices));
      setShoppingList(localShopping ? JSON.parse(localShopping) : []);
      setShoppingTrips(localTrips ? JSON.parse(localTrips) : []);
    } else {
      // Seed initial demo data at first startup
      setProducts(INITIAL_PRODUCTS);
      setStores(INITIAL_STORES);
      setPriceRecords(INITIAL_PRICE_RECORDS);
      setShoppingList(INITIAL_SHOPPING_LIST);
      setShoppingTrips([]);

      localStorage.setItem("pricing_compare_products", JSON.stringify(INITIAL_PRODUCTS));
      localStorage.setItem("pricing_compare_stores", JSON.stringify(INITIAL_STORES));
      localStorage.setItem("pricing_compare_prices", JSON.stringify(INITIAL_PRICE_RECORDS));
      localStorage.setItem("pricing_compare_shopping_list", JSON.stringify(INITIAL_SHOPPING_LIST));
      localStorage.setItem("pricing_compare_shopping_trips", JSON.stringify([]));
    }
  }, []);

  // Sync theme
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("pricing_compare_dark_mode", String(darkMode));
  }, [darkMode]);

  // Helpers to persist state updates helper
  const saveProducts = (updatedProducts: Product[]) => {
    setProducts(updatedProducts);
    localStorage.setItem("pricing_compare_products", JSON.stringify(updatedProducts));
  };

  const saveStores = (updatedStores: Store[]) => {
    setStores(updatedStores);
    localStorage.setItem("pricing_compare_stores", JSON.stringify(updatedStores));
  };

  const savePriceRecords = (updatedPrices: PriceRecord[]) => {
    setPriceRecords(updatedPrices);
    localStorage.setItem("pricing_compare_prices", JSON.stringify(updatedPrices));
  };

  const saveShoppingList = (updatedList: ShoppingItem[]) => {
    setShoppingList(updatedList);
    localStorage.setItem("pricing_compare_shopping_list", JSON.stringify(updatedList));
  };

  const saveShoppingTrips = (updatedTrips: ShoppingTrip[]) => {
    setShoppingTrips(updatedTrips);
    localStorage.setItem("pricing_compare_shopping_trips", JSON.stringify(updatedTrips));
  };

  // --- CRUD HANDLERS ---

  // Products CRUD
  const handleAddProduct = (newProduct: Omit<Product, "id">) => {
    const id = "p_" + Date.now();
    const productItem: Product = { ...newProduct, id };
    const updated = [productItem, ...products];
    saveProducts(updated);

    // Auto append to shopping List as unchecked inside local state
    const updatedShopping = [...shoppingList, { productId: id, isChecked: false }];
    saveShoppingList(updatedShopping);
  };

  const handleEditProduct = (edited: Product) => {
    const updated = products.map((p) => (p.id === edited.id ? edited : p));
    saveProducts(updated);
  };

  const handleDeleteProduct = (id: string) => {
    // Delete product
    const updatedProducts = products.filter((p) => p.id !== id);
    saveProducts(updatedProducts);

    // Cascading clean up pricing records of deleted product!
    const updatedPrices = priceRecords.filter((pr) => pr.productId !== id);
    savePriceRecords(updatedPrices);

    // Remove from shopping list
    const updatedShopping = shoppingList.filter((item) => item.productId !== id);
    saveShoppingList(updatedShopping);
  };

  // Stores CRUD
  const handleAddStore = (newStore: Omit<Store, "id">) => {
    const id = "s_" + Date.now();
    const storeItem: Store = { ...newStore, id };
    const updated = [...stores, storeItem];
    saveStores(updated);
  };

  const handleEditStore = (edited: Store) => {
    const updated = stores.map((s) => (s.id === edited.id ? edited : s));
    saveStores(updated);
  };

  const handleDeleteStore = (id: string) => {
    // Delete store
    const updatedStores = stores.filter((s) => s.id !== id);
    saveStores(updatedStores);

    // Cascading clean up price records of deleted store!
    const updatedPrices = priceRecords.filter((pr) => pr.storeId !== id);
    savePriceRecords(updatedPrices);
  };

  // Price Records CRUD
  const handleAddPriceRecord = (brandNew: Omit<PriceRecord, "id">) => {
    const id = "pr_" + Date.now();
    const record: PriceRecord = { ...brandNew, id };
    const updated = [record, ...priceRecords];
    savePriceRecords(updated);
  };

  const handleEditPriceRecord = (edited: PriceRecord) => {
    const updated = priceRecords.map((r) => (r.id === edited.id ? edited : r));
    savePriceRecords(updated);
  };

  const handleDeletePriceRecord = (id: string) => {
    const updated = priceRecords.filter((r) => r.id !== id);
    savePriceRecords(updated);
  };

  // Shopping List Toggles
  const handleToggleShoppingItem = (productId: string) => {
    let listHasItem = false;
    const updated = shoppingList.map((item) => {
      if (item.productId === productId) {
        listHasItem = true;
        return { ...item, isChecked: !item.isChecked };
      }
      return item;
    });

    if (!listHasItem) {
      // Append if somehow wasn't in list
      updated.push({ productId, isChecked: true });
    }
    saveShoppingList(updated);
  };

  const handleClearShoppingList = () => {
    const updated = products.map((p) => ({ productId: p.id, isChecked: false }));
    saveShoppingList(updated);
  };

  const handleCheckAll = () => {
    const updated = products.map((p) => ({ productId: p.id, isChecked: true }));
    saveShoppingList(updated);
  };

  // --- Shopping Trips (Scheduled Lists) Handlers ---
  const handleAddShoppingTrip = (tripData: Omit<ShoppingTrip, "id" | "createdAt" | "isCompleted">) => {
    const newTrip: ShoppingTrip = {
      id: "trip_" + Date.now(),
      title: tripData.title,
      period: tripData.period,
      createdAt: new Date().toISOString().split("T")[0],
      items: tripData.items.map((it) => ({
        productId: it.productId,
        isBought: false,
        priceRecords: []
      })),
      isCompleted: false
    };
    saveShoppingTrips([newTrip, ...shoppingTrips]);
  };

  const handleToggleTripItemBought = (tripId: string, productId: string) => {
    const updated = shoppingTrips.map((t) => {
      if (t.id === tripId) {
        return {
          ...t,
          items: t.items.map((item) => {
            if (item.productId === productId) {
              return { ...item, isBought: !item.isBought };
            }
            return item;
          })
        };
      }
      return t;
    });
    saveShoppingTrips(updated);
  };

  const handleToggleAllTripItems = (tripId: string, markAllBought: boolean) => {
    const updated = shoppingTrips.map((t) => {
      if (t.id === tripId) {
        return {
          ...t,
          items: t.items.map((item) => ({ ...item, isBought: markAllBought }))
        };
      }
      return t;
    });
    saveShoppingTrips(updated);
  };

  const handleAddTripPriceRecord = (tripId: string, productId: string, record: { storeId: string; brand: string; amount: string; price: number }) => {
    const updated = shoppingTrips.map((t) => {
      if (t.id === tripId) {
        return {
          ...t,
          items: t.items.map((item) => {
            if (item.productId === productId) {
              const currentRecords = item.priceRecords || [];
              const newRecord = {
                id: "trec_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
                ...record
              };
              return { ...item, priceRecords: [...currentRecords, newRecord] };
            }
            return item;
          })
        };
      }
      return t;
    });
    saveShoppingTrips(updated);
  };

  const handleDeleteTripPriceRecord = (tripId: string, productId: string, recordId: string) => {
    const updated = shoppingTrips.map((t) => {
      if (t.id === tripId) {
        return {
          ...t,
          items: t.items.map((item) => {
            if (item.productId === productId) {
              const currentRecords = item.priceRecords || [];
              return { ...item, priceRecords: currentRecords.filter(r => r.id !== recordId) };
            }
            return item;
          })
        };
      }
      return t;
    });
    saveShoppingTrips(updated);
  };

  const handleCompleteShoppingTrip = (tripId: string, isCompleted: boolean) => {
    const updated = shoppingTrips.map((t) => {
      if (t.id === tripId) {
        return { ...t, isCompleted };
      }
      return t;
    });
    saveShoppingTrips(updated);
  };

  const handleDeleteShoppingTrip = (tripId: string) => {
    const updated = shoppingTrips.filter((t) => t.id !== tripId);
    saveShoppingTrips(updated);
  };

  const handleLoadTripToCalculator = (tripId: string) => {
    const selectedTrip = shoppingTrips.find(t => t.id === tripId);
    if (!selectedTrip) return;
    
    // Set checked state for trip's selected items and false for others
    const targetProductIds = new Set(selectedTrip.items.map((i) => i.productId));
    const updatedShoppingList = products.map((p) => ({
      productId: p.id,
      isChecked: targetProductIds.has(p.id)
    }));
    
    saveShoppingList(updatedShoppingList);
    setActiveTab("calculate");
  };

  // Settings Actions
  const handleImportData = (imported: {
    products: Product[];
    stores: Store[];
    priceRecords: PriceRecord[];
    shoppingList: ShoppingItem[];
  }) => {
    saveProducts(imported.products);
    saveStores(imported.stores);
    savePriceRecords(imported.priceRecords);
    saveShoppingList(imported.shoppingList);
  };

  const handleResetData = () => {
    saveProducts(INITIAL_PRODUCTS);
    saveStores(INITIAL_STORES);
    savePriceRecords(INITIAL_PRICE_RECORDS);
    saveShoppingList(INITIAL_SHOPPING_LIST);
    alert("✓ Örnek veriler başarıyla yüklendi!");
  };

  const handleClearAll = () => {
    saveProducts([]);
    saveStores([]);
    savePriceRecords([]);
    saveShoppingList([]);
    alert("Tüm veri tabloları temizlendi. Artık sıfırdan kayıt oluşturabilirsiniz.");
  };

  // Calculate savings for the Dashboard statistics widget
  const savedStatAmount = React.useMemo(() => {
    const checkedIds = new Set(
      shoppingList.filter((item) => item.isChecked).map((item) => item.productId)
    );
    if (checkedIds.size === 0) return 0;

    let totalDifference = 0;

    checkedIds.forEach((pId) => {
      const records = priceRecords.filter((r) => r.productId === pId);
      if (records.length > 1) {
        const prices = records.map((r) => r.price);
        const max = Math.max(...prices);
        const min = Math.min(...prices);
        totalDifference += max - min;
      }
    });

    return totalDifference;
  }, [priceRecords, shoppingList]);

  // Sidebar / Header navigation array
  const navigationItems = [
    { id: "dashboard", label: "Ana Sayfa", icon: LayoutDashboard },
    { id: "shopping-list", label: "Alışveriş Listem", icon: ShoppingCart },
    { id: "products", label: "Ürünler", icon: Tag },
    { id: "stores", label: "Marketler", icon: StoreIcon },
    { id: "price-records", label: "Fiyat Kayıtları", icon: DollarSign },
    { id: "calculate", label: "Hesaplı Liste", icon: Calculator },
    { id: "settings", label: "Sistem Ayarları", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-250">
      {/* Top Banner Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-150 dark:border-slate-800 transition-colors duration-250 print:hidden">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div 
            onClick={() => setActiveTab("dashboard")} 
            className="flex items-center gap-2 cursor-pointer hover:opacity-90 active:scale-98 transition-all"
          >
            <div className="p-2 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-xs">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1">
                BütçeDostu <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wide">Fiyat Kıyas</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">Yerel Market Fiyat Karşılaştırma Paneli</p>
            </div>
          </div>

          {/* Quick theme toggler + badge stat */}
          <div className="flex items-center gap-2">
            {shoppingList.filter(item => item.isChecked).length > 0 && (
              <button
                id="btn-quick-calc-nav"
                onClick={() => setActiveTab("calculate")}
                className="hidden md:flex items-center gap-1 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-lg text-xs font-bold border border-emerald-100 dark:border-emerald-900/60 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Liste Hazır
              </button>
            )}

            <button
              id="btn-header-theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer transition-colors"
              title="Temayı Değiştir"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout containing Navigation Bar & Viewports */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* Navigation layout */}
        <aside className="w-full lg:w-60 shrink-0 print:hidden">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-850 p-4 transition-colors flex flex-col h-full lg:min-h-[480px]">
            {/* Desktop sections */}
            <div className="hidden lg:block flex-1">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">Ana Menü</p>
              <div className="flex flex-col gap-1 mb-5">
                {navigationItems.slice(0, 5).map((item) => {
                  const IconComponent = item.icon;
                  const isActive = activeTab === item.id;
                  const badgeCount = item.id === "shopping-list" 
                    ? shoppingList.filter(i => i.isChecked).length 
                    : null;
                  return (
                    <button
                      id={`nav-tab-${item.id}`}
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold w-full transition-all cursor-pointer ${
                        isActive
                          ? "active-nav"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/40"
                      }`}
                    >
                      <IconComponent className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                      {badgeCount !== null && badgeCount > 0 && (
                        <span className="ml-auto bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">Analiz & Yapılandırma</p>
              <div className="flex flex-col gap-1">
                {navigationItems.slice(5).map((item) => {
                  const IconComponent = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      id={`nav-tab-${item.id}`}
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold w-full transition-all cursor-pointer ${
                        isActive
                          ? "active-nav"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-950/40"
                      }`}
                    >
                      <IconComponent className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile layout */}
            <div className="lg:hidden flex gap-1 overflow-x-auto pb-1 scrollbar-none">
              {navigationItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    id={`nav-tab-mobile-${item.id}`}
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? "active-nav"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50/50"
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Offline Database Status Indicator */}
            <div className="hidden lg:block mt-auto pt-6 border-t border-slate-100 dark:border-slate-800/80">
              <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-3 border border-slate-200 dark:border-slate-800">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-1 uppercase font-bold tracking-wider">Veritabanı Durumu</p>
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></div>
                  Yerel (Offline) Aktif
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Viewport container */}
        <main className="flex-1 min-w-0">
          <div>
            {activeTab === "dashboard" && (
              <Dashboard
                products={products}
                stores={stores}
                priceRecords={priceRecords}
                shoppingList={shoppingList}
                onNavigate={(tab) => setActiveTab(tab)}
                savedStatAmount={savedStatAmount}
              />
            )}

            {activeTab === "shopping-list" && (
              <ShoppingListTab
                products={products}
                stores={stores}
                shoppingList={shoppingList}
                onToggleShoppingItem={handleToggleShoppingItem}
                onClearShoppingList={handleClearShoppingList}
                onCheckAll={handleCheckAll}
                onGoToCalculate={() => setActiveTab("calculate")}
                shoppingTrips={shoppingTrips}
                onAddShoppingTrip={handleAddShoppingTrip}
                onToggleTripItemBought={handleToggleTripItemBought}
                onToggleAllTripItems={handleToggleAllTripItems}
                onCompleteShoppingTrip={handleCompleteShoppingTrip}
                onDeleteShoppingTrip={handleDeleteShoppingTrip}
                onLoadTripToCalculator={handleLoadTripToCalculator}
                onAddTripPriceRecord={handleAddTripPriceRecord}
                onDeleteTripPriceRecord={handleDeleteTripPriceRecord}
              />
            )}

            {activeTab === "products" && (
              <ProductsTab
                products={products}
                onAddProduct={handleAddProduct}
                onEditProduct={handleEditProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            )}

            {activeTab === "stores" && (
              <StoresTab
                stores={stores}
                onAddStore={handleAddStore}
                onEditStore={handleEditStore}
                onDeleteStore={handleDeleteStore}
              />
            )}

            {activeTab === "price-records" && (
              <PriceRecordsTab
                products={products}
                stores={stores}
                priceRecords={priceRecords}
                onAddPriceRecord={handleAddPriceRecord}
                onEditPriceRecord={handleEditPriceRecord}
                onDeletePriceRecord={handleDeletePriceRecord}
              />
            )}

            {activeTab === "calculate" && (
              <CalculatorTab
                products={products}
                stores={stores}
                priceRecords={priceRecords}
                shoppingList={shoppingList}
              />
            )}

            {activeTab === "settings" && (
              <SettingsTab
                products={products}
                stores={stores}
                priceRecords={priceRecords}
                shoppingList={shoppingList}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode(!darkMode)}
                onImportData={handleImportData}
                onResetData={handleResetData}
                onClearAll={handleClearAll}
              />
            )}
          </div>
        </main>
      </div>

      {/* Neat footer decoration */}
      <footer className="py-6 border-t border-slate-100 dark:border-slate-800 text-center text-[10px] text-slate-400 tracking-wider font-semibold transition-colors print:hidden">
        BÜTÇEDOSTU ALIVERİŞ PLANLAYICI &copy; 2026 IN-MEMORY ROOM PORTABLE SQL ENGINE
      </footer>
    </div>
  );
}
