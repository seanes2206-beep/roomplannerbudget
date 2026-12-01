import React, { useMemo, useRef, useState } from "react";

type FurnitureKind =
  | "sofa"
  | "coffee-table"
  | "dining-set"
  | "bookshelf"
  | "floor-lamp";

interface CatalogItem {
  id: string;
  kind: FurnitureKind;
  nameSv: string;
  nameRu: string;
  priceSek: number;
  widthM: number;
  depthM: number;
}

interface PlacedItem {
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
  items: PlacedItem[];
}

const CATALOG: CatalogItem[] = [
  {
    id: "sofa-3",
    kind: "sofa",
    nameSv: "Soffa 3-sits",
    nameRu: "Диван 3-местный",
    priceSek: 12500,
    widthM: 2.2,
    depthM: 0.9,
  },
  {
    id: "coffee-table",
    kind: "coffee-table",
    nameSv: "Soffbord ek",
    nameRu: "Журнальный столик, дуб",
    priceSek: 3200,
    widthM: 1.2,
    depthM: 0.6,
  },
  {
    id: "dining-4",
    kind: "dining-set",
    nameSv: "Matbord + 4 stolar",
    nameRu: "Обеденный стол и 4 стула",
    priceSek: 9800,
    widthM: 1.8,
    depthM: 1.5,
  },
  {
    id: "bookshelf",
    kind: "bookshelf",
    nameSv: "Bokhylla",
    nameRu: "Стеллаж",
    priceSek: 4500,
    widthM: 1.0,
    depthM: 0.4,
  },
  {
    id: "floor-lamp",
    kind: "floor-lamp",
    nameSv: "Golvlampa",
    nameRu: "Торшер",
    priceSek: 1850,
    widthM: 0.4,
    depthM: 0.4,
  },
];

const PIXELS_PER_METER = 76; // аккуратный масштаб (1 м = 76 px)
const GRID_STEP_M = 0.25; // шаг сетки и привязки: 25 см
const STORAGE_KEY = "roombudget_planner_project_v1";

