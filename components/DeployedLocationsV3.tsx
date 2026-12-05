"use client";

import DeployedLocationsV2 from "./DeployedLocationsV2";

/**
 * "Deployed and running" - design 3: the same paper map as design 2,
 * but it is already open (no unfolding animation). Pins still drop in.
 */
export default function DeployedLocationsV3() {
  return <DeployedLocationsV2 animateOpen={false} />;
}
