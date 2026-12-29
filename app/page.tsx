"use client";

import dynamic from "next/dynamic";

// TanStack hash history needs the browser's window object.
const ClientRouter = dynamic(() => import("./router"), { ssr: false });

export default function Page() {
  return <ClientRouter />;
}
