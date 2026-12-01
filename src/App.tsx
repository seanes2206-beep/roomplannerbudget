import React, { useMemo, useRef, useState } from "react";

type ElementCategory = "furniture" | "bath" | "structure";

type ElementKind =
  | "sofa"
  | "coffee-table"
  | "dining-set"
  | "bookshelf"
  | "floor-lamp"
  | "toilet"
  | "shower"
  | "sink"
  | "shower-head"
  | "wall"
  | "door"
  | "window";

interface CatalogElement {
  id: string;
  category: ElementCategory;
  kind: ElementKind;
  nameSv: string;
  nameRu: string;
  priceSek: number;
  widthM: number;
  depthM: number;
}

interface PlacedElement {
  instanceId: string;
  catalogId: string;
  xM: number;
  yM: number;
  rotation: 0 | 90 | 180 | 270;
}

interface SavedProjectPayload {
  version: number;
  roomLengthM: number;
  roomWidthM: number;
  items: PlacedElement[];
}

const CATALOG: CatalogElement[] = [
  // Мебель
  {
    id: "sofa-3",
    category: "furniture",
    kind: "sofa",
    nameSv: "Soffa 3-sits",
    nameRu: "Диван 3-местный",
    priceSek: 12500,
    widthM: 2.2,
    depthM: 0.9,
  },
  {
    id: "coffee-table",
    category: "furniture",
    kind: "coffee-table",
    nameSv: "Soffbord ek",
    nameRu: "Журнальный столик, дуб",
    priceSek: 3200,
    widthM: 1.2,
    depthM: 0.6,
  },
  {
    id: "dining-4",
    category: "furniture",
    kind: "dining-set",
    nameSv: "Matbord + 4 stolar",
    nameRu: "Обеденный стол и 4 стула",
    priceSek: 9800,
    widthM: 1.8,
    depthM: 1.5,
  },
  {
    id: "bookshelf",
    category: "furniture",
    kind: "bookshelf",
    nameSv: "Bokhylla",
    nameRu: "Стеллаж",
    priceSek: 4500,
    widthM: 1.0,
    depthM: 0.4,
  },
  {
    id: "floor-lamp",
    category: "furniture",
    kind: "floor-lamp",
    nameSv: "Golvlampa",
    nameRu: "Торшер",
    priceSek: 1850,
    widthM: 0.5,
    depthM: 0.5,
  },

  // Санузел (туалет, душ, рукомойник, лейка)
  {
    id: "wc-unit",
    category: "bath",
    kind: "toilet",
    nameSv: "WC / Toalett",
    nameRu: "Унитаз",
    priceSek: 4900,
    widthM: 0.5,
    depthM: 0.75,
  },
  {
    id: "shower-cabin",
    category: "bath",
    kind: "shower",
    nameSv: "Duschhörna",
    nameRu: "Душевая зона",
    priceSek: 8900,
    widthM: 1.0,
    depthM: 1.0,
  },
  {
    id: "hand-sink",
    category: "bath",
    kind: "sink",
    nameSv: "Handfat / Tvättställ",
    nameRu: "Рукомойник / Раковина",
    priceSek: 2800,
    widthM: 0.6,
    depthM: 0.5,
  },
  {
    id: "shower-handset",
    category: "bath",
    kind: "shower-head",
    nameSv: "Duschmunstycke & slang",
    nameRu: "Душевая лейка и стойка",
    priceSek: 1450,
    widthM: 0.25,
    depthM: 0.5,
  },

  // Стены, двери, окна
  {
    id: "inner-wall",
    category: "structure",
    kind: "wall",
    nameSv: "Innervägg",
    nameRu: "Стена / перегородка",
    priceSek: 2200,
    widthM: 1.5,
    depthM: 0.25,
  },
  {
    id: "room-door",
    category: "structure",
    kind: "door",
    nameSv: "Innerdörr",
    nameRu: "Дверь (с зоной открывания)",
    priceSek: 3600,
    widthM: 0.9,
    depthM: 0.9,
  },
  {
    id: "room-window",
    category: "structure",
    kind: "window",
    nameSv: "Fönster",
    nameRu: "Окно",
    priceSek: 4400,
    widthM: 1.25,
    depthM: 0.25,
  },
];

