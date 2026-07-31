import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These use Node built-ins / dynamic worker resolution that the bundler
  // mangles if inlined into the Server Component/Route Handler bundle.
  serverExternalPackages: ["unpdf", "pdfjs-dist", "mammoth"],
};

export default nextConfig;
