import React, { useRef } from "react";
import { Product, Store, PriceRecord, ShoppingItem } from "../types";
import { 
  Download, Upload, Trash2, Sun, Moon, Database, RefreshCw, AlertCircle, FileJson, 
  HelpCircle, Settings, CheckCircle
} from "lucide-react";

interface SettingsTabProps {
  products: Product[];
  stores: Store[];
  priceRecords: PriceRecord[];
  shoppingList: ShoppingItem[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onImportData: (data: { products: Product[]; stores: Store[]; priceRecords: PriceRecord[]; shoppingList: ShoppingItem[] }) => void;
  onResetData: () => void;
  onClearAll: () => void;
}

export default function SettingsTab({
  products,
  stores,
  priceRecords,
  shoppingList,
  darkMode,
  onToggleDarkMode,
  onImportData,
  onResetData,
  onClearAll
}: SettingsTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const dataToExport = {
      products,
      stores,
      priceRecords,
      shoppingList,
      exportDate: new Date().toISOString(),
      appVersion: "1.0.0"
    };

    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Alisveris_Fiyat_Veritabani_Yedek_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.products && parsed.stores && parsed.priceRecords) {
          onImportData({
            products: parsed.products,
            stores: parsed.stores,
            priceRecords: parsed.priceRecords,
            shoppingList: parsed.shoppingList || []
          });
          alert("✓ Veritabanı yedeğiniz başarıyla geri yüklendi!");
        } else {
          alert("Geçersiz dosya formatı. Gerekli veritabanı tabloları bulunamadı.");
        }
      } catch (err) {
        alert("Dosya okunamadı. Lütfen geçerli bir JSON yedek dosyası seçtiğinizden emin olun.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Upper Panel */}
      <div className="md3-card md3-shadow p-5">
        <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
          <Settings className="w-5 h-5 text-emerald-600" />
          Sistem Ayarları & Veri Yönetimi
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Uygulama görünümünü kişiselleştirin, verilerinizi yedekleyin veya demo verileri yükleyerek test edin.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Color themes preference */}
        <div className="md3-card md3-shadow p-5 space-y-4">
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            {darkMode ? <Moon className="w-4 h-4 text-purple-500" /> : <Sun className="w-4 h-4 text-amber-500" />}
            Tema Ayarları
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Arayüzü tamamen koyu renk kartlar veya açık, yüksek kontrastlı renk paletleri arasında geçirebilirsiniz.
          </p>

          <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Açık/Koyu Tema Değiştir</span>
            <button
              id="btn-settings-toggle-dark-mode"
              onClick={onToggleDarkMode}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  Açık Temaya Geç
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  Koyu Temaya Geç
                </>
              )}
            </button>
          </div>
        </div>

        {/* Database backup restoration */}
        <div className="md3-card md3-shadow p-5 space-y-4">
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-500" />
            Yedekleme ve Geri Yükleme
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Telefonunuzdaki market fiyat arşivinizi JSON dosyası olarak bilgisayarınıza veya buluta kaydedebilir, dilediğinizde geri yükleyebilirsiniz.
          </p>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              id="btn-backup-export"
              onClick={handleExport}
              className="flex-1 px-4 py-2.5 bg-slate-150 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Yedek Oluştur (.json)
            </button>

            <button
              id="btn-backup-import-trigger"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Yedek Yükle
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>

        {/* State reset tools */}
        <div className="md3-card md3-shadow p-5 space-y-4 md:col-span-2">
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <RefreshCw className="w-4 h-4" />
            Sıfırlama ve Örnek Veri Yükleme
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Uygulamayı test etmek isterseniz örnek Türk market fiyat kayıtlarını (Migros, BİM, A101, ŞOK ve Sütaş, Dost vb. ürün fiyat kayıtları) yükleyebilirsiniz. Ya da tüm veritabanını sıfırdan oluşturabilirsiniz.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              id="btn-reset-demo"
              onClick={() => {
                if (confirm("Mevcut verileriniz silinip yerine örnek Türkçe market-ürün fiyat listesi yüklenecektir. Emin misiniz?")) {
                  onResetData();
                }
              }}
              className="px-4 py-2.5 border border-sky-200 hover:bg-sky-50 dark:border-sky-950/40 dark:hover:bg-sky-950/20 text-sky-600 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Hazır Örnek Türkçe Verileri Yükle
            </button>

            <button
              id="btn-clear-all"
              onClick={() => {
                if (confirm("Kritik Karar: Uygulamadaki tüm ürün, market ve fiyat verilerini kalıcı olarak silmek istediğinize emin misiniz? (Bu işlem geri alınamaz.)")) {
                  onClearAll();
                }
              }}
              className="px-4 py-2.5 border border-rose-250 hover:bg-rose-50 dark:border-rose-950/40 dark:hover:bg-rose-950/20 text-rose-500 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Tüm Verileri Sıfırla (Kalıcı Sil)
            </button>
          </div>
        </div>
      </div>

      {/* Database stats summary */}
      <div className="md3-card md3-shadow p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-emerald-100/50 dark:border-emerald-950/60 bg-emerald-50/10 dark:bg-emerald-950/5">
        <div className="flex items-center gap-3">
          <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h5 className="text-xs font-bold text-emerald-950 dark:text-emerald-300">Yerel Veritabanı Sınır Durumu</h5>
            <p className="text-[10px] text-emerald-700 dark:text-emerald-500 mt-0.5">
              Room-like offline persistence: Room veritabanı simülasyonu tarayıcınızın LocalStorage katmanında aktif durumdadır.
            </p>
          </div>
        </div>

        <div className="flex gap-4 text-xs font-bold text-slate-700 dark:text-slate-350">
          <div>Ürün: <span className="text-emerald-700 dark:text-emerald-400">{products.length}</span></div>
          <div>Market: <span className="text-emerald-700 dark:text-emerald-400">{stores.length}</span></div>
          <div>Fiyat Kaydı: <span className="text-emerald-700 dark:text-emerald-400">{priceRecords.length}</span></div>
        </div>
      </div>
    </div>
  );
}
