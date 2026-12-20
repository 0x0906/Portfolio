function Santa() {
  return (
    <svg className="santa" viewBox="0 0 42 40" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#4972a33d" d="M4 37h32v2H4zM8 39h23v1H8z"/>
      {/* Sack and boots */}
      <path d="M5 21H3v-5h9v4h2v3h3v12h-2v2H4v-2H1V24h2v-2h2z"/>
      <path fill="#c67a34" d="M5 18h5v4h2v2h3v10H3v-9h2v-2h2v-3H5z"/>
      <path fill="#ffbe61" d="M5 25h2v-2h3v2H7v3H5zM4 29h2v3H4z"/>
      <path d="M12 30h18v4h2v4h-9v-4h-4v4h-9v-4h2z"/>
      <path fill="#576079" d="M12 35h4v1h-4zM26 35h4v1h-4z"/>
      {/* Coat and belt */}
      <path d="M12 21h18v2h3v6h-2v5H11v-3H8v-7h4z"/>
      <path fill="#e93142" d="M13 22h16v2h2v4h-2v4H13v-2h-3v-5h3z"/>
      <path fill="#fff" d="M13 31h16v2H13zM10 26h4v2h-4z"/>
      <path d="M14 27h16v3H14zM9 28h5v3H9z"/>
      <path fill="#ffcb36" fillRule="evenodd" d="M19 26h6v5h-6zM21 28v1h2v-1z"/>
      <g className="santa-wave">
        <path d="M27 22h4v-5h2v-3h6v2h2v6h-2v2h-3v3h-4v2h-5z"/>
        <path fill="#f33a42" d="M28 23h4v-3h3v4h-2v2h-5z"/>
        <path fill="#fff" d="M31 21h4v2h2v2h-4v-2h-2z"/>
        <path fill="#137759" d="M35 16h3v1h1v4h-2v1h-2v-2h-2v-2h2z"/>
        <path fill="#49cc93" d="M36 16h2v2h-2z"/>
      </g>
      {/* Beard, rosy cheeks and moustache */}
      <path d="M10 10h21v4h2v6h-2v3h-3v2h-3v2h-8v-2h-3v-2h-3v-3H9v-6h1z"/>
      <path fill="#d0e4f2" d="M12 13h18v2h1v4h-2v3h-3v2h-3v1h-5v-2h-3v-2h-2v-2h-2v-4h1z"/>
      <path fill="#fff" d="M13 14h16v6h-2v2h-3v1h-6v-2h-3v-2h-2z"/>
      <path fill="#ffc492" d="M14 12h15v6h-2v1H16v-1h-2z"/>
      <path d="M17 14h2v3h-2zM25 14h2v3h-2zM20 20h4v1h-1v1h-2v-1h-1z"/>
      <path fill="#ff7862" d="M14 17h3v2h-3zM27 17h3v2h-3zM20 17h4v2h-4z"/>
      <path fill="#fff" d="M17 18h3v1h4v-1h3v1h2v1h-3v1h-2v-1h-4v1h-3v-1h-2v-1h2z"/>
      {/* Floppy hat */}
      <path d="M4 7h2V5h3V3h5V1h11v2h3v3h2v3h2v5H10v-4H8v3H3V8h1z"/>
      <path fill="#ed283d" d="M7 8V7h3V5h5V3h9v2h2v2h2v3H12V7h-1v1z"/>
      <path fill="#ff6460" d="M15 4h7v1h-5v2h-3V5h1z"/>
      <path fill="#ae1339" d="M12 8h3v2h-3zM25 7h3v3h-5V9h2z"/>
      <path fill="#fff" d="M12 10h18v3H12zM4 9h4v3H4z"/>
      <path fill="#cee2f3" d="M12 12h18v1H12zM4 11h3v1H4z"/>
    </svg>
  );
}

const lightColors = ["#f95851", "#ffca51", "#76c9ee"];