function getEffectiveSize(item: CatalogItem, rotation: PlacedItem["rotation"]) {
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

/** Векторная отрисовка мебели ВИД СВЕРХУ (используется и на плане, и в карточках каталога) */
const FurnitureTopViewSvg: React.FC<{ kind: FurnitureKind }> = ({ kind }) => {
  switch (kind) {
    case "sofa":
      return (
        <svg
          viewBox="0 0 220 90"
          className="w-full h-full select-none pointer-events-none drop-shadow-xs"
        >
          <rect
            x="6"
            y="6"
            width="208"
            height="78"
            rx="14"
            fill="#cbd5e1"
            stroke="#334155"
            strokeWidth="2.5"
          />
          <rect
            x="14"
            y="10"
            width="192"
            height="20"
            rx="8"
            fill="#94a3b8"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="8"
            y="12"
            width="24"
            height="66"
            rx="8"
            fill="#a8b5c7"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="188"
            y="12"
            width="24"
            height="66"
            rx="8"
            fill="#a8b5c7"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="36"
            y="33"
            width="48"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="1.8"
          />
          <rect
            x="86"
            y="33"
            width="48"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="1.8"
          />
          <rect
            x="136"
            y="33"
            width="48"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="1.8"
          />
        </svg>
      );

    case "coffee-table":
      return (
        <svg
          viewBox="0 0 120 60"
          className="w-full h-full select-none pointer-events-none drop-shadow-xs"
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
          className="w-full h-full select-none pointer-events-none drop-shadow-xs"
        >
          <rect
            x="34"
            y="6"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="104"
            y="6"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="34"
            y="120"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#334155"
            strokeWidth="2"
          />
          <rect
            x="104"
            y="120"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#334155"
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
          <line
            x1="24"
            y1="44"
            x2="156"
            y2="106"
            stroke="#92400e"
            strokeWidth="0.9"
            opacity="0.25"
          />
        </svg>
      );

    case "bookshelf":
      return (
        <svg
          viewBox="0 0 100 40"
          className="w-full h-full select-none pointer-events-none drop-shadow-xs"
        >
          <rect
            x="3"
            y="3"
            width="94"
            height="34"
            rx="4"
            fill="#f1f5f9"
            stroke="#334155"
            strokeWidth="2.5"
          />
          <line
            x1="26"
            y1="4"
            x2="26"
            y2="36"
            stroke="#64748b"
            strokeWidth="1.8"
          />
          <line
            x1="50"
            y1="4"
            x2="50"
            y2="36"
            stroke="#64748b"
            strokeWidth="1.8"
          />
          <line
            x1="74"
            y1="4"
            x2="74"
            y2="36"
            stroke="#64748b"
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
  }
};

export function App() {
  const [roomLengthM, setRoomLengthM] = useState<number>(5.0);
  const [roomWidthM, setRoomWidthM] = useState<number>(4.5);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fileMenuOpen, setFileMenuOpen] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Смещение бесконечного холста (в пикселях)
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const [items, setItems] = useState<PlacedItem[]>([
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
      yM: 1.6,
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

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const catalogMap = useMemo(() => {
    const map = new Map<string, CatalogItem>();
    CATALOG.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const selectedItem = useMemo(
    () => items.find((i) => i.instanceId === selectedId) ?? null,
    [items, selectedId],
  );

  const selectedCatalog = selectedItem
    ? (catalogMap.get(selectedItem.catalogId) ?? null)
    : null;

  const addFurniture = (catalogItem: CatalogItem) => {
    const newId = `${catalogItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const offset = (items.length % 5) * 0.25;
    const maxX = Math.max(0, safeLengthM - catalogItem.widthM);
    const maxY = Math.max(0, safeWidthM - catalogItem.depthM);

    const newItem: PlacedItem = {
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
        const nextRot = ((it.rotation + 90) % 360) as PlacedItem["rotation"];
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

  // Меню "Файл": Сохранить, Экспорт JSON, Импорт JSON, Новый проект
  const handleSaveLocal = () => {
    const payload: SavedProjectPayload = {
      version: 1,
      roomLengthM: safeLengthM,
      roomWidthM: safeWidthM,
      items,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    setFileMenuOpen(false);
    showNotice("Проект сохранён в браузере");
  };

  const handleLoadLocal = () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      showNotice("Сохранённых проектов пока нет");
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
      showNotice("Сохранённый проект загружен");
    } catch {
      showNotice("Ошибка чтения сохранённого файла");
    }
  };

  const handleExportJson = () => {
    const payload: SavedProjectPayload = {
      version: 1,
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
    a.download = `room-plan-${safeLengthM}x${safeWidthM}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFileMenuOpen(false);
    showNotice("Экспортирован файл .json");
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
        showNotice("Некорректный JSON-файл");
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
    setFileMenuOpen(false);
    showNotice("Создан пустой проект");
  };

  // Перетаскивание мебели внутри комнаты
  const handlePointerDownItem = (e: React.PointerEvent, item: PlacedItem) => {
    e.stopPropagation();
    const cat = catalogMap.get(item.catalogId);
    const rect = roomRef.current?.getBoundingClientRect();
    if (!cat || !rect) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(item.instanceId);

    const pointerXM = (e.clientX - rect.left) / PIXELS_PER_METER;
    const pointerYM = (e.clientY - rect.top) / PIXELS_PER_METER;

    dragItemRef.current = {
      instanceId: item.instanceId,
      offsetXM: pointerXM - item.xM,
      offsetYM: pointerYM - item.yM,
    };
  };

  // Перетаскивание бесконечного поля (правая кнопка мыши / колесо / обычное перетаскивание по пустому фону)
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
      const pointerXM = (e.clientX - rect.left) / PIXELS_PER_METER;
      const pointerYM = (e.clientY - rect.top) / PIXELS_PER_METER;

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

  const gridCellPx = PIXELS_PER_METER * GRID_STEP_M; // клетка 0.25 м = 19 px

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      {/* Стили для аккуратной печати в PDF без обрезки комнаты */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body, .print-root { background: #ffffff !important; }
          .print-plan-box {
            transform: none !important;
            box-shadow: none !important;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportFileChange}
        className="hidden"
      />

      {/* Верхняя панель с меню Файл */}
      <header className="no-print bg-white border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 relative z-30">
        <div className="flex items-center gap-4">
          <div className="relative">
            <button
              type="button"
              onClick={() => setFileMenuOpen((o) => !o)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-800 cursor-pointer transition"
            >
              Файл ▾
            </button>

            {fileMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50 text-sm"
              >
                <button
                  type="button"
                  onClick={handleNewProject}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 cursor-pointer"
                >
                  Новый проект
                </button>
                <button
                  type="button"
                  onClick={handleSaveLocal}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 cursor-pointer"
                >
                  Сохранить в браузере
                </button>
                <button
                  type="button"
                  onClick={handleLoadLocal}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 cursor-pointer"
                >
                  Открыть сохранённый
                </button>
                <hr className="my-1 border-slate-100" />
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 cursor-pointer"
                >
                  Экспорт (.json)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFileMenuOpen(false);
                    importInputRef.current?.click();
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-slate-50 cursor-pointer"
                >
                  Импорт (.json)
                </button>
              </div>
            )}
          </div>

          <div>
            <h1 className="text-base font-semibold tracking-tight leading-tight">
              RoomBudget Studio
            </h1>
            <p className="text-[11px] text-slate-500">
              Сетка: 0.25 м • Перетаскивайте мебель и холст • Цены в SEK (Moms
              25%)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {statusNotice && (
            <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
              {statusNotice}
            </span>
          )}
          <span className="text-xs bg-slate-100 px-3 py-1.5 rounded-full text-slate-600 font-medium">
            {areaSqM} м² • {totalUnits} шт.
          </span>
        </div>
      </header>

      {/* Основная 3-колоночная компоновка */}
      <main className="print-root flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1680px] w-full mx-auto">
        {/* Левая колонка: Размеры + Каталог с крупным видом сверху, подписью и кнопкой снизу */}
        <section className="no-print lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-4 max-h-[calc(100vh-92px)] overflow-y-auto">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
              Размеры комнаты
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
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800"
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
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800"
                />
              </label>
            </div>
          </div>

          <hr className="border-slate-100" />

          <div className="flex flex-col gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Каталог мебели
            </h2>

            {CATALOG.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200 rounded-xl p-3 flex flex-col gap-2.5 bg-slate-50/40 hover:border-slate-300 transition"
              >
                {/* 1. Крупный вид мебели сверху */}
                <div className="w-full h-24 bg-white rounded-lg border border-slate-100 p-3 flex items-center justify-center">
                  <div className="w-36 h-16 flex items-center justify-center">
                    <FurnitureTopViewSvg kind={item.kind} />
                  </div>
                </div>

                {/* 2. Название, размер и цена */}
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {item.nameSv}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {formatSek(item.priceSek)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">{item.nameRu}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Размер: {item.widthM} × {item.depthM} м
                  </div>
                </div>

                {/* 3. Кнопка Добавить снизу */}
                <button
                  type="button"
                  onClick={() => addFurniture(item)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-2 rounded-lg cursor-pointer transition"
                >
                  + Добавить
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Центральная колонка: Бесконечная рабочая площадка + панель управления выбранным предметом */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-3 flex flex-col gap-2.5">
          {/* Панель инструментов над бесконечным полем */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              {selectedItem && selectedCatalog ? (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg text-xs">
                  <span className="font-semibold text-blue-950">
                    {selectedCatalog.nameSv} ({selectedItem.rotation}°)
                  </span>
                  <button
                    type="button"
                    onClick={() => rotateItem(selectedItem.instanceId)}
                    className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium cursor-pointer"
                  >
                    ↻ Повернуть 90°
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteInstance(selectedItem.instanceId)}
                    className="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-medium cursor-pointer"
                  >
                    Удалить
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-500">
                  Тяните фон для перемещения по площадке или кликните по мебели
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setPanOffset({ x: 0, y: 0 })}
              className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
            >
              ⌖ В центр
            </button>
          </div>

          {/* Бесконечная сетка */}
          <div
            onPointerDown={handlePointerDownCanvas}
            onPointerMove={handlePointerMoveCanvas}
            onPointerUp={handlePointerUpAny}
            onPointerCancel={handlePointerUpAny}
            style={{
              backgroundPosition: `${panOffset.x}px ${panOffset.y}px`,
              backgroundSize: `${gridCellPx}px ${gridCellPx}px`,
              backgroundImage:
                "linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)",
            }}
            className="print-plan-box relative flex-1 min-h-[540px] rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
          >
            {/* Контейнер комнаты, сдвигаемый вместе с бесконечным полем */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                transform: `translate(calc(-50% + ${panOffset.x}px), calc(-50% + ${panOffset.y}px))`,
              }}
              className="absolute left-1/2 top-1/2 flex flex-col items-center"
            >
              <div className="text-xs font-semibold text-slate-600 mb-1.5 bg-white/90 px-2 py-0.5 rounded border border-slate-200">
                {safeLengthM.toFixed(1)} m
              </div>

              <div className="flex items-center">
                <div className="text-xs font-semibold text-slate-600 mr-2 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200">
                  {safeWidthM.toFixed(1)} m
                </div>

                {/* Границы самой комнаты */}
                <div
                  ref={roomRef}
                  onClick={() => setSelectedId(null)}
                  style={{
                    width: `${safeLengthM * PIXELS_PER_METER}px`,
                    height: `${safeWidthM * PIXELS_PER_METER}px`,
                    backgroundSize: `${gridCellPx}px ${gridCellPx}px`,
                    backgroundImage:
                      "linear-gradient(to right, rgba(100,116,139,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(100,116,139,0.2) 1px, transparent 1px)",
                  }}
                  className="relative bg-amber-50/70 border-2 border-slate-800 shadow-sm cursor-default"
                >
                  {items.map((item) => {
                    const cat = catalogMap.get(item.catalogId);
                    if (!cat) return null;

                    const { w, h } = getEffectiveSize(cat, item.rotation);
                    const isSelected = selectedId === item.instanceId;

                    const boxWidthPx = w * PIXELS_PER_METER;
                    const boxHeightPx = h * PIXELS_PER_METER;
                    const rawWidthPx = cat.widthM * PIXELS_PER_METER;
                    const rawHeightPx = cat.depthM * PIXELS_PER_METER;

                    return (
                      <div
                        key={item.instanceId}
                        onPointerDown={(e) => handlePointerDownItem(e, item)}
                        style={{
                          left: `${item.xM * PIXELS_PER_METER}px`,
                          top: `${item.yM * PIXELS_PER_METER}px`,
                          width: `${boxWidthPx}px`,
                          height: `${boxHeightPx}px`,
                        }}
                        className={`absolute cursor-grab active:cursor-grabbing rounded transition-shadow ${
                          isSelected
                            ? "ring-2 ring-blue-600 bg-blue-500/5 z-20"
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
                          <FurnitureTopViewSvg kind={cat.kind} />
                        </div>

                        {/* Компактная кнопка поворота внутри верхнего угла предмета */}
                        <button
                          type="button"
                          title="Повернуть на 90°"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            rotateItem(item.instanceId);
                          }}
                          className="no-print absolute top-0.5 right-0.5 w-5 h-5 rounded bg-slate-900/80 hover:bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center cursor-pointer z-30"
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
        <section className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Смета (Offert)
              </h2>
              <span className="text-xs text-slate-400">{totalUnits} шт.</span>
            </div>

            {quoteLines.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">
                Добавьте мебель из каталога слева
              </p>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[420px] overflow-y-auto pr-1">
                {quoteLines.map(({ catalog, qty, lineTotalSek }) => (
                  <div
                    key={catalog.id}
                    className="border border-slate-100 bg-slate-50/70 rounded-xl p-2.5 flex flex-col gap-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold">
                          {catalog.nameSv}
                        </div>
                        <div className="text-xs text-slate-500">
                          {formatSek(lineTotalSek)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAllByCatalogId(catalog.id)}
                        className="no-print text-xs text-rose-600 hover:underline cursor-pointer"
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
                      <span className="text-xs font-semibold min-w-5 text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => addFurniture(catalog)}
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
              <span>{formatSek(subtotalExclMoms)}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-xs">
              <span>Moms (25%)</span>
              <span>{formatSek(moms25)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-slate-900 pt-1 border-t border-slate-100">
              <span>Totalt inkl. moms</span>
              <span>{formatSek(totalInclMoms)}</span>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="no-print mt-3 w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium py-2.5 rounded-xl cursor-pointer transition"
            >
              Ladda ner / Skriv ut offert (PDF)
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
