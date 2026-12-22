import biomenaceScreen from '@/assets/dos-games/biomenace.webp'
import doomScreen from '@/assets/dos-games/doom.webp'
import lureScreen from '@/assets/dos-games/lure.webp'
import wolf3dScreen from '@/assets/dos-games/wolf3d.webp'

/** Catalog entry for a playable DOS title hosted under public/games/. */
export type DosGame = {
  id: string
  title: string
  summary: string
  credit: string
  year: string
  /** Screenshot of the hosted version, 1280 x 800 px. See NOTICE.md. */
  image: { src: string; alt: string }
  /** Path under Vite BASE_URL to the .jsdos (or zip) bundle. */
  bundlePath: string
}

export const dosGames: DosGame[] = [
  {
    id: 'wolf3d',
    title: 'Wolfenstein 3D',
    summary: '',
    credit:
      'Shareware episode 1 © 1992 id Software, published by Apogee Software. Free to share under the included VENDOR.DOC terms.',
    year: '1992',
    image: { src: wolf3dScreen, alt: 'Wolfenstein 3D title screen' },
    bundlePath: 'games/wolf3d/wolf3d.jsdos?v=6',
  },
  {
    id: 'doom',
    title: 'Doom',
    summary: '',
    credit:
      'Shareware episode 1 © 1993 id Software. Free to share under the included README.TXT terms (DOOM1.WAD only).',
    year: '1993',
    image: { src: doomScreen, alt: 'Doom title screen' },
    bundlePath: 'games/doom/doom.jsdos?v=2',
  },
  {
    id: 'biomenace',
    title: 'Bio Menace',
    summary: '',
    credit:
      '© 1993 Apogee Software, released as freeware by 3D Realms in 2005. Free to share with all files as released (see the included readme.txt).',
    year: '1993',
    image: { src: biomenaceScreen, alt: 'Bio Menace: the first level' },
    bundlePath: 'games/biomenace/biomenace.jsdos?v=1',
  },
  {
    id: 'lure',
    title: 'Lure of the Temptress',
    summary: '',
    credit:
      '© 1992 Revolution Software, released as freeware in 2003. Free to share under the included LICENSE.txt terms.',
    year: '1992',
    image: { src: lureScreen, alt: 'Lure of the Temptress title screen' },
    bundlePath: 'games/lure/lure.jsdos?v=1',
  },
]

export function getDosGame(id: string): DosGame | undefined {
  return dosGames.find((game) => game.id === id)
}
