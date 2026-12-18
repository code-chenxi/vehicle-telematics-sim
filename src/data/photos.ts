// Real photo gallery data. Photos are stored as base64 text
// (src/assets/photos/<model-id>/<kind>.webp.b64) because the GitHub connector
// snapshot push only carries UTF-8 files; the Vite plugin in vite.config.ts
// decodes them back to .webp at dev/build time. Every photo was checked
// against its source page for model correctness; author/license recorded.
export interface Photo {
  kind: 'exterior' | 'interior'
  title: string
  author: string
  license: string
  source: string
}
const p = (kind: Photo['kind'], title: string, author: string, license: string, source: string): Photo =>
  ({ kind, title, author, license, source })
const F = 'https://commons.wikimedia.org/wiki/File:'

export const PHOTOS: Record<string, Photo[]> = {
  seagull: [
    p('exterior', '2023 BYD Seagull (front)', 'User3204', 'CC BY-SA 4.0', F + '2023_BYD_Seagull_(front).jpg'),
    p('interior', 'BYD Seagull interior', 'Ethan Llamas', 'CC BY-SA 4.0', F + 'BYD_Seagull_interior_01.jpg'),
  ],
  dolphin: [
    p('exterior', 'BYD Dolphin at IAA 2023', 'Alexander-93', 'CC BY-SA 4.0', F + 'BYD_Dolphin_IAA_2023_1X7A0634.jpg'),
    p('interior', 'BYD Dolphin interior at IAA 2023', 'Alexander-93', 'CC BY-SA 4.0', F + 'BYD_Dolphin_IAA_2023_1X7A0280.jpg'),
  ],
  seal: [
    p('exterior', '2022 BYD Seal', 'User3204', 'CC BY-SA 4.0', F + '2022_BYD_Seal.jpg'),
    p('interior', 'BYD Seal interior', 'Tokumeigakarinoaoshima', 'CC BY-SA 4.0', F + 'The_interior_of_BYD_SEAL.jpg'),
  ],
  sealion06: [
    p('exterior', 'BYD Sealion 06 EV at Auto Shanghai 2025', 'JustAnotherCarDesigner', 'CC0 1.0', F + 'BYD_Sealion_06_EV_001_(cropped).jpg'),
    p('interior', 'BYD Sealion 06 EV interior', 'JustAnotherCarDesigner', 'CC0 1.0', F + 'BYD_Sealion_06_EV_003.jpg'),
  ],
  destroyer05: [
    p('exterior', '2022 BYD Destroyer 05', 'User3204', 'CC BY-SA 4.0', F + '2022_BYD_Destroyer_05.jpg'),
    p('interior', 'BYD Destroyer 05 interior (media photo, personal learning only)', 'autohome via ev.iphonemod.net', 'Personal learning only', 'https://ev.iphonemod.net/byd-introduces-the-honor-edition-of-its-destroyer-05-model/'),
  ],
  songplus: [
    p('exterior', '2023 BYD Song Plus DM-i (front)', 'User3204', 'CC BY-SA 4.0', F + '2023_BYD_Song_Plus_DM-i_(front).jpg'),
    p('interior', '2023 BYD Song Plus DM-i front interior', 'Pancho507', 'CC BY 4.0', F + 'BYD_song_plus_front_interior.jpg'),
  ],
  qinplus: [
    p('exterior', 'BYD Qin Plus DM-i facelift at Auto Shanghai 2025', 'JustAnotherCarDesigner', 'CC0 1.0', F + 'BYD_Qin_Plus_DM-i_facelift_001.jpg'),
    p('interior', 'BYD Qin Plus DM-i facelift interior', 'JustAnotherCarDesigner', 'CC0 1.0', F + 'BYD_Qin_Plus_DM-i_facelift_003.jpg'),
  ],
  han: [
    p('exterior', 'BYD Han EV at IAA 2023', 'Alexander-93', 'CC BY-SA 4.0', F + 'BYD_Han_EV_IAA_2023_1X7A0645.jpg'),
    p('interior', 'BYD Han EV interior', 'Alexander-93', 'CC BY-SA 4.0', F + 'BYD_Han_EV_IMG_1723.jpg'),
  ],
  yuanplus: [
    p('exterior', 'BYD Atto 3 (Yuan Plus overseas name)', 'Alexander Migl', 'CC BY-SA 4.0', F + 'BYD_Atto_3_1X7A6491.jpg'),
    p('interior', 'BYD Atto 3 interior (Japanese spec, right-hand drive)', '芯正', 'CC BY-SA 4.0', F + 'BYD_ATTO3_(8).jpg'),
  ],
  tang: [
    p('exterior', 'BYD Tang DM-i Moon Stone Grey (Philippines spec)', 'Ethan Llamas', 'CC BY-SA 4.0', F + 'BYD_Tang_DM-i_Moon_Stone_Grey_01.jpg'),
    p('interior', 'BYD Tang DM-i interior', 'Ethan Llamas', 'CC BY-SA 4.0', F + 'BYD_Tang_DM-i_interior.jpg'),
  ],
  xingrui: [
    p('exterior', '2021 Geely Preface 2.0T (front)', 'User3204', 'CC BY-SA 4.0', F + '2021_Geely_Preface_2.0T_(front).jpg'),
    p('interior', '2024 Geely Preface Flagship interior', 'Throwawayacc222', 'CC0 1.0', F + '2024_Geely_Preface_Flagship_interior.jpg'),
  ],
  boyuel: [
    p('exterior', '2023 Geely Boyue L (front)', 'Kevauto', 'CC BY-SA 4.0', F + '2023_Geely_Boyue_L,_front_8.3.23.jpg'),
    p('interior', '2023 Geely Boyue L interior', 'User3204', 'CC BY-SA 4.0', F + '2023_Geely_Boyue_L_interior.jpg'),
  ],
  emgrand: [
    p('exterior', 'Geely Emgrand IV (SS11)', 'Quzhouliulian', 'CC BY-SA 4.0', F + 'Geely_Emgrand_IV_004_(cropped).jpg'),
    p('interior', 'Proton S70 interior (rebadged Emgrand SS11, right-hand drive)', 'Leongyy02', 'CC BY 4.0', F + 'Proton_S70_Interior-_09072025.jpg'),
  ],
  'galaxy-e5': [
    p('exterior', 'Geely Galaxy E5', 'JustAnotherCarDesigner', 'CC0 1.0', F + 'Geely_Galaxy_E5_003_(cropped).jpg'),
    p('interior', 'Geely EX5 interior (Galaxy E5 overseas name)', 'Agratsa', 'CC0 1.0', F + '2024_Geely_EX5_1.jpg'),
  ],
  'galaxy-l7': [
    p('exterior', 'Geely Galaxy L7', 'JustAnotherCarDesigner', 'CC BY-SA 4.0', F + 'Geely_Galaxy_L7_010_(cropped).jpg'),
    p('interior', '2023 Geely Galaxy L7 interior', 'User3204', 'CC BY-SA 4.0', F + '2023_Geely_Galaxy_L7_interior.jpg'),
  ],
}

export const photoUrl = (modelId: string, kind: Photo['kind']) =>
  `${import.meta.env.BASE_URL}photos/${modelId}/${kind}.webp`
export const exteriorUrl = (modelId: string) => photoUrl(modelId, 'exterior')
