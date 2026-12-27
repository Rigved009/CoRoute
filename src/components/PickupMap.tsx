
"use client";

import dynamic from "next/dynamic";

type PickupMapProps = {
  onLocationSelect: (
    latitude: number,
    longitude: number,
    label?: string
  ) => void;
  locationType?: "pickup" | "destination";
};

const PickupMapInner = dynamic(
  () => import("./PickupMapInner"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center rounded-xl bg-gray-100">
        Loading map...
      </div>
    ),
  }
);

export default function PickupMap(props: PickupMapProps) {
  return <PickupMapInner {...props} />;
}
