import ReactFlow, { Background, Controls, MarkerType, MiniMap } from "reactflow";
import "reactflow/dist/style.css";

const buildNode = (id, label, position, tone) => ({
  id,
  position,
  data: { label },
  style: {
    background:
      tone === "core"
        ? "linear-gradient(135deg, rgba(34,211,238,0.28), rgba(124,58,237,0.22))"
        : "rgba(8, 15, 35, 0.88)",
    color: "#f8fafc",
    border: tone === "core" ? "1px solid rgba(56,189,248,0.65)" : "1px solid rgba(148,163,184,0.26)",
    borderRadius: "20px",
    padding: "14px 16px",
    width: tone === "phone" ? 150 : 210,
    textAlign: "left",
    fontWeight: 600,
    boxShadow: "0 20px 45px rgba(15, 23, 42, 0.3)",
    backdropFilter: "blur(18px)",
    whiteSpace: "pre-line",
  },
});

const NetworkGraph = ({ result, relatedCases, riskScore }) => {
  if (!result) return null;

  const nodes = [
    buildNode("target", `Target\n${result.phone}`, { x: 380, y: 20 }, "core"),
    buildNode("telegram", `Telegram\n${result.telegram}`, { x: 90, y: 180 }, "asset"),
    buildNode("website", `Website\n${result.website}`, { x: 370, y: 190 }, "asset"),
    buildNode("wallet", `Wallet\n${result.wallet}`, { x: 650, y: 180 }, "asset"),
  ];

  const edges = [
    {
      id: "target-telegram",
      source: "target",
      target: "telegram",
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: "#38bdf8", strokeWidth: 2 },
    },
    {
      id: "target-website",
      source: "target",
      target: "website",
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: "#8b5cf6", strokeWidth: 2 },
    },
    {
      id: "target-wallet",
      source: "target",
      target: "wallet",
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: "#ec4899", strokeWidth: 2 },
    },
  ];

  relatedCases.slice(0, 8).forEach((item, index) => {
    const phoneId = `phone-${index}`;
    const x = 50 + (index % 4) * 220;
    const y = 390 + Math.floor(index / 4) * 150;

    nodes.push(
      buildNode(
        phoneId,
        `Linked Case\n${item.Phone}\n${item.City || "Unknown City"}`,
        { x, y },
        "phone"
      )
    );

    edges.push({
      id: `wallet-${index}`,
      source: "wallet",
      target: phoneId,
      animated: true,
      markerEnd: { type: MarkerType.ArrowClosed },
      style: { stroke: "rgba(96, 165, 250, 0.85)", strokeWidth: 1.8 },
    });
  });

  return (
    <div className="network-graph-shell">
      <div className="network-graph-header">
        <div className="network-badge">Risk score {riskScore}/100</div>
        <div className="network-legend">
          <span>Target</span>
          <span>Assets</span>
          <span>Linked Cases</span>
        </div>
      </div>

      <div className="network-graph-stage">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          nodesDraggable
          proOptions={{ hideAttribution: true }}
          defaultEdgeOptions={{
            type: "smoothstep",
            animated: true,
          }}
        >
          <MiniMap
            pannable
            zoomable
            style={{
              background: "rgba(4, 8, 24, 0.9)",
              border: "1px solid rgba(148,163,184,0.2)",
            }}
            nodeColor={() => "#7c3aed"}
          />
          <Controls />
          <Background color="rgba(96, 165, 250, 0.18)" gap={22} size={1} />
        </ReactFlow>
      </div>
    </div>
  );
};

export default NetworkGraph;
