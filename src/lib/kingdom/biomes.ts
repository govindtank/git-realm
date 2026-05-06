import type { BiomeType } from '@/types/kingdom'

export const LANGUAGE_BIOMES: Record<string, BiomeType> = {
 dart: 'jungle',
 flutter: 'jungle',
 rust: 'iron_mines',
 c: 'iron_mines',
 'c++': 'iron_mines',
 python: 'plains',
 r: 'plains',
 javascript: 'highlands',
 typescript: 'highlands',
 swift: 'tundra',
 kotlin: 'tundra',
 go: 'desert',
 elixir: 'desert',
 java: 'volcanic',
 scala: 'volcanic',
 ruby: 'vineyard',
 php: 'wetlands',
 haskell: 'wetlands',
 csharp: 'iron_mines',
 cplusplus: 'iron_mines',
}

export function getBiome(language: string): BiomeType {
 return LANGUAGE_BIOMES[language.toLowerCase()] ?? 'grassland'
}

export const BIOME_COLORS: Record<BiomeType, number> = {
 jungle: 0x2D6A4F,
 iron_mines: 0x52575C,
 plains: 0x95C468,
 highlands: 0x7DAA92,
 tundra: 0xB8D4E8,
 desert: 0xE9C46A,
 volcanic: 0x8B3A3A,
 vineyard: 0x9B5DE5,
 wetlands: 0x4D8FAC,
 grassland: 0x6DB55B,
}

export const BIOME_LABELS: Record<BiomeType, string> = {
 jungle: 'Jungle',
 iron_mines: 'Iron Mines',
 plains: 'Plains',
 highlands: 'Highlands',
 tundra: 'Tundra',
 desert: 'Desert',
 volcanic: 'Volcanic Fields',
 vineyard: 'Vineyard',
 wetlands: 'Wetlands',
 grassland: 'Grassland',
}
