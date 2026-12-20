export default function HolidayHat({ transform }: { transform: string }) {
  return (
    <g transform={transform} pointerEvents="none">
      <g className="witch-hat" fill="#19132e">
        <path d="M30 -4h4v-3h12v3h2v4h2v4h2v5h7v2h3v4H18v-4h3V9h7V5h2V2h3v-3h3v-2h-6z"/>
        <path fill="#664399" d="M36 -5h9v3h1v3h2v4H32V3h3V0h4v-3h-3zM21 11h38v2H21z"/>
        <path fill="#ac7bda" d="M41 -4h3v3h-3zM44 0h2v3h-2zM25 11h8v2h-8z"/>
        <path fill="#ff7628" d="M30 6h20v3H30z"/>
        <path fill="#ffd65a" fillRule="evenodd" d="M36 4h8v7h-8zM38 6h4v3h-4z"/>
      </g>
      <g className="party-hat">
        <path d="M37 -7h6v5h2v3h2v3h2v3h2v3h2v5H27v-5h2V7h2V4h2V1h2v-3h2z"/>
        <path fill="#7650ed" d="M38 -1h4v3h2v3h2v3h2v3h2v2H30v-2h2V8h2V5h2V2h2z"/>
        <path fill="#ffd541" d="M38 -6h4v4h-4zM34 5h5V3h5v2h-4v2h-6zM30 11h6V9h6V7h4v2h-3v2h-6v2h-7z"/>
        <path fill="#fff" d="M39 -6h2v2h-2zM43 11h3v2h-3z"/>
      </g>
      <g className="christmas-hat">
        <path d="M22 1h3v-3h4v-3h6v-2h10v2h4v3h3v5h2v4h2v8H24V7h2V4h-4z" />
        <path fill="#ef3938" d="M25 2V0h5v-3h6v-2h8v2h4v3h2v4h2v4H28V3h2V1h-2v1z"/>
        <path fill="#ba1830" d="M28 7V4h3V1h3v3h-2v3zM46 2h2v2h2v3h-3V5h-1z"/>
        <path fill="white" d="M26 8h28v5H26z"/>
        <path d="M19 0h6v2h2v6h-2v2h-6V8h-2V2h2z"/>
        <path fill="white" d="M20 2h4v1h1v4h-1v1h-4V7h-1V3h1z"/>
      </g>
    </g>
  );
}
