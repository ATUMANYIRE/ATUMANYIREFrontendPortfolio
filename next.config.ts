import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    // screenshots are full of small text, so they are served at high quality
    qualities: [75, 90],
  },
};

export default config;
