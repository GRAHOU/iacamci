export default function AiNetwork() {
  return (
    <svg
      aria-hidden="true"
      className="ai-network-svg"
      fill="none"
      focusable="false"
      viewBox="0 0 720 300"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="network-wire wire-blue" d="M54 150h143" />
      <path className="network-wire wire-cyan" d="M197 150c65 0 56-82 132-82h127" />
      <path className="network-wire wire-green" d="M197 150c66 0 61 82 137 82h91" />
      <path className="network-wire wire-blue" d="M456 68c63 0 57 82 131 82h78" />
      <path className="network-wire wire-orange" d="M425 232c70 0 81-82 162-82" />
      <path className="network-wire wire-cyan" d="M329 68c42 0 37 82 100 82h158" />
      <path className="network-wire wire-green" d="M334 232c54 0 41-82 95-82" />
      <path className="network-wire wire-orange" d="M587 150c39 0 34-57 79-57" />

      <rect className="network-node node-blue" height="12" rx="2" width="12" x="48" y="144" />
      <rect className="network-node node-cyan" height="12" rx="2" width="12" x="191" y="144" />
      <rect className="network-node node-green" height="12" rx="2" width="12" x="323" y="62" />
      <rect className="network-node node-orange" height="12" rx="2" width="12" x="328" y="226" />
      <rect className="network-node node-blue" height="12" rx="2" width="12" x="450" y="62" />
      <rect className="network-node node-cyan" height="12" rx="2" width="12" x="419" y="226" />
      <rect className="network-node node-orange" height="12" rx="2" width="12" x="581" y="144" />
      <rect className="network-node node-green" height="12" rx="2" width="12" x="660" y="87" />
    </svg>
  );
}