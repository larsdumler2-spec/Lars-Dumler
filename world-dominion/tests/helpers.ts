import fs from 'fs';
import { World, setWorld } from '../src/engine/world';
export function boot() { setWorld(new World(JSON.parse(fs.readFileSync('src/data/generated/world.json', 'utf8')))); }
