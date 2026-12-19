"use client";
import { useEffect, useRef, useState } from "react";
import { Layers, LocateFixed, Minus, Plus, Scale } from "lucide-react";
import { mapShapes, project, unproject } from "@/lib/map-geometry";
import styles from "./map-controls.module.css";
import neighbors from "@/data/neighbors.json";

type Camera = { x: number; y: number; k: number };
const wide: Camera = { x: 0, y: 0, k: 1 };
const width = 520,
  height = 650;
const classic = ["#a7d5cb", "#91c8be", "#b4ded5", "#80bdb1", "#a0cfc4", "#94c5bc"];
const palette = ["#80cbc4","#93c5fd","#f9c784","#c4b5fd","#a3d977","#f5a9b8","#7dd3fc","#e9b872","#b6d7a8","#d8b4fe","#fca5a5","#67d4c0"];
const major = new Set([
  "Darjeeling",
  "Cooch Behar",
  "Malda",
  "Birbhum",
  "Bankura",
  "Kolkata",
  "South 24 Parganas",
]);
const neighborsLabels = [
  [121, 91, "NEPAL"],
  [381, 32, "BHUTAN"],
  [95, 246, "BIHAR"],
  [48, 365, "JHARKHAND"],
  [22, 580, "ODISHA"],
  [375, 345, "BANGLADESH"],
  [366, 616, "Bay of Bengal"],
] as const;
export type MapFocus = { key: string; serial: number };
export type MapCount = { open: number; due: number };
export type StationPin = {
  id: number;
  name: string;
  district: number;
  latitude: number;
  longitude: number;
  open: number;
  due: number;
};
type ChamberPoint = { latitude: number; longitude: number };
export type AdvocatePin = ChamberPoint & { id: string; fullName: string; district: string };
export function DistrictMap({
  selected,
  focus,
  onSelect,
  counts = {},
  available,
  compact = false,
  stationPins = [],
  onStation,
  onCount,
  advocates = [],
  onAdvocate,
  pickedPoint,
  onPickPoint,
}: {
  selected?: string;
  focus?: MapFocus;
  onSelect: (key: string) => void;
  counts?: Record<string, MapCount>;
  available?: string[];
  compact?: boolean;
  stationPins?: StationPin[];
  onStation?: (p: StationPin) => void;
  onCount?: (key: string) => void;
  advocates?: AdvocatePin[];
  onAdvocate?: (pin: AdvocatePin) => void;
  pickedPoint?: ChamberPoint;
  onPickPoint?: (key: string, point: ChamberPoint) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; camera: Camera; moved: boolean } | null>(null);
  const [camera, setCamera] = useState<Camera>(wide);
  const [hover, setHover] = useState("");
  const [colourful,setColourful]=useState(true);
  const [allLabels,setAllLabels]=useState(false);
  function focusDistrict(key:string) {
    const f=mapShapes.find(v=>v.key===key);
    if(!f)return;
    const k=Math.min(6,Math.max(1.7,Math.min(width/(f.w+78),height/(f.h+90))));
    setCamera({k,x:width/2-(f.x+f.w/2)*k,y:height/2-(f.y+f.h/2)*k});
  }
  const [screenScale, setScreenScale] = useState(1);
  const hasChambers = advocates.length > 0 || Boolean(pickedPoint);
  useEffect(() => {
    const element = svg.current;
    if (!element || !hasChambers) return;
    const measure = () => setScreenScale(element.getScreenCTM()?.a || 1);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    return () => resize.disconnect();
  }, [hasChambers]);
  useEffect(() => {
    const f = focus && mapShapes.find((v) => v.key === focus.key);
    if (!f) return;
    const k = Math.min(6, Math.max(1.7, Math.min(width / (f.w + 78), height / (f.h + 90))));
    setCamera({ k, x: width / 2 - (f.x + f.w / 2) * k, y: height / 2 - (f.y + f.h / 2) * k });
  }, [focus]);
  function zoom(by: number) {
    setCamera((c) => {
      const k = Math.max(0.85, Math.min(9, c.k * by)),
        ratio = k / c.k;
      return {
        k,
        x: width / 2 + (c.x - width / 2) * ratio,
        y: height / 2 + (c.y - height / 2) * ratio,
      };
    });
  }
  function point(e: React.PointerEvent<SVGSVGElement>) {
    const matrix = svg.current?.getScreenCTM();
    return matrix
      ? new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
      : new DOMPoint(e.clientX, e.clientY);
  }
  return (
    <div className={styles.canvas + " map-canvas bt-colour-map" + (compact ? " cover-map" : "")}>
      <svg
        ref={svg}
        viewBox="0 0 520 650"
        className="atlas-svg"
        aria-label="Interactive district map of West Bengal"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const p = point(e);
          drag.current = { x: p.x, y: p.y, camera, moved: false };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !e.buttons) return;
          const p = point(e),
            d = drag.current,
            dx = p.x - d.x,
            dy = p.y - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 4) {
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (d.moved) setCamera({ ...d.camera, x: d.camera.x + dx, y: d.camera.y + dy });
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerLeave={() => setHover("")}
      >
        <g transform={"translate(" + camera.x + " " + camera.y + ") scale(" + camera.k + ")"}>
          <path
            d={neighbors}
            fill="none"
            stroke="#c3caba"
            strokeWidth=".85"
            strokeDasharray="4 2"
            vectorEffect="non-scaling-stroke"
          />
          {neighborsLabels.map(([x, y, label]) => (
            <text
              key={label}
              x={x}
              y={y}
              textAnchor="middle"
              className={label === "Bay of Bengal" ? "ocean-label" : "country-label"}
            >
              {label}
            </text>
          ))}
          {mapShapes.map((shape, i) => {
            const enabled = !available || available.includes(shape.key);
            const isSelected = shape.key === selected;
            return (
              <path
                key={shape.key}
                d={shape.path}
                role="button"
                tabIndex={enabled ? 0 : -1}
                aria-disabled={!enabled}
                aria-label={shape.name + " district"}
                aria-pressed={isSelected}
                className={"district-shape" + (isSelected ? " selected" : "")}
                fillRule="evenodd"
                fill={!enabled ? "#d6dbd2" : isSelected ? "#087f79" : colourful ? palette[i % palette.length] : classic[i % classic.length]}
                onPointerEnter={() => setHover(shape.name)}
                onFocus={() => setHover(shape.name)}
                onBlur={() => setHover("")}
                onClick={(e) => {
                  if (!enabled || (e.detail !== 0 && drag.current?.moved)) return;
                  if (!onPickPoint) return onSelect(shape.key);
                  const matrix = e.currentTarget.getScreenCTM();
                  if (matrix) {
                    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
                      matrix.inverse(),
                    );
                    onPickPoint(shape.key, unproject(point.x, point.y));
                  }
                }}
                onKeyDown={(e) => {
                  if (enabled && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onSelect(shape.key);
                  }
                }}
              >
                <title>{shape.name}</title>
              </path>
            );
          })}
          {mapShapes.map((s) => {
            const [x, y] = s.label,
              count = counts[s.key],
              sel = s.key === selected;
            const showLabel = sel || allLabels || camera.k > 2.3 || major.has(s.name);
            const active = Boolean(count && count.open + count.due);
            return (
              <g
                key={s.key}
                transform={"translate(" + x + " " + y + ") scale(" + 1 / camera.k + ")"}
                pointerEvents="none"
              >
                {showLabel && (
                  <>
                    <circle r={sel ? 3.3 : 2} fill={sel ? "#9d4a1f" : "#527561"} />
                    <text
                      className={"district-label" + (sel ? " current" : "")}
                      textAnchor="middle"
                      y={s.name === "Kolkata" ? 14 : -6}
                    >
                      {s.name}
                    </text>
                  </>
                )}
                {active && (
                  <g
                    transform="translate(5 3)"
                    className="map-marker"
                    pointerEvents="all"
                    role="button"
                    tabIndex={0}
                    aria-label={s.name + ": " + count.open + " open, " + count.due + " due"}
                    onClick={() => {
                      if (!drag.current?.moved) onCount?.(s.key);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onCount?.(s.key);
                      }
                    }}
                  >
                    {count.open > 0 && (
                      <g>
                        <rect width="19" height="15" rx="6" fill="#174c40" />
                        <text x="9.5" y="11" className="count-text">
                          {count.open}
                        </text>
                      </g>
                    )}
                    {count.due > 0 && (
                      <g transform={"translate(" + (count.open ? 20 : 0) + " 0)"}>
                        <rect width="19" height="15" rx="6" fill="#ab451e" />
                        <text x="9.5" y="11" className="count-text">
                          {count.due}
                        </text>
                      </g>
                    )}
                  </g>
                )}
              </g>
            );
          })}
          {camera.k >= 1.6 &&
            stationPins.map((pin) => {
              const [x, y] = project([pin.longitude, pin.latitude]);
              return (
                <g
                  key={pin.id}
                  className="map-marker"
                  transform={"translate(" + x + " " + y + ") scale(" + 1 / camera.k + ")"}
                  role="button"
                  tabIndex={0}
                  aria-label={pin.name + (pin.open + pin.due ? " station trackers" : " police station")}
                  onClick={() => {
                    if (!drag.current?.moved) onStation?.(pin);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onStation?.(pin);
                    }
                  }}
                >
                  <title>{`${pin.name} · ${pin.open + pin.due ? `${pin.open + pin.due} active · ` : ""}approximate station location`}</title>
                  <path
                    d="M0 0C-2 -3 -9 -9 -9 -15a9 9 0 1 1 18 0C9 -9 2 -3 0 0Z"
                    fill={pin.due ? "#a74a26" : "#165741"}
                    stroke="#fffbed"
                    strokeWidth="1.4"
                  />
                  <text className="count-text" x="0" y="-11">
                    {pin.open + pin.due || "P"}
                  </text>
                </g>
              );
            })}
          {advocates.map((pin) => (
            <g
              key={pin.id}
              className="map-marker chamber-pin"
              role="button"
              tabIndex={0}
              aria-label={pin.fullName + " chamber"}
              transform={`translate(${project([pin.longitude, pin.latitude]).join(" ")}) scale(${1 / (camera.k * screenScale)})`}
              onClick={() => {
                if (!drag.current?.moved) onAdvocate?.(pin);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onAdvocate?.(pin);
                }
              }}
            >
              <title>{`${pin.fullName} · ${pin.district}`}</title>
              <circle cy="-12" r="22" fill="transparent" />
              <ChamberMarker />
            </g>
          ))}
          {pickedPoint && (
            <g
              pointerEvents="none"
              transform={`translate(${project([pickedPoint.longitude, pickedPoint.latitude]).join(" ")}) scale(${1 / (camera.k * screenScale)})`}
            >
              <ChamberMarker />
            </g>
          )}
        </g>
      </svg>
      <div className="north" aria-label="North">
        <span>N</span>
        <svg width="17" height="24" viewBox="0 0 17 24" aria-hidden="true">
          <path d="M8.5 0 16 22 8.5 16 1 22Z" fill="#285447" />
          <path d="M8.5 0v16l7.5 6Z" fill="#b5c6b8" />
        </svg>
      </div>
      <div className="map-buttons">
        <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => zoom(1.45)}>
          <Plus size={17} />
        </button>
        <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => zoom(1 / 1.45)}>
          <Minus size={17} />
        </button>
        <button
          type="button"
          title="Fit West Bengal"
          aria-label="Fit West Bengal"
          onClick={() => setCamera(wide)}
        >
          <LocateFixed size={16} />
        </button>
      </div>
      <details className={styles.layers}>
        <summary><Layers size={17} aria-hidden="true" /> Map layers</summary>
        <div className={styles.options}>
          <button type="button" aria-pressed={colourful} onClick={() => setColourful(v => !v)}>
            District colours
          </button>
          <button type="button" aria-pressed={allLabels} onClick={() => setAllLabels(v => !v)}>
            District labels
          </button>
          {selected && (
            <button type="button" onClick={() => focusDistrict(selected)}>Zoom to district</button>
          )}
        </div>
      </details>
      <div className="bt-map-selection">
        <span>Selected district</span>
        <strong aria-live="polite">{mapShapes.find(s => s.key === selected)?.name ?? "Choose a district"}</strong>
        {hover && <small>{hover}</small>}
      </div>
      <span className="map-credit">
        Boundaries ·{" "}
        <a
          href="https://github.com/guneetnarula/indian-district-boundaries"
          target="_blank"
          rel="noreferrer"
        >
          G. Narula / DataMeet
        </a>
        {stationPins.length > 0 && (
          <>
            {" "}
            ·{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              © OSM contributors
            </a>
          </>
        )}
      </span>
    </div>
  );
}

function ChamberMarker() {
  return (
    <>
      <path
        d="M0 0C-2 -4 -11 -12 -11 -19a11 11 0 1 1 22 0C11 -12 2 -4 0 0Z"
        fill="#1B4332"
        stroke="#e6c477"
        strokeWidth="2"
      />
      <Scale
        x="-7"
        y="-26"
        width="14"
        height="14"
        color="#ffe4a0"
        strokeWidth="2"
        aria-hidden="true"
      />
    </>
  );
}
