export type Lang = "en" | "ar" | "ru" | "es" | "tr" | "fa";
export const RTL: Lang[] = ["ar", "fa"];

const en = {
  total: "Total balance", live: "Live prices · CoinGecko", lastPrice: "Last saved prices · live update unavailable", refresh: "Refresh",
  withdraw: "Withdraw", tasks: "Tasks", earn: "Complete tasks to earn ANIME",
  joinCeyo: "Join Ceyo app", joinLimi: "Join Limi app", watchAd: "Watch an ad",
  start: "Start", claim: "Claim", done: "Done", loading: "Loading…",
  network: "Network", address: "Wallet address", amount: "Amount", max: "Max",
  min: "Minimum", confirm: "Confirm withdrawal", invalidAddr: "Invalid address for this network",
  nftTitle: "NFT required", nftBody: "To complete your withdrawal you need to own at least one NFT.",
  buyNft: "Buy NFT", back: "Back", sent: "Withdrawal requested", sentBody: "Coins will arrive on",
  adFail: "Ad not available, try again later", close: "Close", perAd: "per ad",
  payFail: "Payment failed or cancelled", paid: "Payment sent — withdrawal requested",
  sendTo: "Send to", myWallet: "My wallet", depositAddr: "Deposit address", exHint: "Open {ex} → Assets → Deposit → {coin}, pick the {net} network and copy the address.",
  available: "Available", connectWallet: "Connect TON wallet", walletConnected: "Wallet connected",
  walletHint: "Connect your wallet first, then confirm the 5 TON payment.",
  nftPageTitle: "War NFT", nftRandom: "A random card from 4 designs", nftCollection: "Possible cards", nftPrice: "Mint price",
};
type Dict = typeof en;

