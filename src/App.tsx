import { useMemo, useState } from "react";

interface CatalogItem {
  id: string;
  titleSv: string;
  titleRu: string;
  priceSek: number;
  widthM: number;
  depthM: number;
  accentColor: string;
}

interface PlacedItem extends CatalogItem {
  instanceId: string;
  quantity: number;
  rotationDeg: number;
  xMeters: number;
  yMeters: number;
}

const VAT_RATE = 0.25;
const GRID_STEP_M = 0.5;

const CATALOG: CatalogItem[] = [
  {
    id: "soffa-3",
    titleSv: "Soffa 3-sits",
    titleRu: "Диван 3-местный",
    priceSek: 12500,
    widthM: 2.2,
    depthM: 0.9,
    accentColor: "#dce6df",
  },
  {
    id: "soffbord-ek",
    titleSv: "Soffbord ek",
    titleRu: "Журнальный столик, дуб",
    priceSek: 3200,
    widthM: 1.2,
    depthM: 0.6,
    accentColor: "#eadbc8",
  },
  {
    id: "matbord-4",
    titleSv: "Matbord + 4 stolar",
    titleRu: "Обеденный стол и 4 стула",
    priceSek: 9800,
    widthM: 1.8,
    depthM: 0.9,
    accentColor: "#dfe6ee",
  },
  {
    id: "bokhylla",
    titleSv: "Bokhylla",
    titleRu: "Стеллаж",
    priceSek: 4500,
    widthM: 1.0,
    depthM: 0.4,
    accentColor: "#e8e2d5",
  },
  {
    id: "golvlampa",
    titleSv: "Golvlampa",
    titleRu: "Торшер",
    priceSek: 1850,
    widthM: 0.4,
    depthM: 0.4,
    accentColor: "#f2e8cf",
  },
];

const INITIAL_PLACED: PlacedItem[] = [
  {
    ...CATALOG[0],
    instanceId: "init-soffa",
    quantity: 1,
    rotationDeg: 0,
    xMeters: 0.4,
    yMeters: 0.4,
  },
  {
    ...CATALOG[1],
    instanceId: "init-soffbord",
    quantity: 1,
    rotationDeg: 0,
    xMeters: 0.9,
    yMeters: 1.6,
  },
  {
    ...CATALOG[3],
    instanceId: "init-bokhylla",
    quantity: 1,
    rotationDeg: 90,
    xMeters: 3.6,
    yMeters: 0.5,
  },
];

function formatSek(amount: number): string {
  return `${new Intl.NumberFormat("sv-SE").format(Math.round(amount))} SEK`;
}