function ChristmasTree() {
  return (
    <svg className="christmas-tree" viewBox="0 0 42 44" shapeRendering="crispEdges" aria-hidden="true">
      <defs>
        <radialGradient id="star-halo">
          <stop stopColor="#ffdb78" stopOpacity=".65" />
          <stop offset=".45" stopColor="#ffc354" stopOpacity=".38" />
          <stop offset="1" stopColor="#ffc354" stopOpacity="0" />
        </radialGradient>
        {lightColors.map((color, i) => (
          <radialGradient key={color} id={`bulb-halo-${i}`}>
            <stop stopColor={color} stopOpacity=".55" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <path fill="#4972a33d" d="M2 41h38v2H2zM10 43h24v1H10z"/>
      <path d="M17 34h8v8h-8z"/>
      <path fill="#ac5b32" d="M19 36h4v4h-4z"/>
      <path d="M19 7h4v3h3v3h2v2h3v4h-3v2h3v3h3v4h-3v2h3v2h3v5H5v-5h3v-2h3v-2H8v-4h3v-3h3v-2h-3v-4h3v-2h2v-3h3z"/>
      <path fill="#08644e" d="M20 9h2v2h2v3h2v2h3v2h-3v4h3v3h3v2h-3v4h3v2h3v2H7v-2h3v-2h3v-4h-3v-2h3v-3h3v-4h-3v-2h3v-2h2v-3h2z"/>
      <path fill="#18a068" d="M20 9h2v3h2v2h2v2h2v1h-6v-2h-3v2h-6v-1h3v-2h2v-3h2zM16 19h5v-1h3v2h2v2h3v2h2v1h-5v-1h-4v-2h-3v2h-5v1h-4v-1h3v-2h3zM14 28h5v-2h4v1h5v3h3v2h2v1h-6v-2h-5v-1h-4v2h-6v2H8v-1h2v-2h3v-2h1z"/>
      <path fill="#dcfbff" d="M18 11h3v2h-3v2h-3v-2h3zM16 19h3v2h-3v2h-4v-2h4zM13 28h4v2h-3v2h-4v-2h3zM26 27h3v2h3v2h-4v-2h-2z"/>
      <path fill="#ffce4c" d="M15 16h4v1h5v1h3v1h-5v-1h-5v-1h-2zM13 26h5v-1h4v-1h4v-2h2v2h-2v1h-3v1h-4v1h-6zM15 29h3v1h4v1h5v1h5v1h-6v-1h-5v-1h-4v-1h-2z"/>
      <g className="tree-star">
        <circle cx="21" cy="5" r="10" fill="url(#star-halo)" shapeRendering="geometricPrecision" />
      </g>
      <path fill="#b76b20" d="M20-1h2v2h1v2h4v2h-1v1h-2v2h1v3h-2v-1h-1V9h-2v1h-1v1h-2V8h1V6h-2V5h-1V3h4V1h1z"/>
      <path fill="#ffce4c" d="M20 1h2v3h4v1h-2v1h-1v2h1v1h-2V8h-2v1h-2V8h1V6h-1V5h-2V4h4z"/>
      <path fill="#fff2b5" d="M20 3h2v1h2v1h-2v2h-2V5h-2V4h2z"/>
      {[[20, 13], [25, 16], [17, 19], [23, 21], [12, 24], [28, 24], [19, 27], [26, 29], [14, 32], [22, 33]].map(([x, y], i) => (
        <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
          <rect x="-1.5" y="-1.5" width="3" height="3" />
          <g className="tree-light" style={{ animationDelay: -i * .71 + "s" }}>
            <circle r="3.3" fill={`url(#bulb-halo-${i % lightColors.length})`} shapeRendering="geometricPrecision" />
            <rect x="-1.5" y="-1.5" width="3" height="3" fill={lightColors[i % lightColors.length]} />
            <path fill="#fff2ce" d="M-1 -1h1v1h-1z"/>
          </g>
        </g>
      ))}
      <path d="M1 34h13v8H1zM28 32h12v10H28z"/>
      <path fill="#ff4052" d="M2 35h11v6H2z"/>
      <path fill="#ffbf29" d="M6 35h2v6H6zM2 36h11v1H2zM29 33h10v8H29z"/>
      <path fill="#ef3148" d="M33 33h2v8h-2zM29 35h10v1H29zM31 30h2v2h-2zM35 30h2v2h-2z"/>
    </svg>
  );
}

export default function ChristmasScene() {
  return (
    <>
      <Santa />
      <ChristmasTree />
    </>
  );
}
