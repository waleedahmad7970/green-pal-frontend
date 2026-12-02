"use client";

import dynamic from "next/dynamic";

// The map library only works in the browser, so the section is loaded there
// (same approach as the Contact Us map).
//
// Pick the design here - keep exactly one line active:
//   Design 1 (Contact Us map, frosted filters):  import("./DeployedLocations")
//   Design 2 (paper map that unfolds):           import("./DeployedLocationsV2")
//   Design 3 (same paper map, no unfolding):     import("./DeployedLocationsV3")
const DeployedLocations = dynamic(() => import("./DeployedLocationsV2"), {
  ssr: false,
  loading: () => <section id="work" className="min-h-[900px] bg-surface" aria-busy="true" />,
});

export default function DeployedLocationsSection() {
  return <DeployedLocations />;
}