export function App() {
  const [lengthM, setLengthM] = useState<number>(5.0);
  const [widthM, setWidthM] = useState<number>(4.0);
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>(INITIAL_PLACED);

  const safeLength = Math.max(
    2,
    Math.min(15, Number.isFinite(lengthM) ? lengthM : 5),
  );
  const safeWidth = Math.max(
    2,
    Math.min(15, Number.isFinite(widthM) ? widthM : 4),
  );
  const areaSqM = useMemo(
    () => Number((safeLength * safeWidth).toFixed(1)),
    [safeLength, safeWidth],
  );

  const summary = useMemo(() => {
    const exklMoms = placedItems.reduce(
      (acc, item) => acc + item.priceSek * item.quantity,
      0,
    );
    const moms = exklMoms * VAT_RATE;
    const inklMoms = exklMoms + moms;
    return { exklMoms, moms, inklMoms };
  }, [placedItems]);

  function handleAddItem(catalogItem: CatalogItem) {
    setPlacedItems((prev) => {
      const existing = prev.find((item) => item.id === catalogItem.id);
      if (existing) {
        return prev.map((item) =>
          item.id === catalogItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      const index = prev.length;
      const xMeters = Math.min(
        Math.max(
          0.2,
          (index * 0.8) % Math.max(0.5, safeLength - catalogItem.widthM),
        ),
        Math.max(0, safeLength - catalogItem.widthM),
      );
      const yMeters = Math.min(
        Math.max(
          0.2,
          (index * 0.7) % Math.max(0.5, safeWidth - catalogItem.depthM),
        ),
        Math.max(0, safeWidth - catalogItem.depthM),
      );

      return [
        ...prev,
        {
          ...catalogItem,
          instanceId: `${catalogItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          quantity: 1,
          rotationDeg: 0,
          xMeters: Number(xMeters.toFixed(1)),
          yMeters: Number(yMeters.toFixed(1)),
        },
      ];
    });
  }

  function handleChangeQuantity(instanceId: string, delta: number) {
    setPlacedItems((prev) =>
      prev
        .map((item) =>
          item.instanceId === instanceId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function handleRotateItem(instanceId: string) {
    setPlacedItems((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId
          ? { ...item, rotationDeg: (item.rotationDeg + 90) % 360 }
          : item,
      ),
    );
  }

  function handleRemoveItem(instanceId: string) {
    setPlacedItems((prev) =>
      prev.filter((item) => item.instanceId !== instanceId),
    );
  }

  function handleDownloadPdf() {
    window.print();
  }

  // Масштаб плана комнаты: подстраивается под размеры, сохраняя пропорции и сетку 0.5 м
  const planPxWidth = Math.min(540, Math.max(300, Math.round(safeLength * 84)));
  const planPxHeight = Math.round((planPxWidth * safeWidth) / safeLength);
  const gridCellPx = (planPxWidth / safeLength) * GRID_STEP_M;

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f6f5f1",
        color: "#1e2421",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: "20px 24px",
        boxSizing: "border-box",
      }}
    >
      <header
        style={{
          maxWidth: 1440,
          margin: "0 auto 18px",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            RoomBudget Planner
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#5c6660" }}>
            Планировщик комнаты и расчёт сметы мебели · Цены в SEK · Moms 25%
          </p>
        </div>
        <div style={{ fontSize: 13, color: "#5c6660" }}>
          Площадь комнаты:{" "}
          <strong style={{ color: "#1e2421" }}>{areaSqM} м²</strong>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns:
            "minmax(260px, 280px) minmax(420px, 1fr) minmax(290px, 320px)",
          gap: 18,
          alignItems: "start",
        }}
      >
        {/* 1. Левая колонка: Каталог и размеры комнаты */}
        <section
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e4e1d8",
            borderRadius: 14,
            padding: 16,
            boxShadow: "0 2px 10px rgba(30, 36, 33, 0.03)",
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>
            Размеры комнаты
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              marginBottom: 18,
            }}
          >
            <label
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 12,
                color: "#5c6660",
              }}
            >
              Длина (м)
              <input
                type="number"
                step="0.5"
                min="2"
                max="15"
                value={lengthM}
                onChange={(e) => setLengthM(parseFloat(e.target.value))}
                style={{
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #d6d2c7",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1e2421",
                  backgroundColor: "#faf9f6",
                }}
              />
            </label>

            <label
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                fontSize: 12,
                color: "#5c6660",
              }}
            >
              Ширина (м)
              <input
                type="number"
                step="0.5"
                min="2"
                max="15"
                value={widthM}
                onChange={(e) => setWidthM(parseFloat(e.target.value))}
                style={{
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid #d6d2c7",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1e2421",
                  backgroundColor: "#faf9f6",
                }}
              />
            </label>
          </div>

          <h2 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 600 }}>
            Каталог мебели и отделки
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {CATALOG.map((item) => (
              <div
                key={item.id}
                style={{
                  border: "1px solid #ece9e0",
                  borderRadius: 10,
                  padding: 11,
                  backgroundColor: "#fcfbf9",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 8,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#1e2421",
                      }}
                    >
                      {item.titleSv}
                    </div>
                    <div style={{ fontSize: 12, color: "#68726c" }}>
                      {item.titleRu}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      color: "#1e2421",
                    }}
                  >
                    {formatSek(item.priceSek)}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 2,
                  }}
                >
                  <span style={{ fontSize: 12, color: "#757f79" }}>
                    {item.widthM.toFixed(1)} × {item.depthM.toFixed(1)} м
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddItem(item)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 7,
                      border: "1px solid #cfd6d1",
                      backgroundColor: "#eef3ef",
                      color: "#1e3628",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    + Добавить
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Центральная колонка: План комнаты (вид сверху) */}
        <section
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e4e1d8",
            borderRadius: 14,
            padding: 18,
            boxShadow: "0 2px 10px rgba(30, 36, 33, 0.03)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>
              План комнаты (вид сверху)
            </h2>
            <span style={{ fontSize: 12, color: "#68726c" }}>
              Сетка: 1 клетка = {GRID_STEP_M} м
            </span>
          </div>

          {/* Подпись длины сверху */}
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#5c6660",
              marginBottom: 6,
            }}
          >
            {safeLength.toFixed(1)} m
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {/* Подпись ширины слева */}
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: "#5c6660",
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
              }}
            >
              {safeWidth.toFixed(1)} m
            </div>

            {/* Прямоугольник комнаты с сеткой */}
            <div
              style={{
                position: "relative",
                width: planPxWidth,
                height: planPxHeight,
                backgroundColor: "#faf9f5",
                border: "2px solid #2c3530",
                borderRadius: 6,
                backgroundImage: `
                  linear-gradient(to right, rgba(44, 53, 48, 0.09) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(44, 53, 48, 0.09) 1px, transparent 1px)
                `,
                backgroundSize: `${gridCellPx}px ${gridCellPx}px`,
                overflow: "hidden",
              }}
            >
              {placedItems.map((item) => {
                const isRotated = item.rotationDeg % 180 !== 0;
                const drawWidthM = isRotated ? item.depthM : item.widthM;
                const drawDepthM = isRotated ? item.widthM : item.depthM;

                const boxW = Math.max(
                  36,
                  (drawWidthM / safeLength) * planPxWidth,
                );
                const boxH = Math.max(
                  28,
                  (drawDepthM / safeWidth) * planPxHeight,
                );
                const leftPx = Math.min(
                  Math.max(0, (item.xMeters / safeLength) * planPxWidth),
                  Math.max(0, planPxWidth - boxW),
                );
                const topPx = Math.min(
                  Math.max(0, (item.yMeters / safeWidth) * planPxHeight),
                  Math.max(0, planPxHeight - boxH),
                );

                return (
                  <div
                    key={item.instanceId}
                    title={`${item.titleSv} (${drawWidthM.toFixed(1)} × ${drawDepthM.toFixed(1)} м)`}
                    style={{
                      position: "absolute",
                      left: leftPx,
                      top: topPx,
                      width: boxW,
                      height: boxH,
                      backgroundColor: item.accentColor,
                      border: "1.5px solid #48544d",
                      borderRadius: 8,
                      padding: "4px 6px",
                      boxSizing: "border-box",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      transition: "width 0.15s ease, height 0.15s ease",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "#1e2421",
                        lineHeight: 1.15,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.titleSv}
                      {item.quantity > 1 ? ` ×${item.quantity}` : ""}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <span style={{ fontSize: 10, color: "#4d5751" }}>
                        {item.rotationDeg}°
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRotateItem(item.instanceId)}
                        title="Повернуть на 90°"
                        style={{
                          padding: "1px 5px",
                          fontSize: 10,
                          fontWeight: 600,
                          borderRadius: 5,
                          border: "1px solid rgba(30, 36, 33, 0.25)",
                          backgroundColor: "rgba(255, 255, 255, 0.8)",
                          color: "#1e2421",
                          cursor: "pointer",
                        }}
                      >
                        ↻ 90°
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p
            style={{
              margin: "12px 0 0",
              fontSize: 12,
              color: "#68726c",
              textAlign: "center",
            }}
          >
            Нажмите <strong>↻ 90°</strong> на любом предмете, чтобы развернуть
            его ориентацию на плане.
          </p>
        </section>

        {/* 3. Правая колонка: Смета (Offert / Budget) */}
        <aside
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e4e1d8",
            borderRadius: 14,
            padding: 16,
            boxShadow: "0 2px 10px rgba(30, 36, 33, 0.03)",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>
              Offert / Budget
            </h2>
            <span style={{ fontSize: 12, color: "#68726c" }}>
              {placedItems.reduce((sum, item) => sum + item.quantity, 0)} шт.
            </span>
          </div>

          {placedItems.length === 0 ? (
            <div
              style={{
                padding: "24px 12px",
                textAlign: "center",
                fontSize: 13,
                color: "#757f79",
                border: "1px dashed #e0dcd1",
                borderRadius: 10,
              }}
            >
              Добавьте позиции из каталога слева, чтобы сформировать смету.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {placedItems.map((item) => (
                <div
                  key={item.instanceId}
                  style={{
                    border: "1px solid #efece4",
                    borderRadius: 10,
                    padding: "9px 10px",
                    backgroundColor: "#fcfbf9",
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#1e2421",
                      }}
                    >
                      {item.titleSv}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.instanceId)}
                      aria-label={`Удалить ${item.titleSv}`}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#8c5a56",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        padding: "2px 4px",
                      }}
                    >
                      Удалить
                    </button>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleChangeQuantity(item.instanceId, -1)
                        }
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          border: "1px solid #d6d2c7",
                          backgroundColor: "#ffffff",
                          color: "#1e2421",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        −
                      </button>
                      <span
                        style={{
                          minWidth: 18,
                          textAlign: "center",
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleChangeQuantity(item.instanceId, 1)}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          border: "1px solid #d6d2c7",
                          backgroundColor: "#ffffff",
                          color: "#1e2421",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        +
                      </button>
                    </div>

                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#1e2421",
                      }}
                    >
                      {formatSek(item.priceSek * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Итоговый расчёт с шведским НДС 25% */}
          <div
            style={{
              borderTop: "1px solid #e6e2d8",
              paddingTop: 12,
              display: "flex",
              flexDirection: "column",
              gap: 7,
              fontSize: 13,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: "#5c6660",
              }}
            >
              <span>Summa exkl. moms</span>
              <span style={{ fontWeight: 600, color: "#1e2421" }}>
                {formatSek(summary.exklMoms)}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                color: "#5c6660",
              }}
            >
              <span>Moms 25%</span>
              <span style={{ fontWeight: 600, color: "#1e2421" }}>
                {formatSek(summary.moms)}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                paddingTop: 8,
                marginTop: 2,
                borderTop: "1px dashed #dcd7cb",
                fontSize: 15,
                fontWeight: 700,
                color: "#1e2421",
              }}
            >
              <span>Totalt inkl. moms</span>
              <span>{formatSek(summary.inklMoms)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadPdf}
            style={{
              marginTop: 4,
              width: "100%",
              padding: "11px 14px",
              borderRadius: 10,
              border: "none",
              backgroundColor: "#244736",
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Ladda ner offert (PDF)
          </button>
        </aside>
      </main>
    </div>
  );
}

export default App;