const ar: Dict = {
  total: "إجمالي الرصيد", live: "أسعار مباشرة · CoinGecko", lastPrice: "آخر أسعار محفوظة · التحديث المباشر غير متاح", refresh: "تحديث",
  withdraw: "سحب", tasks: "المهام", earn: "أكمل المهام واربح ANIME",
  joinCeyo: "انضم لتطبيق Ceyo", joinLimi: "انضم لتطبيق Limi", watchAd: "شاهد إعلان",
  start: "ابدأ", claim: "استلم", done: "تم", loading: "جارٍ التحميل…",
  network: "الشبكة", address: "عنوان المحفظة", amount: "الكمية", max: "الكل",
  min: "الحد الأدنى", confirm: "تأكيد السحب", invalidAddr: "العنوان غير صحيح لهذه الشبكة",
  nftTitle: "مطلوب NFT", nftBody: "لإتمام السحب لازم تمتلك NFT واحد على الأقل.",
  buyNft: "اشترِ NFT", back: "رجوع", sent: "تم إرسال طلب السحب", sentBody: "ستصل العملات على شبكة",
  adFail: "الإعلان غير متاح، حاول لاحقًا", close: "إغلاق", perAd: "لكل إعلان",
  payFail: "فشل الدفع أو تم إلغاؤه", paid: "تم الدفع — تم إرسال طلب السحب",
  sendTo: "إرسال إلى", myWallet: "محفظتي", depositAddr: "عنوان الإيداع", exHint: "افتح {ex} ← الأصول ← إيداع ← {coin}، اختر شبكة {net} وانسخ العنوان.",
  available: "المتاح", connectWallet: "ربط محفظة TON", walletConnected: "المحفظة متصلة",
  walletHint: "اربط محفظتك الأول، وبعدين أكد دفع 5 TON.",
  nftPageTitle: "NFT الحرب", nftRandom: "بطاقة عشوائية من 4 تصميمات", nftCollection: "البطاقات الممكنة", nftPrice: "سعر الـ Mint",
};
const ru: Dict = {
  total: "Общий баланс", live: "Цены онлайн · CoinGecko", lastPrice: "Последние сохранённые цены · онлайн-обновление недоступно", refresh: "Обновить",
  withdraw: "Вывести", tasks: "Задания", earn: "Выполняйте задания и получайте ANIME",
  joinCeyo: "Вступить в Ceyo", joinLimi: "Вступить в Limi", watchAd: "Смотреть рекламу",
  start: "Начать", claim: "Забрать", done: "Готово", loading: "Загрузка…",
  network: "Сеть", address: "Адрес кошелька", amount: "Сумма", max: "Макс",
  min: "Минимум", confirm: "Подтвердить вывод", invalidAddr: "Неверный адрес для этой сети",
  nftTitle: "Нужен NFT", nftBody: "Чтобы завершить вывод, нужен хотя бы один NFT.",
  buyNft: "Купить NFT", back: "Назад", sent: "Запрос на вывод отправлен", sentBody: "Монеты придут в сети",
  adFail: "Реклама недоступна, попробуйте позже", close: "Закрыть", perAd: "за рекламу",
  payFail: "Оплата не прошла или отменена", paid: "Оплата отправлена — запрос на вывод создан",
  sendTo: "Куда", myWallet: "Мой кошелёк", depositAddr: "Адрес депозита", exHint: "Откройте {ex} → Активы → Пополнить → {coin}, выберите сеть {net} и скопируйте адрес.",
  available: "Доступно", connectWallet: "Подключить TON-кошелёк", walletConnected: "Кошелёк подключён",
  walletHint: "Сначала подключите кошелёк, затем подтвердите оплату 5 TON.",
  nftPageTitle: "War NFT", nftRandom: "Случайная карта из 4 дизайнов", nftCollection: "Возможные карты", nftPrice: "Цена минта",
};
const es: Dict = {
  total: "Saldo total", live: "Precios en vivo · CoinGecko", lastPrice: "Últimos precios guardados · actualización en vivo no disponible", refresh: "Actualizar",
  withdraw: "Retirar", tasks: "Tareas", earn: "Completa tareas y gana ANIME",
  joinCeyo: "Únete a Ceyo", joinLimi: "Únete a Limi", watchAd: "Ver anuncio",
  start: "Empezar", claim: "Reclamar", done: "Hecho", loading: "Cargando…",
  network: "Red", address: "Dirección de billetera", amount: "Cantidad", max: "Máx",
  min: "Mínimo", confirm: "Confirmar retiro", invalidAddr: "Dirección inválida para esta red",
  nftTitle: "Se requiere NFT", nftBody: "Para completar el retiro necesitas al menos un NFT.",
  buyNft: "Comprar NFT", back: "Atrás", sent: "Retiro solicitado", sentBody: "Las monedas llegarán en",
  adFail: "Anuncio no disponible, inténtalo luego", close: "Cerrar", perAd: "por anuncio",
  payFail: "Pago fallido o cancelado", paid: "Pago enviado — retiro solicitado",
  sendTo: "Enviar a", myWallet: "Mi billetera", depositAddr: "Dirección de depósito", exHint: "Abre {ex} → Activos → Depositar → {coin}, elige la red {net} y copia la dirección.",
  available: "Disponible", connectWallet: "Conectar billetera TON", walletConnected: "Billetera conectada",
  walletHint: "Conecta tu billetera y luego confirma el pago de 5 TON.",
  nftPageTitle: "NFT de guerra", nftRandom: "Una carta aleatoria de 4 diseños", nftCollection: "Cartas posibles", nftPrice: "Precio de emisión",
};
const tr: Dict = {
  total: "Toplam bakiye", live: "Canlı fiyatlar · CoinGecko", lastPrice: "Son kaydedilen fiyatlar · canlı güncelleme kullanılamıyor", refresh: "Yenile",
  withdraw: "Çek", tasks: "Görevler", earn: "Görevleri tamamla, ANIME kazan",
  joinCeyo: "Ceyo'ya katıl", joinLimi: "Limi'ye katıl", watchAd: "Reklam izle",
  start: "Başla", claim: "Al", done: "Tamam", loading: "Yükleniyor…",
  network: "Ağ", address: "Cüzdan adresi", amount: "Miktar", max: "Tümü",
  min: "Minimum", confirm: "Çekimi onayla", invalidAddr: "Bu ağ için geçersiz adres",
  nftTitle: "NFT gerekli", nftBody: "Çekimi tamamlamak için en az bir NFT'ye sahip olmalısın.",
  buyNft: "NFT satın al", back: "Geri", sent: "Çekim talebi gönderildi", sentBody: "Coinler şu ağda gelecek:",
  adFail: "Reklam yok, sonra tekrar dene", close: "Kapat", perAd: "reklam başına",
  payFail: "Ödeme başarısız veya iptal edildi", paid: "Ödeme gönderildi — çekim talep edildi",
  sendTo: "Gönder", myWallet: "Cüzdanım", depositAddr: "Yatırma adresi", exHint: "{ex} → Varlıklar → Yatır → {coin}, {net} ağını seç ve adresi kopyala.",
  available: "Kullanılabilir", connectWallet: "TON cüzdanını bağla", walletConnected: "Cüzdan bağlı",
  walletHint: "Önce cüzdanını bağla, sonra 5 TON ödemeyi onayla.",
  nftPageTitle: "Savaş NFT", nftRandom: "4 tasarımdan rastgele bir kart", nftCollection: "Olası kartlar", nftPrice: "Mint fiyatı",
};
const fa: Dict = {
  total: "موجودی کل", live: "قیمت زنده · CoinGecko", lastPrice: "آخرین قیمت‌های ذخیره‌شده · به‌روزرسانی زنده در دسترس نیست", refresh: "به‌روزرسانی",
  withdraw: "برداشت", tasks: "وظایف", earn: "وظایف را انجام بده و ANIME بگیر",
  joinCeyo: "عضویت در Ceyo", joinLimi: "عضویت در Limi", watchAd: "تماشای تبلیغ",
  start: "شروع", claim: "دریافت", done: "انجام شد", loading: "در حال بارگذاری…",
  network: "شبکه", address: "آدرس کیف پول", amount: "مقدار", max: "همه",
  min: "حداقل", confirm: "تأیید برداشت", invalidAddr: "آدرس برای این شبکه نامعتبر است",
  nftTitle: "NFT لازم است", nftBody: "برای تکمیل برداشت باید حداقل یک NFT داشته باشی.",
  buyNft: "خرید NFT", back: "بازگشت", sent: "درخواست برداشت ثبت شد", sentBody: "سکه‌ها می‌رسند روی شبکه",
  adFail: "تبلیغ در دسترس نیست", close: "بستن", perAd: "هر تبلیغ",
  payFail: "پرداخت ناموفق یا لغو شد", paid: "پرداخت انجام شد — درخواست برداشت ثبت شد",
  sendTo: "ارسال به", myWallet: "کیف پول من", depositAddr: "آدرس واریز", exHint: "{ex} را باز کن ← دارایی‌ها ← واریز ← {coin}، شبکه {net} را انتخاب و آدرس را کپی کن.",
  available: "موجود", connectWallet: "اتصال کیف پول TON", walletConnected: "کیف پول متصل است",
  walletHint: "اول کیف پول را وصل کن، بعد پرداخت 5 TON را تأیید کن.",
  nftPageTitle: "NFT جنگ", nftRandom: "یک کارت تصادفی از 4 طرح", nftCollection: "کارت‌های ممکن", nftPrice: "قیمت مینت",
};

export const DICTS: Record<Lang, Dict> = { en, ar, ru, es, tr, fa };
export function pickLang(code: string | null): Lang {
  const c = (code ?? "en").slice(0, 2).toLowerCase();
  return (Object.keys(DICTS) as Lang[]).includes(c as Lang) ? (c as Lang) : "en";
}
