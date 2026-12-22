"use client";

export default function PrintButton({ label }: { label: string }) {
  return (
    <button className="button button-primary" onClick={() => window.print()} type="button">
      {label}
    </button>
  );
}
