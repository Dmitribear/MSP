import { MOCK_CLINICS, MOCK_PRICES, MOCK_SERVICES } from "@/lib/mock-data";
import type { Clinic, ServicePrice } from "@/types";

const STORAGE_KEY = "msp_user_activity";
type Listener = () => void;

export interface PriceAlert {
  id: string;
  serviceId: string;
  serviceName: string;
  clinicId?: string;
  clinicName?: string;
  targetPrice: number;
  currentPrice: number;
  createdAt: string;
}

export interface UserNotification {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface UserActivityState {
  favorites: string[];
  subscriptions: PriceAlert[];
  notifications: UserNotification[];
  recentlyViewed: string[];
  savedComparisons: string[];
  history: string[];
}

const seedState: UserActivityState = {
  favorites: ["c1", "c4"],
  subscriptions: [
    {
      id: "alert-s1-c1",
      serviceId: "s1",
      serviceName: "Общий анализ крови (ОАК)",
      clinicId: "c1",
      clinicName: "Invitro",
      targetPrice: 1600,
      currentPrice: 1890,
      createdAt: new Date().toISOString(),
    },
  ],
  notifications: [
    {
      id: "n1",
      title: "Цена обновлена сегодня",
      body: "Invitro подтвердил цену на общий анализ крови.",
      read: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: "n2",
      title: "Найдена экономия",
      body: "СУНКАР дешевле средней цены на 90 ₸ и имеет Trust Index 98%.",
      read: false,
      createdAt: new Date().toISOString(),
    },
  ],
  recentlyViewed: ["c1", "c4", "c2"],
  savedComparisons: ["Общий анализ крови: Invitro vs KDL vs СУНКАР"],
  history: ["Общий анализ крови", "МРТ головного мозга", "УЗИ брюшной полости"],
};

let state = readState();
const listeners = new Set<Listener>();

function readState(): UserActivityState {
  if (typeof window === "undefined") return seedState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && /(Рџ|Рњ|Рћ|РЈ|Р‘|Р¦|Р“|Р”|Р°|Рµ|СЃ|С‹|СЊ|в‚ё)/.test(raw)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return seedState;
    }
    return raw ? { ...seedState, ...JSON.parse(raw) } : seedState;
  } catch {
    return seedState;
  }
}

function persist() {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  listeners.forEach((listener) => listener());
}

function setState(next: UserActivityState) {
  state = next;
  persist();
}

