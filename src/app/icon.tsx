import { ImageResponse } from "next/og";

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

// Dynamic Brand Favicon SVG-to-OG Generator
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #5eaaff 0%, #b58cff 100%)", // Beautiful glowing purple-blue gradient
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
          padding: "4px"
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0b0d10" // Muted dark background contrast
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2l9 4.9v10.2L12 22l-9-4.9V6.9z" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