const BASE_PX_PER_METER = 72;
const GRID_STEP_M = 0.25;
const STORAGE_KEY = "roombudget_studio_v2";

function getEffectiveSize(
  item: CatalogElement,
  rotation: PlacedElement["rotation"],
) {
  const isSwapped = rotation === 90 || rotation === 270;
  return {
    w: isSwapped ? item.depthM : item.widthM,
    h: isSwapped ? item.widthM : item.depthM,
  };
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function snapToGrid(val: number, step: number) {
  return Math.round(val / step) * step;
}

function formatSek(value: number) {
  return `${Math.round(value).toLocaleString("sv-SE")} SEK`;
}

/** Векторная отрисовка элементов ВИД СВЕРХУ */
const ElementTopViewSvg: React.FC<{ kind: ElementKind }> = ({ kind }) => {
  switch (kind) {
    case "sofa":
      return (
        <svg
          viewBox="0 0 220 90"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="6"
            y="6"
            width="208"
            height="78"
            rx="14"
            fill="#cbd5e1"
            stroke="#1e293b"
            strokeWidth="2.5"
          />
          <rect
            x="14"
            y="10"
            width="192"
            height="20"
            rx="8"
            fill="#94a3b8"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="12"
            width="24"
            height="66"
            rx="8"
            fill="#a8b5c7"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <rect
            x="188"
            y="12"
            width="24"
            height="66"
            rx="8"
            fill="#a8b5c7"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <rect
            x="36"
            y="33"
            width="48"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <rect
            x="86"
            y="33"
            width="48"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <rect
            x="136"
            y="33"
            width="48"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#475569"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "coffee-table":
      return (
        <svg
          viewBox="0 0 120 60"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="4"
            y="4"
            width="112"
            height="52"
            rx="9"
            fill="#d9a066"
            stroke="#78350f"
            strokeWidth="2.5"
          />
          <rect
            x="12"
            y="12"
            width="96"
            height="36"
            rx="5"
            fill="#e7bc8c"
            stroke="#92400e"
            strokeWidth="1.3"
            strokeDasharray="5 4"
          />
        </svg>
      );

    case "dining-set":
      return (
        <svg
          viewBox="0 0 180 150"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="34"
            y="6"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <rect
            x="104"
            y="6"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <rect
            x="34"
            y="120"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <rect
            x="104"
            y="120"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#1e293b"
            strokeWidth="2"
          />
          <rect
            x="14"
            y="34"
            width="152"
            height="82"
            rx="10"
            fill="#e2c290"
            stroke="#78350f"
            strokeWidth="2.5"
          />
        </svg>
      );

    case "bookshelf":
      return (
        <svg
          viewBox="0 0 100 40"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="3"
            y="3"
            width="94"
            height="34"
            rx="4"
            fill="#f1f5f9"
            stroke="#1e293b"
            strokeWidth="2.5"
          />
          <line
            x1="26"
            y1="4"
            x2="26"
            y2="36"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <line
            x1="50"
            y1="4"
            x2="50"
            y2="36"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <line
            x1="74"
            y1="4"
            x2="74"
            y2="36"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <line x1="4" y1="6" x2="96" y2="6" stroke="#0f172a" strokeWidth="3" />
        </svg>
      );

    case "floor-lamp":
      return (
        <svg
          viewBox="0 0 80 80"
          className="w-full h-full select-none pointer-events-none"
        >
          <circle cx="40" cy="40" r="32" fill="#fef08a" opacity="0.35" />
          <circle
            cx="40"
            cy="40"
            r="17"
            fill="#fde047"
            stroke="#854d0e"
            strokeWidth="2.2"
          />
          <circle
            cx="40"
            cy="40"
            r="6"
            fill="#fef9c3"
            stroke="#854d0e"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "toilet":
      return (
        <svg
          viewBox="0 0 80 120"
          className="w-full h-full select-none pointer-events-none"
        >
          {/* Бачок */}
          <rect
            x="12"
            y="6"
            width="56"
            height="24"
            rx="5"
            fill="#f8fafc"
            stroke="#1e293b"
            strokeWidth="2.5"
          />
          {/* Чаша */}
          <ellipse
            cx="40"
            cy="70"
            rx="22"
            ry="38"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="2.5"
          />
          <ellipse
            cx="40"
            cy="68"
            rx="14"
            ry="25"
            fill="#e0f2fe"
            stroke="#64748b"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "shower":
      return (
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="4"
            y="4"
            width="112"
            height="112"
            rx="8"
            fill="#e0f2fe"
            fillOpacity="0.55"
            stroke="#0284c7"
            strokeWidth="2.5"
          />
          <line
            x1="12"
            y1="12"
            x2="108"
            y2="108"
            stroke="#38bdf8"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
          <circle
            cx="32"
            cy="32"
            r="10"
            fill="#f8fafc"
            stroke="#0369a1"
            strokeWidth="2"
          />
          <circle cx="32" cy="32" r="3" fill="#0284c7" />
        </svg>
      );

    case "sink":
      return (
        <svg
          viewBox="0 0 100 80"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="6"
            y="8"
            width="88"
            height="64"
            rx="14"
            fill="#ffffff"
            stroke="#1e293b"
            strokeWidth="2.5"
          />
          <ellipse
            cx="50"
            cy="44"
            rx="28"
            ry="18"
            fill="#e0f2fe"
            stroke="#475569"
            strokeWidth="1.8"
          />
          <circle cx="50" cy="44" r="3.5" fill="#334155" />
          <circle
            cx="50"
            cy="18"
            r="4"
            fill="#94a3b8"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "shower-head":
      return (
        <svg
          viewBox="0 0 60 110"
          className="w-full h-full select-none pointer-events-none"
        >
          {/* Крепление на стене */}
          <rect
            x="18"
            y="8"
            width="24"
            height="14"
            rx="3"
            fill="#94a3b8"
            stroke="#1e293b"
            strokeWidth="2"
          />
          {/* Шланг */}
          <path
            d="M30 22 C 48 42, 48 64, 30 80"
            fill="none"
            stroke="#334155"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Лейка */}
          <ellipse
            cx="30"
            cy="88"
            rx="13"
            ry="11"
            fill="#e2e8f0"
            stroke="#1e293b"
            strokeWidth="2.2"
          />
          <circle cx="26" cy="88" r="1.5" fill="#0284c7" />
          <circle cx="30" cy="88" r="1.5" fill="#0284c7" />
          <circle cx="34" cy="88" r="1.5" fill="#0284c7" />
        </svg>
      );

    case "wall":
      return (
        <svg
          viewBox="0 0 200 32"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="2"
            y="2"
            width="196"
            height="28"
            rx="2"
            fill="#334155"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <line
            x1="12"
            y1="28"
            x2="36"
            y2="4"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1="48"
            y1="28"
            x2="72"
            y2="4"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1="84"
            y1="28"
            x2="108"
            y2="4"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1="120"
            y1="28"
            x2="144"
            y2="4"
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <line
            x1="156"
            y1="28"
            x2="180"
            y2="4"
            stroke="#64748b"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "door":
      return (
        <svg
          viewBox="0 0 110 110"
          className="w-full h-full select-none pointer-events-none"
        >
          {/* Дуга открывания */}
          <path
            d="M 10 100 A 90 90 0 0 1 100 10"
            fill="none"
            stroke="#64748b"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
          {/* Полотно двери */}
          <line
            x1="10"
            y1="100"
            x2="10"
            y2="10"
            stroke="#1e293b"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="4" y="96" width="12" height="10" rx="2" fill="#0f172a" />
        </svg>
      );

    case "window":
      return (
        <svg
          viewBox="0 0 150 32"
          className="w-full h-full select-none pointer-events-none"
        >
          <rect
            x="2"
            y="4"
            width="146"
            height="24"
            rx="2"
            fill="#bae6fd"
            stroke="#0369a1"
            strokeWidth="2.2"
          />
          <line
            x1="2"
            y1="16"
            x2="148"
            y2="16"
            stroke="#0284c7"
            strokeWidth="2"
          />
          <line
            x1="75"
            y1="4"
            x2="75"
            y2="28"
            stroke="#0284c7"
            strokeWidth="1.5"
          />
        </svg>
      );
  }
};

export function App() {
  const [roomLengthM, setRoomLengthM] = useState<number>(5.0);
  const [roomWidthM, setRoomWidthM] = useState<number>(4.5);
  const [activeTab, setActiveTab] = useState<ElementCategory>("furniture");
  const [zoom, setZoom] = useState<number>(1); // 0.5 .. 2.0
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fileMenuOpen, setFileMenuOpen] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const [items, setItems] = useState<PlacedElement[]>([
    {
      instanceId: "init-1",
      catalogId: "sofa-3",
      xM: 0.5,
      yM: 0.5,
      rotation: 0,
    },
    {
      instanceId: "init-2",
      catalogId: "coffee-table",
      xM: 1.0,
      yM: 1.5,
      rotation: 0,
    },
    {
      instanceId: "init-3",
      catalogId: "dining-4",
      xM: 2.5,
      yM: 2.0,
      rotation: 0,
    },
  ]);

  const roomRef = useRef<HTMLDivElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const dragItemRef = useRef<{
    instanceId: string;
    offsetXM: number;
    offsetYM: number;
  } | null>(null);

  const panDragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const safeLengthM = clamp(
    Number.isFinite(roomLengthM) ? roomLengthM : 5.0,
    2,
    15,
  );
  const safeWidthM = clamp(
    Number.isFinite(roomWidthM) ? roomWidthM : 4.5,
    2,
    15,
  );
  const pxPerMeter = BASE_PX_PER_METER * zoom;

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const catalogMap = useMemo(() => {
    const map = new Map<string, CatalogElement>();
    CATALOG.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const filteredCatalog = useMemo(
    () => CATALOG.filter((el) => el.category === activeTab),
    [activeTab],
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.instanceId === selectedId) ?? null,
    [items, selectedId],
  );

  const selectedCatalog = selectedItem
    ? (catalogMap.get(selectedItem.catalogId) ?? null)
    : null;

  const addElement = (catalogItem: CatalogElement) => {
    const newId = `${catalogItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const offset = (items.length % 5) * 0.25;
    const maxX = Math.max(0, safeLengthM - catalogItem.widthM);
    const maxY = Math.max(0, safeWidthM - catalogItem.depthM);

    const newItem: PlacedElement = {
      instanceId: newId,
      catalogId: catalogItem.id,
      xM: clamp(snapToGrid(0.5 + offset, GRID_STEP_M), 0, maxX),
      yM: clamp(snapToGrid(0.5 + offset, GRID_STEP_M), 0, maxY),
      rotation: 0,
    };

    setItems((prev) => [...prev, newItem]);
    setSelectedId(newId);
  };

  const rotateItem = (instanceId: string) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.instanceId !== instanceId) return it;
        const cat = catalogMap.get(it.catalogId);
        if (!cat) return it;
        const nextRot = ((it.rotation + 90) % 360) as PlacedElement["rotation"];
        const { w, h } = getEffectiveSize(cat, nextRot);
        return {
          ...it,
          rotation: nextRot,
          xM: clamp(it.xM, 0, Math.max(0, safeLengthM - w)),
          yM: clamp(it.yM, 0, Math.max(0, safeWidthM - h)),
        };
      }),
    );
  };

  const deleteInstance = (instanceId: string) => {
    setItems((prev) => prev.filter((it) => it.instanceId !== instanceId));
    if (selectedId === instanceId) setSelectedId(null);
  };

  const removeOneByCatalogId = (catalogId: string) => {
    setItems((prev) => {
      const idx = [...prev]
        .reverse()
        .findIndex((i) => i.catalogId === catalogId);
      if (idx === -1) return prev;
      const realIndex = prev.length - 1 - idx;
      const copy = [...prev];
      copy.splice(realIndex, 1);
      return copy;
    });
  };

  const removeAllByCatalogId = (catalogId: string) => {
    setItems((prev) => prev.filter((i) => i.catalogId !== catalogId));
  };

  // Меню "Файл"
  const handleSaveLocal = () => {
    const payload: SavedProjectPayload = {
      version: 2,
      roomLengthM: safeLengthM,
      roomWidthM: safeWidthM,
      items,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setFileMenuOpen(false);
    showNotice("Проект сохранён");
  };

  const handleLoadLocal = () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      showNotice("Сохранённых проектов нет");
      setFileMenuOpen(false);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as SavedProjectPayload;
      setRoomLengthM(parsed.roomLengthM ?? 5.0);
      setRoomWidthM(parsed.roomWidthM ?? 4.5);
      setItems(Array.isArray(parsed.items) ? parsed.items : []);
      setSelectedId(null);
      setFileMenuOpen(false);
      showNotice("Проект загружен");
    } catch {
      showNotice("Ошибка чтения файла");
    }
  };

  const handleExportJson = () => {
    const payload: SavedProjectPayload = {
      version: 2,
      roomLengthM: safeLengthM,
      roomWidthM: safeWidthM,
      items,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roombudget-${safeLengthM}x${safeWidthM}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFileMenuOpen(false);
    showNotice("Экспортирован .json");
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SavedProjectPayload;
        if (parsed.roomLengthM) setRoomLengthM(parsed.roomLengthM);
        if (parsed.roomWidthM) setRoomWidthM(parsed.roomWidthM);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        setSelectedId(null);
        showNotice(`Импортирован: ${file.name}`);
      } catch {
        showNotice("Некорректный файл");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
    setFileMenuOpen(false);
  };

  const handleNewProject = () => {
    setRoomLengthM(5.0);
    setRoomWidthM(4.5);
    setItems([]);
    setSelectedId(null);
    setPanOffset({ x: 0, y: 0 });
    setZoom(1);
    setFileMenuOpen(false);
    showNotice("Новый чистый план");
  };

  // Перетаскивание элемента по комнате с учётом текущего зума
  const handlePointerDownItem = (
    e: React.PointerEvent,
    item: PlacedElement,
  ) => {
    e.stopPropagation();
    const cat = catalogMap.get(item.catalogId);
    const rect = roomRef.current?.getBoundingClientRect();
    if (!cat || !rect) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(item.instanceId);

    const pointerXM = (e.clientX - rect.left) / pxPerMeter;
    const pointerYM = (e.clientY - rect.top) / pxPerMeter;

    dragItemRef.current = {
      instanceId: item.instanceId,
      offsetXM: pointerXM - item.xM,
      offsetYM: pointerYM - item.yM,
    };
  };

  const handlePointerDownCanvas = (e: React.PointerEvent) => {
    setSelectedId(null);
    setFileMenuOpen(false);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    panDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: panOffset.x,
      origY: panOffset.y,
    };
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent) => {
    if (dragItemRef.current && roomRef.current) {
      const drag = dragItemRef.current;
      const rect = roomRef.current.getBoundingClientRect();
      const pointerXM = (e.clientX - rect.left) / pxPerMeter;
      const pointerYM = (e.clientY - rect.top) / pxPerMeter;

      setItems((prev) =>
        prev.map((it) => {
          if (it.instanceId !== drag.instanceId) return it;
          const cat = catalogMap.get(it.catalogId);
          if (!cat) return it;
          const { w, h } = getEffectiveSize(cat, it.rotation);

          const snappedX = snapToGrid(pointerXM - drag.offsetXM, GRID_STEP_M);
          const snappedY = snapToGrid(pointerYM - drag.offsetYM, GRID_STEP_M);

          return {
            ...it,
            xM: clamp(snappedX, 0, Math.max(0, safeLengthM - w)),
            yM: clamp(snappedY, 0, Math.max(0, safeWidthM - h)),
          };
        }),
      );
      return;
    }

    if (panDragRef.current) {
      const dx = e.clientX - panDragRef.current.startX;
      const dy = e.clientY - panDragRef.current.startY;
      setPanOffset({
        x: panDragRef.current.origX + dx,
        y: panDragRef.current.origY + dy,
      });
    }
  };

  const handlePointerUpAny = () => {
    dragItemRef.current = null;
    panDragRef.current = null;
  };

  const handleWheelZoom = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.altKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      setZoom((prev) =>
        clamp(
          Number((prev + (e.deltaY < 0 ? 0.1 : -0.1)).toFixed(2)),
          0.5,
          2.0,
        ),
      );
    }
  };

  // Смета
  const quoteLines = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((it) =>
      counts.set(it.catalogId, (counts.get(it.catalogId) ?? 0) + 1),
    );

    return Array.from(counts.entries())
      .map(([catalogId, qty]) => {
        const cat = catalogMap.get(catalogId);
        if (!cat) return null;
        return {
          catalog: cat,
          qty,
          lineTotalSek: cat.priceSek * qty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [items, catalogMap]);

  const subtotalExclMoms = quoteLines.reduce(
    (sum, l) => sum + l.lineTotalSek,
    0,
  );
  const moms25 = subtotalExclMoms * 0.25;
  const totalInclMoms = subtotalExclMoms + moms25;
  const totalUnits = items.length;
  const areaSqM = (safeLengthM * safeWidthM).toFixed(1);

  const gridCellPx = pxPerMeter * GRID_STEP_M;

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-900 flex flex-col">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body, .print-root { background: #ffffff !important; padding: 0 !important; }
          .print-main { display: block !important; max-width: 100% !important; }
          .print-section { border: none !important; box-shadow: none !important; margin-bottom: 16px; }
        }
      `}</style>

      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportFileChange}
        className="hidden"
      />

      {/* Насыщенная профессиональная шапка студии */}
      <header className="no-print bg-slate-900 text-white border-b border-slate-800 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 relative z-30 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-center text-sm shadow-xs">
              RB
            </div>
            <div>
              <div className="text-sm font-bold tracking-wide flex items-center gap-2">
                <span>RoomBudget Studio</span>
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                  CAD & Offert
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Скандинавский планировщик помещений и смет • SEK / Moms 25%
              </div>
            </div>
          </div>

          {/* Меню Файл */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setFileMenuOpen((o) => !o)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100 border border-slate-700 cursor-pointer transition"
            >
              Файл ▾
            </button>

            {fileMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 mt-1.5 w-52 bg-white text-slate-800 border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 text-xs"
              >
                <button
                  type="button"
                  onClick={handleNewProject}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-100 cursor-pointer font-medium"
                >
                  Новый проект
                </button>
                <button
                  type="button"
                  onClick={handleSaveLocal}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-100 cursor-pointer"
                >
                  Сохранить в браузере
                </button>
                <button
                  type="button"
                  onClick={handleLoadLocal}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-100 cursor-pointer"
                >
                  Открыть сохранённый
                </button>
                <hr className="my-1 border-slate-100" />
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-100 cursor-pointer"
                >
                  Экспорт (.json)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFileMenuOpen(false);
                    importInputRef.current?.click();
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-100 cursor-pointer"
                >
                  Импорт (.json)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Сводка проекта в шапке */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {statusNotice && (
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-full font-medium">
              {statusNotice}
            </span>
          )}
          <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-slate-200">
            Площадь: <strong className="text-white">{areaSqM} м²</strong>
          </span>
          <span className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-slate-200">
            Элементов: <strong className="text-white">{totalUnits}</strong>
          </span>
          <span className="bg-amber-400/15 border border-amber-400/40 px-3 py-1 rounded-full text-amber-300 font-semibold">
            Итого: {formatSek(totalInclMoms)}
          </span>
        </div>
      </header>
      {/* Основная 3-колоночная рабочая область */}
      <main className="print-root flex-1 p-4 max-w-[1720px] w-full mx-auto flex flex-col">
        <div className="print-main grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          {/* Левая колонка: Размеры + Вкладки каталога */}
          <section className="no-print print-section lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col gap-3.5 max-h-[calc(100vh-88px)] overflow-y-auto">
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Размеры помещения
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col text-xs font-medium text-slate-600 gap-1">
                  Длина (м)
                  <input
                    type="number"
                    step="0.5"
                    min="2"
                    max="15"
                    value={roomLengthM}
                    onChange={(e) => setRoomLengthM(parseFloat(e.target.value))}
                    className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </label>
                <label className="flex flex-col text-xs font-medium text-slate-600 gap-1">
                  Ширина (м)
                  <input
                    type="number"
                    step="0.5"
                    min="2"
                    max="15"
                    value={roomWidthM}
                    onChange={(e) => setRoomWidthM(parseFloat(e.target.value))}
                    className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </label>
              </div>
            </div>

            {/* Вкладки каталога */}
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Разделы элементов
              </h2>
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveTab("furniture")}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    activeTab === "furniture"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Мебель
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("bath")}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    activeTab === "bath"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Санузел
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("structure")}
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold cursor-pointer transition ${
                    activeTab === "structure"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Стены/Окна
                </button>
              </div>
            </div>

            {/* Карточки элементов: вид сверху -> название/размер/цена -> кнопка Добавить */}
            <div className="flex flex-col gap-3">
              {filteredCatalog.map((item) => (
                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-3 flex flex-col gap-2.5 bg-slate-50/50 hover:border-slate-300 transition"
                >
                  <div className="w-full h-24 bg-white rounded-lg border border-slate-200/80 p-3 flex items-center justify-center">
                    <div className="w-36 h-16 flex items-center justify-center">
                      <ElementTopViewSvg kind={item.kind} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {item.nameSv}
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        {formatSek(item.priceSek)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">{item.nameRu}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Размер: {item.widthM} × {item.depthM} м
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addElement(item)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2 rounded-lg cursor-pointer transition"
                  >
                    + Добавить на план
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Центральная колонка: Бесконечный холст + управление масштабом и выбранным объектом */}
          <section className="print-section lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-xs p-3 flex flex-col gap-2">
            {/* Панель управления сценой и масштабом */}
            <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1 py-0.5">
              <div className="flex items-center gap-2 min-h-7">
                {selectedItem && selectedCatalog ? (
                  <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg text-xs">
                    <span className="font-bold text-blue-950">
                      {selectedCatalog.nameSv} ({selectedItem.rotation}°)
                    </span>
                    <button
                      type="button"
                      onClick={() => rotateItem(selectedItem.instanceId)}
                      className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                    >
                      ↻ 90°
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteInstance(selectedItem.instanceId)}
                      className="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-semibold cursor-pointer"
                    >
                      Удалить
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">
                    Тяните фон для сдвига • Колёсико мыши или кнопки справа —
                    масштаб
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) =>
                      clamp(Number((z - 0.1).toFixed(2)), 0.5, 2.0),
                    )
                  }
                  className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                  title="Уменьшить"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="px-2 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold cursor-pointer"
                  title="Сбросить масштаб 100%"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) =>
                      clamp(Number((z + 0.1).toFixed(2)), 0.5, 2.0),
                    )
                  }
                  className="w-7 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                  title="Увеличить"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanOffset({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                  className="ml-1 px-2.5 h-7 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  ⌖ Центр
                </button>
              </div>
            </div>
            {/* Бесконечное поле с сеткой */}
            <div
              onWheel={handleWheelZoom}
              onPointerDown={handlePointerDownCanvas}
              onPointerMove={handlePointerMoveCanvas}
              onPointerUp={handlePointerUpAny}
              onPointerCancel={handlePointerUpAny}
              style={{
                backgroundPosition: `${panOffset.x}px ${panOffset.y}px`,
                backgroundSize: `${gridCellPx}px ${gridCellPx}px`,
                backgroundImage:
                  "linear-gradient(to right, rgba(100,116,139,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(100,116,139,0.2) 1px, transparent 1px)",
              }}
              className="relative flex-1 min-h-[560px] rounded-xl border border-slate-200 bg-[#f8fafc] overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <div
                onPointerDown={(e) => e.stopPropagation()}
                style={{
                  transform: `translate(calc(-50% + ${panOffset.x}px), calc(-50% + ${panOffset.y}px))`,
                }}
                className="absolute left-1/2 top-1/2 flex flex-col items-center"
              >
                <div className="text-xs font-bold text-slate-700 mb-1.5 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                  {safeLengthM.toFixed(1)} m
                </div>

                <div className="flex items-center">
                  <div className="text-xs font-bold text-slate-700 mr-2 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                    {safeWidthM.toFixed(1)} m
                  </div>

                  {/* Границы помещения */}
                  <div
                    ref={roomRef}
                    onClick={() => setSelectedId(null)}
                    style={{
                      width: `${safeLengthM * pxPerMeter}px`,
                      height: `${safeWidthM * pxPerMeter}px`,
                      backgroundSize: `${gridCellPx}px ${gridCellPx}px`,
                      backgroundImage:
                        "linear-gradient(to right, rgba(71,85,105,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(71,85,105,0.22) 1px, transparent 1px)",
                    }}
                    className="relative bg-white border-[3px] border-slate-900 shadow-md cursor-default overflow-hidden"
                  >
                    {items.map((item) => {
                      const cat = catalogMap.get(item.catalogId);
                      if (!cat) return null;

                      const { w, h } = getEffectiveSize(cat, item.rotation);
                      const isSelected = selectedId === item.instanceId;

                      const boxWidthPx = w * pxPerMeter;
                      const boxHeightPx = h * pxPerMeter;
                      const rawWidthPx = cat.widthM * pxPerMeter;
                      const rawHeightPx = cat.depthM * pxPerMeter;

                      return (
                        <div
                          key={item.instanceId}
                          onPointerDown={(e) => handlePointerDownItem(e, item)}
                          style={{
                            left: `${item.xM * pxPerMeter}px`,
                            top: `${item.yM * pxPerMeter}px`,
                            width: `${boxWidthPx}px`,
                            height: `${boxHeightPx}px`,
                          }}
                          className={`absolute cursor-grab active:cursor-grabbing rounded transition-shadow ${
                            isSelected
                              ? "ring-2 ring-blue-600 bg-blue-500/10 z-20"
                              : "hover:ring-1 hover:ring-slate-500 z-10"
                          }`}
                        >
                          <div
                            style={{
                              width: `${rawWidthPx}px`,
                              height: `${rawHeightPx}px`,
                              position: "absolute",
                              left: "50%",
                              top: "50%",
                              transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                            }}
                          >
                            <ElementTopViewSvg kind={cat.kind} />
                          </div>

                          <button
                            type="button"
                            title="Повернуть на 90°"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              rotateItem(item.instanceId);
                            }}
                            className="no-print absolute top-0.5 right-0.5 w-5 h-5 rounded bg-slate-900/85 hover:bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center cursor-pointer z-30"
                          >
                            ↻
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Правая колонка: Смета (Offert) */}
          <section className="print-section lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Смета (Offert)
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {totalUnits} шт.
                </span>
              </div>

              {quoteLines.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  Выберите элементы слева и добавьте на план
                </p>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-[430px] overflow-y-auto pr-1">
                  {quoteLines.map(({ catalog, qty, lineTotalSek }) => (
                    <div
                      key={catalog.id}
                      className="border border-slate-200/80 bg-slate-50/80 rounded-xl p-2.5 flex flex-col gap-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {catalog.nameSv}
                          </div>
                          <div className="text-xs font-semibold text-slate-600">
                            {formatSek(lineTotalSek)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAllByCatalogId(catalog.id)}
                          className="no-print text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                        >
                          Удалить
                        </button>
                      </div>

                      <div className="no-print flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => removeOneByCatalogId(catalog.id)}
                          className="w-6 h-6 rounded border border-slate-300 bg-white text-xs font-bold hover:bg-slate-100 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="text-xs font-bold min-w-5 text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => addElement(catalog)}
                          className="w-6 h-6 rounded border border-slate-300 bg-white text-xs font-bold hover:bg-slate-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-3 flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between text-slate-600 text-xs">
                <span>Summa exkl. moms</span>
                <span className="font-medium">
                  {formatSek(subtotalExclMoms)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 text-xs">
                <span>Moms (25%)</span>
                <span className="font-medium">{formatSek(moms25)}</span>
              </div>
              <div className="flex justify-between font-extrabold text-base text-slate-900 pt-1.5 border-t border-slate-100">
                <span>Totalt inkl. moms</span>
                <span>{formatSek(totalInclMoms)}</span>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="no-print mt-3 w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold py-2.5 rounded-xl cursor-pointer transition"
              >
                Ladda ner / Skriv ut offert (PDF)
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
