export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={"arrow " + className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85">
      <path d="M5 19 19 5M6 5h13v13" />
    </svg>
  );
}

export function Monogram() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
      <path d="M0 2h8.5l7.3 19L23 2h8.5L19.6 30H12Z" />
    </svg>
  );
}

export function GitHub() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.17c-3.21.7-3.89-1.36-3.89-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.71.08-.7.08-.7 1.16.09 1.77 1.19 1.77 1.19 1.03 1.76 2.69 1.25 3.35.95.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.64 1.58.24 2.75.12 3.04a4.42 4.42 0 0 1 1.19 3.08c0 4.42-2.7 5.38-5.26 5.66.42.36.78 1.06.78 2.14v3.21c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .8Z" />
    </svg>
  );
}

export function LinkedIn() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path fillRule="evenodd" d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2Zm1.3 8.2v10.5h3.2V9.2ZM5.9 4a1.86 1.86 0 1 0 0 3.72A1.86 1.86 0 0 0 5.9 4Zm4 5.2v10.5h3.25v-5.17c0-1.42.27-2.8 2.02-2.8 1.73 0 1.75 1.62 1.75 2.9v5.07h3.25v-5.75c0-2.85-.62-5.01-3.95-5.01a3.49 3.49 0 0 0-3.15 1.72V9.2Z" />
    </svg>
  );
}
