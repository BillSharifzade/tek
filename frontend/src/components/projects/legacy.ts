import { fetchProject } from "./fetch";

/**
 * Проекты старого сайта tectj.com (Битрикс, /projects/<номер>/) → адреса проектов нового сайта.
 * Ссылки на них напечатаны QR-кодами в каталогах ТЭК, поэтому старые номера должны открываться всегда.
 * Варианты адресов — по порядку: первый существующий проект и открывается (в базах демо и сида адреса местами разные).
 * Номера без пары (и пары, которых нет в базе) ведут на список проектов.
 * Сопоставлено по названиям 08.12.2026, 69 проектов старого сайта.
 */
const LEGACY_PROJECTS: Record<string, string[]> = {
  "562": ["perenos-lep-110-kv-na-saodat-dushanbe"],
  "563": ["ps-radiostantsiya-i-promyshlennaya-ru-legrand", "stroitelstvo-ps-radiostantsiya-110-35-10"],
  "564": ["ps-promyshlennaya-zhestkaya-oshinovka-na-podstantsii", "rekonstruktsiya-ps-promyshlennaya-110-35-10"],
  "565": ["rekonstruktsiya-ps-promyshlennaya-110-35-10"],
  "566": ["rekonstruktsiya-ps-promyshlennaya-110-35-10"],
  "568": ["shugnan-vi-stroitelstvo-lep-10-0-4-v-andez-gordzhvin-tirchid"],
  "569": ["shugnan-vi-stroitelstvo-lep-10-0-4-v-andez-gordzhvin-tirchid"],
  "570": ["rekonstruktsiya-tadzhik-azot"],
  "779": ["reabilitatsiya-avtodorogi-kyzylkala-bokhtar", "reabilitatsiya-dorogi-kyzylkala-bokhtar"],
  "1414": ["rogunskaya-ges-zapusk-pervogo-agregata"],
  "1415": ["tsod-gazprom"],
  "1416": ["pervyy-kommercheskiy-tsod-v-tadzhikistane", "tsod-koinoti-nav"],
  "1417": ["renovatsiya-osvescheniya-ismoilitskogo-tsentra-v-dushanbe"],
  "1418": ["dugovaya-zaschita-laym-i-mufty-dlya-ps-romit"],
  "1419": ["elektrosnabzhenie-tsekha-rotorov-nurekskoy-ges", "nurekskaya-ges-elektrosnabzhenie-tsekha-rotorov"],
  "1430": ["islamskiy-institut-im-imama-abu-khanify"],
  "1431": ["nurekskaya-ges-kns-dlya-oru-500kv"],
  "1434": ["lep-110kv-v-yazgulom-vanch-i-lep-35-0-4kv-v-khekhik"],
  "1436": ["omicron-cpc-100-dlya-schetchikov-na-setyakh-35-500kv"],
  "1563": ["ispytatelnoe-oborudovanie-dlya-zavoda-imod"],
  "1564": ["stroitelstvo-lep-110kv-v-pastkhuf-vomar"],
  "1565": ["stroitelstvo-lep-110kv-v-buni-vomar"],
  "1566": ["stroitelstvo-lep-35kv-v-surkhsangov-tekharv"],
  "1567": ["stroitelstvo-lep-35kv-v-nulvand-khostav-i-rozh-1"],
  "1568": ["stroitelstvo-lep-10-0-4kv-v-khorog-rushon-murgab-vanch"],
  "1569": ["ispytatelnoe-oborudovanie-omicron-dlya-kayrakkumskoy-ges"],
  "1572": ["rezervnoe-elektrosnabzhenie-golovnogo-ofisa-icb"],
  "1575": ["1000-kvt-energii-dlya-krupneyshego-supermarketa-relax", "1000-kvt-dlya-krupneyshego-supermarketa-relax"],
  "1577": ["stroitelstvo-otelya-wyndham", "otel-wyndham"],
  "1579": ["rezervnoe-elektrosnabzhenie-ofisa-fonda-aga-khana"],
  "1583": ["rezervnoe-elektrosnabzhenie-tsrb-v-khovaling"],
  "1584": ["rezervnoe-elektrosnabzhenie-tsrb-v-fayzabad", "rezervnoe-elektrosnabzhenie-bolnitsy-v-fayzabad"],
  "1590": ["rezervnoe-elektrosnabzhenie-bazovykh-stantsiy-megafon"],
  "1593": ["rezervnoe-elektrosnabzhenie-fridom-bank"],
  "1594": ["rezervnoe-elektrosnabzhenie-angara-v-aeroportu-dushanbe"],
  "1597": ["rezervnoe-pitanie-avtosalonov-byd-jac-chery"],
  "1601": ["rezervnoe-elektrosnabzhenie-zavoda-imod"],
  "1603": ["rezervnoe-elektrosnabzhenie-dachi-fk-istiklol"],
  "1609": ["stroitelstvo-telestudii-dushanbe-hd"],
  "1611": ["7-etazhnaya-parkovka-v-dushanbe"],
  "1612": ["restoran-syrovarnya"],
  "1615": ["stroitelstvo-restorana-caf-bukhoro"],
  "1618": ["vl-110kv-dlya-novogo-parlamenta-rt"],
  "1619": ["vl-110kv-poytakht-markazi"],
  "1620": ["vl-110kv-ul-a-chomi"],
  "1621": ["vnutrennee-osveschenie-zdaniya-narodnoy-demokraticheskoy-partii"],
  "1630": ["stroitelstvo-radisson-collection-hotel"],
  "1683": ["energosnabzhenie-zolotykh-mestorozhdeniy"],
  "1689": ["rezervnoe-elektrosnabzhenie-horizon-private-school"],
  "1690": ["rezervnoe-elektrosnabzhenie-ofisa-spitamen-bank"],
};

/** Номер проекта старого сайта (`/projects/1414`) → адрес на новом сайте; `null` — это не старый номер. */
export async function legacyProjectPath(slug: string): Promise<string | null> {
  if (!/^\d+$/.test(slug)) return null;
  for (const candidate of LEGACY_PROJECTS[slug] ?? []) {
    if (await fetchProject(candidate)) return `/projects/${candidate}`;
  }
  return "/projects";
}
