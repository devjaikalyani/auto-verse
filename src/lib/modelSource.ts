// TODO: Sketchfab API
// Phase 2: replace the body of loadCarModel with a Sketchfab Download API call.
//
// Steps to enable:
//   1. Get a Sketchfab API token at https://sketchfab.com/settings/password
//   2. Add VITE_SKETCHFAB_TOKEN=<your_token> to .env.local
//   3. Each Car in src/data/cars.ts already has an optional `sketchfabId` field.
//   4. In Phase 2, call:
//        GET https://api.sketchfab.com/v3/models/{sketchfabId}/download
//        Authorization: Token <VITE_SKETCHFAB_TOKEN>
//      and return the `glb.url` from the response body.

/**
 * Returns the GLB model URL for a given car ID.
 *
 * Currently reads modelUrl directly from the catalog.
 * Phase 2: swap for a Sketchfab Download API fetch gated behind VITE_SKETCHFAB_TOKEN.
 */
export async function loadCarModel(carId: string): Promise<string> {
  const { cars } = await import('../data/cars');
  const car = cars.find((c) => c.id === carId);

  if (!car?.modelUrl) {
    throw new Error(`[AutoVerse] No GLB model URL found for car: ${carId}`);
  }

  return car.modelUrl;
}
