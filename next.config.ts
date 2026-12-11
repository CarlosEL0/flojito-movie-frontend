import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Genera un servidor autocontenido (.next/standalone) para la imagen Docker
  output: "standalone",
};

export default nextConfig;
