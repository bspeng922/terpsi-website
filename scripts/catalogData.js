/**
 * CatalogData — Immutable domain definitions for Terpsi avatars, tracks, backdrops,
 * personas, action categories, and latest release package URLs.
 *
 * CALLING SPEC:
 *   window.TERPSI_CATALOG = {
 *     AVATARS: AvatarSpec[],
 *     TRACKS: TrackSpec[],
 *     BACKDROPS: BackdropSpec[],
 *     PERSONAS: PersonaSpec[],
 *     ACTION_CATEGORIES: ActionCategorySpec[],
 *     RELEASE: ReleaseConfig,
 *   }
 *   Side effects: Attaches frozen catalog object to window.TERPSI_CATALOG.
 */
(function () {
  'use strict';

  const AVATARS = [
    {
      id: 'lacrimosa',
      accent: '#805b93',
      image: './assets/images/avatar-lacrimosa.png',
      width: 305,
      height: 540,
      modelTitle: 'Lacrimosa animated - Neverness To everness',
      author: 'Jun Hungry',
      authorUrl: 'https://sketchfab.com/JunHungry',
      sourceUrl: 'https://sketchfab.com/3d-models/lacrimosa-animated-neverness-to-everness-b7efadb938ee4d1687b3aae214aeafc6',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      specs: ['30-Finger Rig', 'Blendshapes', 'Spring Physics', 'Foot IK'],
    },
    {
      id: 'shibahu',
      accent: '#419788',
      image: './assets/images/avatar-shibahu.png',
      width: 290,
      height: 540,
      modelTitle: 'Shibahu',
      author: '腱鞘炎の人',
      authorUrl: 'https://sketchfab.com/Kensyouen',
      sourceUrl: 'https://sketchfab.com/3d-models/shibahu-2e9dffd948f747668609a5a477daad86',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      specs: ['30-Finger Rig', 'Spring Physics', 'Foot IK', '1:1 .tmot'],
    },
    {
      id: 'hitori',
      accent: '#bf6c91',
      image: './assets/images/avatar-hitori.png',
      width: 290,
      height: 540,
      modelTitle: 'Hitori Gotou - Bocchi the rock!',
      author: 'Ramram3d',
      authorUrl: 'https://sketchfab.com/ramram_3d',
      sourceUrl: 'https://sketchfab.com/3d-models/hitori-gotou-bocchi-the-rock-c5d77b9e7777479b8a85ab12a1456bf9',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      specs: ['30-Finger Rig', 'Blendshapes', 'Spring Physics', 'Foot IK'],
    },
    {
      id: 'nanally',
      accent: '#dc546a',
      image: './assets/images/avatar-nanally.png',
      width: 310,
      height: 540,
      modelTitle: 'Nanally Coluccisre - Neverness To Everness',
      author: 'Jun Hungry',
      authorUrl: 'https://sketchfab.com/emerladbrader',
      sourceUrl: 'https://sketchfab.com/3d-models/nanally-coluccisre-neverness-to-everness-c294214794904fd8866880c15886cf67',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      specs: ['30-Finger Rig', 'Blendshapes', 'Spring Physics', '2x .tmot'],
    },
  ];

  const TRACKS = [
    { id: 'midnight-lyre', title: 'Midnight Lyre', genre: 'City Pop / Nu-Disco', bpm: 118, accent: '#e2b46a' },
    { id: 'starlight-chorus', title: 'Starlight Chorus', genre: 'Idol Synth-Pop', bpm: 132, accent: '#67b7e1' },
    { id: 'velvet-dusk', title: 'Velvet Dusk', genre: 'Warm Lo-Fi Groove', bpm: 88, accent: '#c98e72' },
    { id: 'hyper-muse', title: 'Hyper Muse', genre: 'Electro House', bpm: 128, accent: '#e08b58' },
  ];

  const BACKDROPS = [
    { id: 'studio-dusk', swatch: '#181e2c', accent: '#e2b46a', rim: '#9dc7ff' },
    { id: 'ivory-desk', swatch: '#e7e2d9', accent: '#c28638', rim: '#ffe6c4' },
    { id: 'midnight-stage', swatch: '#0e1624', accent: '#59b4e3', rim: '#779fff' },
    { id: 'butterfly-garden', swatch: '#4c9e91', accent: '#a18cdc', rim: '#80f2cf' },
    { id: 'cherry-blossom', swatch: '#d77d9d', accent: '#ef8bb3', rim: '#ffaed4' },
    { id: 'starlight', swatch: '#7460ac', accent: '#f1c980', rim: '#ad8afa' },
    { id: 'snowfall', swatch: '#81add0', accent: '#88c6f4', rim: '#a0d9ff' },
  ];

  const PERSONAS = [
    { id: 'muse', accent: '#d9a44f', icon: '✦' },
    { id: 'assistant', accent: '#59b4e3', icon: '◈' },
    { id: 'tsundere', accent: '#dc546a', icon: '⚡' },
    { id: 'energetic', accent: '#f2cd82', icon: '★' },
    { id: 'chill', accent: '#419788', icon: '☾' },
    { id: 'custom', accent: '#805b93', icon: '✎' },
  ];

  const ACTION_CATEGORIES = [
    { id: 'greeting', count: 10 },
    { id: 'emotion', count: 13 },
    { id: 'cute', count: 15 },
    { id: 'dance', count: 21 },
    { id: 'daily', count: 14 },
    { id: 'sport', count: 11 },
    { id: 'special', count: 12 },
    { id: 'signature', count: 4 },
  ];

  const RELEASE = {
    version: 'v0.1.2',
    latestApiUrl: 'https://api.github.com/repos/bspeng922/terpsi/releases/latest',
    releasesPageUrl: 'https://github.com/bspeng922/terpsi/releases/latest',
    packages: {
      win: {
        filename: 'Terpsi-Setup-0.1.2-x64.exe',
        url: 'https://github.com/bspeng922/terpsi/releases/download/v0.1.2/Terpsi-Setup-0.1.2-x64.exe',
        sizeText: '165 MB',
      },
      mac: {
        filename: 'Terpsi-0.1.2-mac-arm64.dmg',
        url: 'https://github.com/bspeng922/terpsi/releases/download/v0.1.2/Terpsi-0.1.2-mac-arm64.dmg',
        sizeText: 'Apple Silicon',
      },
    },
  };

  window.TERPSI_CATALOG = Object.freeze({
    AVATARS,
    TRACKS,
    BACKDROPS,
    PERSONAS,
    ACTION_CATEGORIES,
    RELEASE,
  });
})();
