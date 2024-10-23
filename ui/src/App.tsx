import { useEffect, useState } from "react";

export const App: React.FC = () => {
  // サーバから取得してきた状態です。
  const [state, setState] = useState<any>();

  useEffect(() => {
    // 1 秒に 1 回 API を叩いて、サーバから状態を取得します。
    const intervalId = setInterval(() => {
      fetch("/api/state")
        .then((res) => res.json())
        .then((state) => setState(state));
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  if (!state) {
    return (
      <>
        <h1>flask-react-example</h1>
        <p>Loading...</p>
      </>
    );
  }

  // 線路の座標です。
  const points = [
    { x: 50, y: 50 },
    { x: 50, y: 250 },
    { x: 350, y: 250 },
    { x: 350, y: 50 },
    { x: 50, y: 50 },
  ];

  const ui: any = {
    sections: {
      s0: {
        points: [
          { x: 150, y: 50 },
          { x: 50, y: 50 },
          { x: 50, y: 250 },
          { x: 150, y: 250 },
        ],
      },
      s1: {
        points: [
          { x: 150, y: 250 },
          { x: 200, y: 200 },
          { x: 200, y: 100 },
          { x: 150, y: 50 },
        ],
      },
      s2: {
        points: [
          { x: 150, y: 250 },
          { x: 350, y: 250 },
          { x: 350, y: 50 },
          { x: 150, y: 50 },
        ],
      },
    },
    trains: {
      t0: {
        color: "#ff0000",
      },
    },
  };

  // t0 の位置と向きを計算します。
  const t0 = calculatePositionAndDirection(
    state["trains"]["t0"]["mileage"] / 100.0,
    points,
  );

  return (
    <>
      <h1>flask-react-example</h1>
      <svg width={400} height={300}>
        {/* 背景 */}
        <rect width={400} height={300} fill="#000000" />

        {/* 線路 (分岐器も含む) */}
        {Object.keys(state.sections).map((sectionId) => {
          const { points } = ui.sections[sectionId];
          return (
            <polyline
              key={sectionId}
              points={points.map((p: any) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="#ffffff"
            />
          );
        })}

        {/* 列車（<g></g> で囲んで移動と回転の変形をかけます。） */}
        {Object.keys(state.trains).map((trainId) => {
          const { mileage, section_id: sectionId } = state.trains[trainId];
          const { position, direction } = calculatePositionAndDirection(
            mileage / state.sections[sectionId].length,
            ui.sections[sectionId].points,
          );
          return (
            <g
              key={trainId}
              transform={`translate(${position.x}, ${position.y}) rotate(${(direction / Math.PI) * 180})`}
            >
              <polygon points="10,0 -10,-10 -10,10 10,0" fill="#ff0000" />
            </g>
          );
        })}
      </svg>
    </>
  );
};

// 線路の始点を 0、終点を 1 としたときの割合から、路線図上での位置と向きを計算します。
export const calculatePositionAndDirection = (
  ratio: number,
  points: { x: number; y: number }[],
): {
  position: { x: number; y: number };
  direction: number;
} => {
  let totalLength = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const p = points[i];
    const q = points[i + 1];
    const lineLength = Math.hypot(q.x - p.x, q.y - p.y);
    totalLength += lineLength;
  }
  let targetLength = totalLength * ratio;
  if (targetLength < 0) {
    const p = points[0];
    const q = points[1];
    return {
      position: p,
      direction: Math.atan2(q.y - p.y, q.x - p.x),
    };
  }
  for (let i = 0; i < points.length - 1; i++) {
    const p = points[i];
    const q = points[i + 1];
    const lineLength = Math.hypot(q.x - p.x, q.y - p.y);
    if (targetLength >= lineLength) {
      targetLength -= lineLength;
    } else {
      return {
        position: {
          x: p.x + (q.x - p.x) * (targetLength / lineLength),
          y: p.y + (q.y - p.y) * (targetLength / lineLength),
        },
        direction: Math.atan2(q.y - p.y, q.x - p.x),
      };
    }
  }
  {
    const p = points[points.length - 2];
    const q = points[points.length - 1];
    return {
      position: q,
      direction: Math.atan2(q.y - p.y, q.x - p.x),
    };
  }
};
