/**
 * Image registry. Every photo on the site comes from here.
 *
 * Photos live in /public/images/work (imported with
 * `node scripts/import-photos.mjs <folder>`, which strips EXIF/GPS data).
 * `position` is the CSS object-position used when a photo is cropped to a
 * frame (e.g. "50% 30%" keeps the upper part visible).
 */
import type { Locale } from "@/i18n/config";

export type SiteImageDef = { src: string; width: number; height: number; position?: string };
type Alt = Record<Locale, string>;
export type WorkPhoto = SiteImageDef & { alt: Alt };

const w = (name: string, width: number, height: number, alt: Alt, position?: string): WorkPhoto => ({
  src: `/images/work/${name}.jpg`,
  width,
  height,
  alt,
  position,
});

/** Every real photo, with alt text in each language. */
export const work = {
  truckLoadStrapped: w("truck-load-strapped", 960, 1280, {
    pt: "Móvel embalado e preso com cintas dentro do camião",
    en: "Wrapped furniture strapped securely inside the truck",
    ru: "Упакованная мебель закреплена ремнями в кузове",
  }),
  sofaWrapping: w("sofa-wrapping", 720, 1280, {
    pt: "Membro da equipa a proteger um sofá antes da mudança",
    en: "Team member protecting a sofa before the move",
    ru: "Сотрудник упаковывает диван перед переездом",
  }, "50% 30%"),
  officeBoxes: w("office-boxes", 960, 1280, {
    pt: "Caixas de escritório identificadas e prontas para transporte",
    en: "Labelled office boxes ready for transport",
    ru: "Подписанные офисные коробки готовы к перевозке",
  }),
  furnitureWrapped: w("furniture-wrapped", 960, 1280, {
    pt: "Peças de mobiliário protegidas com película",
    en: "Furniture pieces protected with stretch film",
    ru: "Мебель, защищённая стретч-плёнкой",
  }),
  rubbleVan: w("rubble-van", 1280, 720, {
    pt: "Sacos de entulho de obra carregados na carrinha",
    en: "Construction rubble bags loaded in the van",
    ru: "Мешки со строительным мусором в фургоне",
  }),
  wallUnitDismantling: w("wall-unit-dismantling", 1280, 960, {
    pt: "Desmontagem de um móvel de sala antes do transporte",
    en: "Dismantling a living-room unit before transport",
    ru: "Разборка мебельной стенки перед перевозкой",
  }, "40% 50%"),
  roomCleared: w("room-cleared", 720, 1280, {
    pt: "Divisão já esvaziada no fim de uma mudança",
    en: "Room cleared at the end of a move",
    ru: "Освобождённая комната после переезда",
  }),
  roomDismantled: w("room-dismantled", 720, 1280, {
    pt: "Móveis desmontados e colchão prontos para sair",
    en: "Dismantled furniture and mattress ready to go",
    ru: "Разобранная мебель и матрас готовы к выносу",
  }),
  boxesStacked: w("boxes-stacked", 1280, 590, {
    pt: "Caixas de mudança fechadas e empilhadas",
    en: "Sealed moving boxes, stacked",
    ru: "Закрытые коробки для переезда",
  }),
  wardrobeAssembled: w("wardrobe-mirrored", 960, 1280, {
    pt: "Roupeiro montado no novo espaço",
    en: "Wardrobe reassembled in the new home",
    ru: "Шкаф собран на новом месте",
  }, "50% 40%"),
  boxesLabelled: w("boxes-labelled", 590, 1280, {
    pt: "Caixas numeradas por divisão",
    en: "Boxes numbered by room",
    ru: "Коробки, пронумерованные по комнатам",
  }),
  boxesNumbered: w("boxes-numbered", 590, 1280, {
    pt: "Caixas de mudança numeradas e empilhadas",
    en: "Numbered moving boxes, stacked",
    ru: "Пронумерованные коробки для переезда",
  }),
  boxesCorner: w("boxes-corner", 590, 1280, {
    pt: "Caixas e cadeiras dobradas prontas para recolha",
    en: "Boxes and folded chairs ready for pick-up",
    ru: "Коробки и сложенные стулья готовы к погрузке",
  }, "50% 60%"),
  wardrobeSuitcases: w("wardrobe-suitcases", 591, 1280, {
    pt: "Bagagem arrumada num roupeiro após a mudança",
    en: "Luggage put away in a wardrobe after the move",
    ru: "Чемоданы разложены в шкафу после переезда",
  }, "50% 45%"),
  rubbleBags: w("rubble-bags", 720, 1280, {
    pt: "Carrinha carregada com sacos de entulho",
    en: "Van loaded with rubble bags",
    ru: "Фургон, загруженный мешками с мусором",
  }, "50% 60%"),
  furnitureStorage: w("furniture-storage", 590, 1210, {
    pt: "Mobiliário desmontado e arrumado para transporte",
    en: "Dismantled furniture stacked for transport",
    ru: "Разобранная мебель сложена для перевозки",
  }),
  onTheRoad: w("on-the-road", 960, 1280, {
    pt: "Na estrada, a caminho do destino",
    en: "On the road to the destination",
    ru: "В пути к месту назначения",
  }, "50% 45%"),
  truckLoaded: w("truck-loaded", 960, 1280, {
    pt: "Carga protegida e presa com cintas no camião",
    en: "Protected load secured with straps in the truck",
    ru: "Защищённый груз закреплён ремнями в кузове",
  }),
  cabinetAssembled: w("cabinet-assembled", 777, 1280, {
    pt: "Móvel de cozinha montado após a entrega",
    en: "Kitchen unit assembled after delivery",
    ru: "Кухонный модуль собран после доставки",
  }, "50% 60%"),
  truckFurniturePanels: w("truck-furniture-panels", 590, 1215, {
    pt: "Móveis desmontados e poltrona arrumados no camião",
    en: "Dismantled furniture and an armchair loaded in the truck",
    ru: "Разобранная мебель и кресло загружены в кузов",
  }, "50% 55%"),
} satisfies Record<string, WorkPhoto>;

export type WorkKey = keyof typeof work;

/** The main photo of each section. Alt texts come from the dictionaries. */
export const images = {
  hero: work.truckLoadStrapped,
  residential: work.boxesNumbered,
  why: work.sofaWrapping,
  office: work.officeBoxes,
  deliveries: work.furnitureWrapped,
  waste: work.rubbleVan,
  handyman: work.cabinetAssembled,
  about: work.wallUnitDismantling,
} satisfies Record<string, SiteImageDef>;

export type ImageKey = keyof typeof images;

/** Photo sets for the "our work" galleries. */
export const galleries = {
  home: ["truckFurniturePanels", "truckLoaded", "wardrobeAssembled", "boxesLabelled", "rubbleBags", "furnitureStorage", "wardrobeSuitcases", "roomCleared", "onTheRoad"],
  residential: ["roomDismantled", "wardrobeSuitcases", "roomCleared"],
  office: ["boxesStacked", "boxesLabelled", "furnitureStorage"],
  deliveries: ["truckLoaded", "furnitureStorage", "wardrobeAssembled"],
  waste: ["rubbleBags", "roomDismantled"],
  handyman: ["wardrobeAssembled", "wallUnitDismantling", "roomDismantled"],
  about: ["onTheRoad", "truckLoaded", "furnitureStorage"],
} satisfies Record<string, WorkKey[]>;