export const userActivityStore = {
  getSnapshot: () => state,
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  toggleFavorite(clinicId: string) {
    const exists = state.favorites.includes(clinicId);
    const clinic = MOCK_CLINICS.find((c) => c.id === clinicId);
    const clinicName = clinic ? clinic.name : "Клиника";

    setState({
      ...state,
      favorites: exists
        ? state.favorites.filter((id) => id !== clinicId)
        : [clinicId, ...state.favorites].slice(0, 12),
      notifications: [
        {
          id: `n-${Date.now()}`,
          title: exists ? "Удалено из избранного" : "Добавлено в избранное",
          body: exists
            ? `Клиника "${clinicName}" удалена из списка избранных.`
            : `Клиника "${clinicName}" добавлена в ваш список избранных.`,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...state.notifications,
      ].slice(0, 12),
    });
  },
  isFavorite(clinicId: string) {
    return state.favorites.includes(clinicId);
  },
  trackView(clinicId: string) {
    setState({
      ...state,
      recentlyViewed: [clinicId, ...state.recentlyViewed.filter((id) => id !== clinicId)].slice(0, 8),
    });
  },
  addHistory(query: string) {
    if (!query.trim()) return;
    setState({
      ...state,
      history: [query.trim(), ...state.history.filter((item) => item !== query.trim())].slice(0, 10),
    });
  },
  addPriceAlert(price: ServicePrice, targetPrice = Math.max(500, price.price - 300)) {
    const id = `alert-${price.normalizedServiceId}-${price.clinicId}`;
    const alert: PriceAlert = {
      id,
      serviceId: price.normalizedServiceId,
      serviceName: price.serviceName,
      clinicId: price.clinicId,
      clinicName: price.clinicName,
      currentPrice: price.price,
      targetPrice,
      createdAt: new Date().toISOString(),
    };
    setState({
      ...state,
      subscriptions: [alert, ...state.subscriptions.filter((item) => item.id !== id)].slice(0, 8),
      notifications: [
        {
          id: `n-${Date.now()}`,
          title: "Подписка на цену включена",
          body: `Сообщим, когда ${price.serviceName} станет дешевле ${targetPrice.toLocaleString("ru-RU")} ₸.`,
          read: false,
          createdAt: new Date().toISOString(),
        },
        ...state.notifications,
      ].slice(0, 12),
    });
  },
  togglePriceAlert(price: ServicePrice, targetPrice = Math.max(500, price.price - 300)) {
    const id = `alert-${price.normalizedServiceId}-${price.clinicId}`;
    const exists = state.subscriptions.some((item) => item.id === id);
    if (exists) {
      setState({
        ...state,
        subscriptions: state.subscriptions.filter((item) => item.id !== id),
        notifications: [
          {
            id: `n-${Date.now()}`,
            title: "Подписка отключена",
            body: `Вы отключили отслеживание цены на ${price.serviceName}.`,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...state.notifications,
        ].slice(0, 12),
      });
    } else {
      this.addPriceAlert(price, targetPrice);
    }
  },
  isSubscribed(serviceId: string, clinicId: string) {
    return state.subscriptions.some(
      (sub) => sub.serviceId === serviceId && sub.clinicId === clinicId
    );
  },
  saveComparison(label: string) {
    setState({
      ...state,
      savedComparisons: [label, ...state.savedComparisons.filter((item) => item !== label)].slice(0, 8),
    });
  },
  markNotificationRead(id: string) {
    setState({
      ...state,
      notifications: state.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item
      ),
    });
  },
  getFavoriteClinics(): Clinic[] {
    return state.favorites
      .map((id) => MOCK_CLINICS.find((clinic) => clinic.id === id))
      .filter(Boolean) as Clinic[];
  },
  getRecentlyViewedClinics(): Clinic[] {
    return state.recentlyViewed
      .map((id) => MOCK_CLINICS.find((clinic) => clinic.id === id))
      .filter(Boolean) as Clinic[];
  },
  getSuggestedAlert(): ServicePrice {
    return MOCK_PRICES.find((price) => price.normalizedServiceId === "s1") ?? MOCK_PRICES[0];
  },
  getPopularHistory() {
    return state.history.length > 0 ? state.history : MOCK_SERVICES.slice(0, 5).map((item) => item.standardName);
  },
};

if (typeof window !== "undefined") {
  setInterval(() => {
    const currentState = userActivityStore.getSnapshot();
    const subs = currentState.subscriptions;
    if (subs.length === 0) return;

    // 50% chance to simulate a price drop check every 20 seconds
    if (Math.random() > 0.5) return;

    const eligibleSubs = subs.filter((sub) => sub.currentPrice > sub.targetPrice);
    if (eligibleSubs.length === 0) return;

    const randomIndex = Math.floor(Math.random() * eligibleSubs.length);
    const sub = eligibleSubs[randomIndex];

    // Simulate price dropping below target
    const discount = Math.round(sub.targetPrice * (0.05 + Math.random() * 0.1));
    const newPrice = Math.max(200, sub.targetPrice - discount);

    const updatedSubs = currentState.subscriptions.map((s) =>
      s.id === sub.id ? { ...s, currentPrice: newPrice } : s
    );

    const newNotification = {
      id: `n-price-drop-${Date.now()}`,
      title: "Снижение цены! 🔥",
      body: `Цена на услугу "${sub.serviceName}" в клинике "${sub.clinicName}" снизилась до ${newPrice.toLocaleString("ru-RU")} ₸ (ваша цель: ${sub.targetPrice.toLocaleString("ru-RU")} ₸).`,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setState({
      ...currentState,
      subscriptions: updatedSubs,
      notifications: [newNotification, ...currentState.notifications].slice(0, 12),
    });
  }, 20000);
}

