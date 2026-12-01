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
  widthM: number; // в метрах при повороте 0°
  depthM: number; // в метрах при повороте 0°
}

interface PlacedItem {
  instanceId: string;
  catalogId: string;
  xM: number; // координата левого верхнего угла в метрах от левого края комнаты
  yM: number; // координата левого верхнего угла в метрах от верхнего края комнаты
  rotation: 0 | 90 | 180 | 270;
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

const PIXELS_PER_METER = 95; // масштаб: 1 метр = 95 px на экране
const GRID_STEP_M = 0.25; // шаг привязки при перетаскивании (25 см)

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

/** Векторная отрисовка мебели ВИД СВЕРХУ (в координатах исходного 0° прямоугольника) */
const FurnitureTopViewSvg: React.FC<{ kind: FurnitureKind }> = ({ kind }) => {
  switch (kind) {
    case "sofa":
      return (
        <svg
          viewBox="0 0 220 90"
          className="w-full h-full select-none pointer-events-none"
        >
          {/* Каркас и спинка */}
          <rect
            x="6"
            y="6"
            width="208"
            height="78"
            rx="12"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2.5"
          />
          {/* Спинка сзади */}
          <rect
            x="14"
            y="10"
            width="192"
            height="20"
            rx="7"
            fill="#94a3b8"
            stroke="#475569"
            strokeWidth="2"
          />
          {/* Подлокотники */}
          <rect
            x="8"
            y="12"
            width="22"
            height="66"
            rx="7"
            fill="#a8b5c7"
            stroke="#475569"
            strokeWidth="2"
          />
          <rect
            x="190"
            y="12"
            width="22"
            height="66"
            rx="7"
            fill="#a8b5c7"
            stroke="#475569"
            strokeWidth="2"
          />
          {/* 3 подушки сиденья */}
          <rect
            x="34"
            y="33"
            width="49"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="1.8"
          />
          <rect
            x="86"
            y="33"
            width="49"
            height="43"
            rx="6"
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="1.8"
          />
          <rect
            x="138"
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
          className="w-full h-full select-none pointer-events-none"
        >
          {/* Тень */}
          <rect
            x="6"
            y="8"
            width="108"
            height="46"
            rx="8"
            fill="#0f172a"
            opacity="0.12"
          />
          {/* Столешница из дуба */}
          <rect
            x="4"
            y="4"
            width="112"
            height="52"
            rx="8"
            fill="#d9a066"
            stroke="#78350f"
            strokeWidth="2.5"
          />
          {/* Фаска / текстура дерева */}
          <rect
            x="11"
            y="11"
            width="98"
            height="38"
            rx="5"
            fill="#e5b582"
            stroke="#92400e"
            strokeWidth="1.2"
            strokeDasharray="6 4"
          />
        </svg>
      );

    case "dining-set":
      return (
        <svg
          viewBox="0 0 180 150"
          className="w-full h-full select-none pointer-events-none"
        >
          {/* Стулья сверху */}
          <rect
            x="34"
            y="6"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2"
          />
          <rect
            x="104"
            y="6"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2"
          />
          {/* Стулья снизу */}
          <rect
            x="34"
            y="120"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2"
          />
          <rect
            x="104"
            y="120"
            width="42"
            height="24"
            rx="6"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="2"
          />
          {/* Обеденный стол в центре */}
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
            x1="22"
            y1="42"
            x2="158"
            y2="108"
            stroke="#b45309"
            strokeWidth="0.8"
            opacity="0.25"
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
            stroke="#334155"
            strokeWidth="2.5"
          />
          {/* Полки / перегородки */}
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
          {/* Задняя стенка у края */}
          <line x1="4" y1="6" x2="96" y2="6" stroke="#334155" strokeWidth="3" />
        </svg>
      );

    case "floor-lamp":
      return (
        <svg
          viewBox="0 0 80 80"
          className="w-full h-full select-none pointer-events-none"
        >
          {/* Круг света */}
          <circle cx="40" cy="40" r="34" fill="#fef08a" opacity="0.35" />
          {/* Основание */}
          <circle
            cx="40"
            cy="40"
            r="18"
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
  const [roomLengthM, setRoomLengthM] = useState<number>(4.5);
  const [roomWidthM, setRoomWidthM] = useState<number>(4.0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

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
      xM: 2.3,
      yM: 2.1,
      rotation: 0,
    },
  ]);

  const roomRef = useRef<HTMLDivElement | null>(null);

  // Состояние перетаскивания предмета по комнате
  const dragStateRef = useRef<{
    instanceId: string;
    offsetXM: number;
    offsetYM: number;
  } | null>(null);
  const nextFurnitureIdRef = useRef(0);

  const safeLengthM = clamp(
    Number.isFinite(roomLengthM) ? roomLengthM : 4.5,
    2,
    15,
  );
  const safeWidthM = clamp(
    Number.isFinite(roomWidthM) ? roomWidthM : 4.0,
    2,
    15,
  );

  const catalogMap = useMemo(() => {
    const map = new Map<string, CatalogItem>();
    CATALOG.forEach((c) => map.set(c.id, c));
    return map;
  }, []);

  const addFurniture = (catalogItem: CatalogItem) => {
    nextFurnitureIdRef.current += 1;
    const newId = `${catalogItem.id}-${nextFurnitureIdRef.current}`;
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

  // Pointer Events работают и с мышкой, и с тачскрином
  const handlePointerDownItem = (e: React.PointerEvent, item: PlacedItem) => {
    e.stopPropagation();
    const cat = catalogMap.get(item.catalogId);
    const rect = roomRef.current?.getBoundingClientRect();
    if (!cat || !rect) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setSelectedId(item.instanceId);

    const pointerXM = (e.clientX - rect.left) / PIXELS_PER_METER;
    const pointerYM = (e.clientY - rect.top) / PIXELS_PER_METER;

    dragStateRef.current = {
      instanceId: item.instanceId,
      offsetXM: pointerXM - item.xM,
      offsetYM: pointerYM - item.yM,
    };
  };

  const handlePointerMoveRoom = (e: React.PointerEvent) => {
    const drag = dragStateRef.current;
    const rect = roomRef.current?.getBoundingClientRect();
    if (!drag || !rect) return;

    const pointerXM = (e.clientX - rect.left) / PIXELS_PER_METER;
    const pointerYM = (e.clientY - rect.top) / PIXELS_PER_METER;

    setItems((prev) =>
      prev.map((it) => {
        if (it.instanceId !== drag.instanceId) return it;
        const cat = catalogMap.get(it.catalogId);
        if (!cat) return it;
        const { w, h } = getEffectiveSize(cat, it.rotation);

        const rawX = pointerXM - drag.offsetXM;
        const rawY = pointerYM - drag.offsetYM;

        const snappedX = snapToGrid(rawX, GRID_STEP_M);
        const snappedY = snapToGrid(rawY, GRID_STEP_M);

        return {
          ...it,
          xM: clamp(snappedX, 0, Math.max(0, safeLengthM - w)),
          yM: clamp(snappedY, 0, Math.max(0, safeWidthM - h)),
        };
      }),
    );
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
  };

  // Группировка для сметы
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

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      {/* Верхняя панель */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            RoomBudget Planner — Планировщик комнаты и смета
          </h1>
          <p className="text-xs text-slate-500">
            Перетаскивайте мебель прямо по плану • Шаг сетки: 0.25 м • Цены в
            SEK (Moms 25%)
          </p>
        </div>
        <div className="text-xs bg-slate-100 px-3 py-1.5 rounded-full text-slate-600 font-medium">
          Площадь: {areaSqM} м² • Предметов: {totalUnits} шт.
        </div>
      </header>

      {/* Основная 3-колоночная сетка */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1600px] w-full mx-auto">
        {/* Левая колонка: Размеры комнаты + Каталог */}
        <section className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-4 flex flex-col gap-4">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Размеры комнаты
            </h2>
            <div className="grid grid-cols-2 gap-3">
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

          <div className="flex flex-col gap-2.5 overflow-y-auto">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Каталог мебели
            </h2>
            {CATALOG.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2 hover:border-slate-300 transition"
              >
                <div className="w-12 h-10 shrink-0 bg-slate-50 rounded-lg p-1 flex items-center justify-center border border-slate-100">
                  <FurnitureTopViewSvg kind={item.kind} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">
                    {item.nameSv}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {item.nameRu}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {item.widthM} × {item.depthM} м • {formatSek(item.priceSek)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addFurniture(item)}
                  className="shrink-0 bg-slate-900 hover:bg-slate-700 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg cursor-pointer transition"
                >
                  + Добавить
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Центральная колонка: Интерактивный план комнаты */}
        <section
          onClick={() => setSelectedId(null)}
          className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-4 flex flex-col items-center justify-between gap-3 overflow-auto"
        >
          <div className="w-full flex items-center justify-between text-xs text-slate-500">
            <span>План комнаты (вид сверху)</span>
            <span>Сетка: 0.5 м (привязка 0.25 м)</span>
          </div>

          <div className="my-auto p-6 flex flex-col items-center">
            <div className="text-xs font-semibold text-slate-600 mb-1.5">
              {safeLengthM.toFixed(1)} m
            </div>

            <div className="flex items-center">
              <div className="text-xs font-semibold text-slate-600 mr-2 -rotate-90 whitespace-nowrap">
                {safeWidthM.toFixed(1)} m
              </div>

              {/* Сам холст комнаты */}
              <div
                ref={roomRef}
                onPointerMove={handlePointerMoveRoom}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: `${safeLengthM * PIXELS_PER_METER}px`,
                  height: `${safeWidthM * PIXELS_PER_METER}px`,
                  backgroundSize: `${PIXELS_PER_METER * 0.5}px ${PIXELS_PER_METER * 0.5}px`,
                  backgroundImage:
                    "linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)",
                }}
                className="relative bg-amber-50/40 border-2 border-slate-800 rounded-sm shadow-inner select-none touch-none"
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
                      className={`absolute cursor-grab active:cursor-grabbing group rounded-md transition-shadow ${
                        isSelected
                          ? "ring-2 ring-blue-600 z-20"
                          : "hover:ring-1 hover:ring-slate-500 z-10"
                      }`}
                    >
                      {/* Вращаем внутренний SVG-контейнер вокруг центра бокса */}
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

                      {/* Подпись и кнопка поворота при наведении или выборе */}
                      <div
                        className={`-top-6 left-0 right-0 flex items-center justify-between gap-1 px-1 pointer-events-none ${
                          isSelected
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        } transition-opacity`}
                      >
                        <span className="bg-slate-900/85 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap">
                          {cat.nameSv} ({item.rotation}°)
                        </span>
                      </div>

                      <button
                        type="button"
                        title="Повернуть на 90°"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          rotateItem(item.instanceId);
                        }}
                        className={`-top-2.5 -right-2.5 w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center shadow cursor-pointer ${
                          isSelected
                            ? "opacity-100"
                            : "opacity-0 group-hover:opacity-100"
                        } transition-opacity`}
                      >
                        ↻
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 text-center">
            Кликните по предмету, чтобы выделить его и повернуть кнопкой ↻, или
            перетащите в нужное место.
          </p>
        </section>

        {/* Правая колонка: Смета (Offert) */}
        <section className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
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
                        className="text-xs text-rose-600 hover:underline cursor-pointer"
                      >
                        Удалить
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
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
              className="mt-3 w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium py-2.5 rounded-xl cursor-pointer transition"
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
