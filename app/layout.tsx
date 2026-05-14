import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LimpioGO — El futuro de tu hogar, hoy.",
  description: "LimpioGO conecta clientes con profesionales verificados usando IA. Reserva en 3 toques. Garantía 24h. Sin sorpresas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js" defer></script>
      </head>
      <body>{children}</body>
    </html>
  );
}
