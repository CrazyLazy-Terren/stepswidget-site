import { readCurrentGrid, wallImages, writeWallImages } from './widget-tiles-lib.mjs'

/*
 * Rebuilds the wall images (the widget gallery doc's header) from the current
 * app/widget-tiles.ts. Both pickers already do this when they save; run it by
 * hand after editing the tile list or the tile WebPs some other way.
 *
 *   pnpm widgets:wall
 */
const keys = readCurrentGrid().filter(Boolean)
await writeWallImages(keys)
console.log(`built ${wallImages.map((image) => image.file).join(' and ')} from ${keys.length} tiles`)
