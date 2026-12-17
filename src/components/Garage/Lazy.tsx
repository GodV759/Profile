"use client";

import dynamic from "next/dynamic";

/**
 * The 3D car only runs in the browser (WebGL). `ssr: false` is allowed only in
 * a client component, so Server Component pages render this wrapper instead.
 */
const GarageLazy = dynamic(() => import("./index"), {
  ssr: false,
  loading: () => <div className="w-full h-[280px] md:h-[400px]" />,
});

export default GarageLazy;
