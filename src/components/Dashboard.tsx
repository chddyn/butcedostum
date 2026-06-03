import React from "react";
import { 
  ShoppingCart, Tag, Store, DollarSign, Calculator, Settings,
  ArrowRight, ShieldCheck, TrendingDown, HelpCircle, HeartHandshake
} from "lucide-react";
import { Product, Store as StoreType, PriceRecord, ShoppingItem } from "../types";
import { motion } from "motion/react";

interface DashboardProps {
  products: Product[];
  stores: StoreType[];
  priceRecords: PriceRecord[];
  shoppingList: ShoppingItem[];
  onNavigate: (tab: string) => void;
  savedStatAmount: number;
}

export default function Dashboard({
  products,
  stores,
  priceRecords,
  shoppingList,
  onNavigate,
  savedStatAmount
}: DashboardProps) {
  const activeShoppingItemsCount = shoppingList.filter((item) => item.isChecked).length;

  const menuItems = [
    {
      id: "shopping-list",
      title: "Alışveriş Listem",
      description: "Alışverişe çıkmadan önce almak istediğiniz süt, peynir, zeytin vb. ürünleri işaretleyin.",
      icon: ShoppingCart,
      color: "bg-emerald-500 text-white",
      badge: activeShoppingItemsCount > 0 ? `${activeShoppingItemsCount} seçili` : null,
    },
    {
      id: "products",
      title: "Ürünler Kataloğu",
      description: "Tüm sistem ürünlerini listeleyin, aratın, yeni ürün tanımlayın veya düzenleyin.",
      icon: Tag,
      color: "bg-teal-500 text-white",
      badge: products.length > 0 ? `${products.length} ürün` : null,
    },
    {
      id: "stores",
      title: "Marketler Kaydı",
      description: "Sıklıkla alışveriş yaptığınız yerel veya ucuz zincir marketleri ekleyin veya geliştirin.",
      icon: Store,
      color: "bg-blue-500 text-white",
      badge: stores.length > 0 ? `${stores.length} market` : null,
    },
    {
      id: "price-records",
      title: "Fiyat Girişleri",
      description: "Marketleri dolaşırken ürünlerin fiyatlarını kaydedin. Sınırsız fiyat kaydı ekleyin.",
      icon: DollarSign,
      color: "bg-amber-500 text-white",
      badge: priceRecords.length > 0 ? `${priceRecords.length} kayıt` : null,
    },
    {
      id: "calculate",
      title: "Hesaplı Liste Oluştur",
      description: "Sistem en düşük fiyatları tarayıp en tasarruflu rota ve alışveriş planını hazırlasın.",
      icon: Calculator,
      color: "bg-rose-500 text-white",
      badge: "Önemli Ekran",
    },
    {
      id: "settings",
      title: "Ayarlar & Yedekleme",
      description: "Tema ayarı (Açık/Koyu), veritabanı JSON yedeğini bilgisayara indirme veya yükleme.",
      icon: Settings,
      color: "bg-indigo-500 text-white",
      badge: "Sistem",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Dynamic Welcome Widget */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-3xl shadow-sm relative overflow-hidden transition-colors">
        <div className="absolute right-[-15px] top-[-15px] w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 p-2 py-1 rounded-md uppercase tracking-wider block w-fit">
              Offline-First Güvenli Veri
            </span>
            <h2 className="text-xl md:text-2xl font-black tracking-tight mt-2 text-white">
              Hesaplı Alışverişe Hoş Geldiniz!
            </h2>
            <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
              Bu uygulama ile yerel marketlerinizdeki (Kendi girdiğiniz) ürün fiyatlarını karşılaştırabilirsiniz. En ucuz ürünlerin hangi marketlerden alınması gerektiğini rotalama halinde döküm yapabilirsiniz.
            </p>
          </div>

          <div className="flex bg-slate-800/80 p-4 rounded-2xl border border-slate-700/50 gap-4 self-stretch md:self-auto justify-around">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 block uppercase font-bold">Toplam Kayıt</span>
              <span className="text-lg font-extrabold text-white">{priceRecords.length} adet</span>
            </div>
            <div className="w-[1px] bg-slate-700"></div>
            <div className="text-center">
              <span className="text-[10px] text-emerald-400 block uppercase font-bold">Max Tasarruf</span>
              <span className="text-lg font-extrabold text-emerald-400">{tryFormatFormat(savedStatAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Guide Card */}
      <div className="bg-emerald-50 dark:bg-emerald-950/20 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 flex items-start gap-3 transition-colors">
        <HeartHandshake className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="text-xs font-bold text-emerald-950 dark:text-emerald-300 block">Kolay Kullanım Kılavuzu:</span>
          <p className="text-[11px] text-emerald-800 dark:text-emerald-400/90 mt-1 leading-relaxed">
            1. En üstteki <strong>"Marketler Kaydı"</strong> ve <strong>"Ürünler Kataloğu"</strong> kısımlarından marketlerinizi ve almak istediğiniz temel gıdaları tanımlayın. <br />
            2. <strong>"Fiyat Girişleri"</strong> ekranından marketleri gezdikçe fiyatları sisteme manuel kaydedin. <br />
            3. Alışverişe çıkmadan önce <strong>"Alışveriş Listem"</strong> ekranından lazım olanları işaretleyip, <strong>"Hesaplı Liste Oluştur"</strong> sekmesinden en karlı market rotasını anında görün!
          </p>
        </div>
      </div>

      {/* Primary Grid Menus */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <motion.div
              id={`menu-card-${item.id}`}
              whileHover={{ y: -3 }}
              onClick={() => onNavigate(item.id)}
              key={item.id}
              className="md3-card md3-shadow p-5 hover:border-blue-600 dark:hover:border-blue-500 transition-colors cursor-pointer flex flex-col justify-between h-48 relative overflow-hidden group"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className={`p-3 rounded-2xl ${item.color} group-hover:scale-105 transition-transform`}>
                    <IconComponent className="w-5.5 h-5.5" />
                  </div>
                  {item.badge && (
                    <span className="px-2.5 py-1 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full transition-colors">
                      {item.badge}
                    </span>
                  )}
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 lines-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1.5 transition-transform gap-1 self-start mt-3">
                Göz At
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );

  function tryFormatFormat(val: number) {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);
  }
}
