// src/lib/guides.js
// Pre-written guides. The AI NEVER writes these; the app shows them as fixed text.
// !! Before launch, have your team check every line against NDRRMC, PHIVOLCS, BFP,
// !! and CDRRMO guidance. Edit freely: only this file controls the content.
// en = English, tl = Filipino. Each phase is a list of short steps.

export const GUIDES = {
  flood: {
    title: { en: 'Flood', tl: 'Baha' },
    en: {
      before: ['Know your evacuation center and the safest route.', 'Prepare your go-bag.', 'Move appliances and documents to a high place.', 'Follow PAGASA and CDRRMO advisories.'],
      during: ['Move to higher ground early. Do not wait for the water to rise.', 'Never walk, swim or drive through floodwater.', 'Turn off the main power switch if it is safe to reach it.', 'Call 911 if you are trapped.'],
      after: ['Return home only when authorities say it is safe.', 'Avoid floodwater. It may be dirty or have live wires.', 'Boil or use safe water until declared safe.', 'Report hazards in GCare.'],
    },
    tl: {
      before: ['Alamin ang evacuation center at ang pinakaligtas na daan.', 'Ihanda ang go-bag.', 'Ilagay sa mataas na lugar ang appliances at dokumento.', 'Sundin ang abiso ng PAGASA at CDRRMO.'],
      during: ['Lumipat agad sa mataas na lugar. Huwag hintayin tumaas ang tubig.', 'Huwag tumawid, lumangoy o magmaneho sa baha.', 'Patayin ang main switch kung ligtas itong abutin.', 'Tumawag sa 911 kung na-trap.'],
      after: ['Bumalik lang kapag sinabi ng awtoridad na ligtas na.', 'Iwasan ang baha. Maaaring marumi o may live wire.', 'Pakuluan o gumamit ng ligtas na tubig hanggang idineklarang ligtas.', 'I-report ang panganib sa GCare.'],
    },
  },
  fire: {
    title: { en: 'Fire', tl: 'Sunog' },
    en: {
      before: ['Install smoke alarms and keep a fire extinguisher.', 'Plan two exits and practice them.', "Don't overload outlets. Keep LPG and stoves safe.", 'Know the BFP number.'],
      during: ['Shout "Fire!" and get everyone out immediately.', 'Crawl low under smoke.', 'Feel doors before opening. Do not open a hot door.', 'Never go back inside. Call BFP/911 from outside.', 'Stop, drop and roll if your clothes catch fire.'],
      after: ['Do not enter until the BFP says it is safe.', 'Get medical care for burns and smoke inhalation.', 'Do not use damaged electrical or gas lines.', 'Report to GCare and your barangay.'],
    },
    tl: {
      before: ['Maglagay ng smoke alarm at fire extinguisher.', 'Magplano ng dalawang labasan at i-practice ito.', 'Huwag mag-overload ng saksakan. Ingatan ang LPG at kalan.', 'Alamin ang numero ng BFP.'],
      during: ['Sumigaw ng "Sunog!" at palabasin agad ang lahat.', 'Gumapang nang mababa kung may usok.', 'Hawakan muna ang pinto bago buksan. Huwag buksan kung mainit.', 'Huwag nang bumalik sa loob. Tumawag sa BFP/911 mula sa labas.', 'Stop, drop and roll kung nasusunog ang damit.'],
      after: ["Huwag pumasok hangga't hindi sinasabi ng BFP na ligtas.", 'Magpagamot sa paso at nalanghap na usok.', 'Huwag gamitin ang sirang linya ng kuryente o gas.', 'Mag-report sa GCare at sa barangay.'],
    },
  },
  typhoon: {
    title: { en: 'Typhoon / strong wind', tl: 'Bagyo' },
    en: {
      before: ['Follow PAGASA signals and CDRRMO orders.', 'Secure the roof, windows and loose objects.', 'Charge phones and power banks. Prepare your go-bag.', 'Evacuate early if you live in a flood- or landslide-prone area.'],
      during: ['Stay indoors, away from windows.', 'Do not go out during strong wind.', 'Keep a radio or phone on for updates.', 'Evacuate immediately if officials order it.'],
      after: ['Stay away from fallen poles and loose wires.', 'Avoid flooded and damaged areas.', 'Check on neighbors, especially the elderly.', 'Report hazards in GCare.'],
    },
    tl: {
      before: ['Sundin ang signal ng PAGASA at utos ng CDRRMO.', 'Itali o ayusin ang bubong, bintana at maluwag na gamit.', 'I-charge ang phone at power bank. Ihanda ang go-bag.', 'Lumikas nang maaga kung nakatira sa lugar na binabaha o guguho.'],
      during: ['Manatili sa loob, malayo sa bintana.', 'Huwag lumabas kung malakas ang hangin.', 'Magbukas ng radyo o phone para sa balita.', 'Lumikas agad kung iniutos ng opisyal.'],
      after: ['Lumayo sa natumbang poste at nakalaylay na kable.', 'Iwasan ang baha at nasirang lugar.', 'Kumustahin ang kapitbahay, lalo na ang matatanda.', 'I-report ang panganib sa GCare.'],
    },
  },
  landslide: {
    title: { en: 'Landslide', tl: 'Landslide / Guho' },
    en: {
      before: ['Know if your area is landslide-prone.', 'Watch for cracks in the ground or walls and tilting trees or poles.', 'Evacuate early during heavy, continuous rain.'],
      during: ['Move away from the slide path right away, to the side and to higher stable ground.', 'Listen for rumbling or cracking. Run if you hear it.', 'Call 911 if anyone is trapped. Do not dig alone.'],
      after: ['Stay away from the slide area. More slides can follow.', 'Report trapped people to rescuers.', 'Watch for broken utilities and flooding.'],
    },
    tl: {
      before: ['Alamin kung landslide-prone ang lugar ninyo.', 'Bantayan ang bitak sa lupa o pader at ang tumatabing puno o poste.', 'Lumikas nang maaga kung malakas at tuloy-tuloy ang ulan.'],
      during: ['Lumayo agad sa daanan ng guho, patagilid at papunta sa mataas na matatag na lugar.', 'Making sa dagundong o lagitik. Tumakbo kung marinig ito.', 'Tumawag sa 911 kung may na-trap. Huwag maghukay nang mag-isa.'],
      after: ['Lumayo sa lugar ng guho. Maaaring may sumunod pa.', 'Sabihin sa rescuer kung may na-trap.', 'Mag-ingat sa sirang linya at baha.'],
    },
  },
  earthquake: {
    title: { en: 'Earthquake', tl: 'Lindol' },
    en: {
      before: ['Secure heavy furniture and appliances.', 'Know safe spots and exits. Hold drills.', 'Prepare your go-bag and a family meeting point.'],
      during: ['DROP, COVER and HOLD ON under a sturdy table.', 'Stay away from windows, shelves and glass.', 'If outside, move to an open area away from buildings, poles and wires.', 'Do not use the elevator.'],
      after: ['Expect aftershocks. Drop, cover and hold on again.', 'Check for injuries and fire or gas leaks.', 'Evacuate damaged buildings.', 'Check PHIVOLCS for official updates.'],
    },
    tl: {
      before: ['Ikabit o ayusin ang mabibigat na kasangkapan.', 'Alamin ang ligtas na lugar at labasan. Mag-drill.', 'Ihanda ang go-bag at lugar na tagpuan ng pamilya.'],
      during: ['DUCK, COVER at HOLD sa ilalim ng matibay na mesa.', 'Lumayo sa bintana, estante at salamin.', 'Kung nasa labas, pumunta sa bukas na lugar, malayo sa gusali, poste at kable.', 'Huwag gumamit ng elevator.'],
      after: ['Asahan ang aftershock. Mag-duck, cover at hold ulit.', 'Tingnan kung may sugatan, sunog o tagas ng gas.', 'Lumabas sa nasirang gusali.', 'Tingnan ang PHIVOLCS para sa opisyal na balita.'],
    },
  },
  power: {
    title: { en: 'Power outage / live wire', tl: 'Brownout / live wire' },
    en: {
      before: ['Keep flashlights, power banks and batteries ready.', 'Unplug sensitive appliances during storms.'],
      during: ['Use flashlights, not candles.', 'Never touch fallen or hanging wires. Stay at least several meters away and warn others.', 'Call MERALCO to report. Call 911 if someone is hurt.', 'Keep the fridge closed to keep food cold.'],
      after: ['Check appliances before switching them on.', 'Throw away food that has spoiled.', 'Report damaged poles or wires in GCare.'],
    },
    tl: {
      before: ['Maghanda ng flashlight, power bank at baterya.', 'I-unplug ang appliances kapag may bagyo.'],
      during: ['Gumamit ng flashlight, huwag kandila.', 'Huwag hawakan ang natumba o nakalaylay na kable. Lumayo at balaan ang iba.', 'Tumawag sa MERALCO para i-report. Tumawag sa 911 kung may nasaktan.', 'Huwag buksan ang ref para manatiling malamig ang pagkain.'],
      after: ['Suriin ang appliances bago buksan.', 'Itapon ang panis na pagkain.', 'I-report ang sirang poste o kable sa GCare.'],
    },
  },
  water: {
    title: { en: 'Water interruption / leak', tl: 'Walang tubig / tagas' },
    en: {
      before: ['Store drinking water: about 3 liters per person per day.', 'Fill clean containers when an interruption is announced.'],
      during: ['Use stored water for drinking and cooking first.', 'Close the main valve if a pipe bursts.', 'Report to PrimeWater.'],
      after: ['Run taps until the water is clear.', 'Boil drinking water if it looks or smells unusual.', 'Report leaks or dirty water in GCare.'],
    },
    tl: {
      before: ['Mag-imbak ng inuming tubig: mga 3 litro bawat tao bawat araw.', 'Punuin ang malinis na lalagyan kapag may abiso ng interruption.'],
      during: ['Unahin ang naimbak na tubig sa pag-inom at pagluluto.', 'Isara ang main valve kung pumutok ang tubo.', 'Mag-report sa PrimeWater.'],
      after: ['Padaluyin ang gripo hanggang luminaw ang tubig.', 'Pakuluan ang inuming tubig kung kakaiba ang itsura o amoy.', 'I-report ang tagas o maruming tubig sa GCare.'],
    },
  },
};

export const GOBAG = {
  title: { en: 'Go-bag and emergency kit', tl: 'Go-bag at emergency kit' },
  en: {
    Supplies: ['Drinking water (3 liters per person per day, 3 days)', 'Ready-to-eat food (3 days)', 'Flashlight, extra batteries, power bank', 'Battery or crank radio', 'Whistle', 'Face masks, alcohol, soap, hygiene items', 'Cash in small bills'],
    Health: ['First-aid kit', 'Personal medicines (at least 3 days)', 'Glasses, and items for babies, elderly or pets if needed'],
    Documents: ['Copies of IDs, birth and school records, insurance', 'Put them in a waterproof bag or envelope', 'List of family contacts and key hotlines on paper'],
    'Family plan': ['Agree on a meeting point near home and one outside the area', 'Know your evacuation center and route', 'Choose one out-of-town contact everyone can message', 'Check and refresh the bag every 6 months'],
  },
  tl: {
    Gamit: ['Inuming tubig (3 litro bawat tao bawat araw, 3 araw)', 'Pagkaing hindi na kailangang lutuin (3 araw)', 'Flashlight, extrang baterya, power bank', 'Radyong de-baterya o de-kamay', 'Pito (whistle)', 'Face mask, alcohol, sabon, gamit pang-kalinisan', 'Pera sa maliliit na barya o papel'],
    Kalusugan: ['First-aid kit', 'Personal na gamot (hindi bababa sa 3 araw)', 'Salamin sa mata, at gamit ng sanggol, matanda o alaga kung kailangan'],
    Dokumento: ['Kopya ng ID, birth/school records, insurance', 'Ilagay sa waterproof na bag o sobre', 'Nakasulat na listahan ng contact ng pamilya at hotlines'],
    'Plano ng pamilya': ['Magkasundo sa tagpuan malapit sa bahay at isa sa labas ng lugar', 'Alamin ang evacuation center at ruta', 'Pumili ng isang kamag-anak sa malayo na pwedeng i-text ng lahat', 'Suriin at i-refresh ang bag kada 6 na buwan'],
  },
};

/* ---------- Matching ---------- */
const TL_WORDS = /\b(ang|ng|sa|ako|ko|mo|po|paano|ano|gawin|dapat|bago|habang|pagkatapos|baha|bagyo|lindol|sunog|guho|kuryente|tubig|ba|na|naman|lang|may|walang|saan|ilang)\b/i;
export const detectLang = (text) => (TL_WORDS.test(String(text || '')) ? 'tl' : 'en');

const HAZARD_WORDS = {
  flood: /\b(flood|flooding|baha|binabaha)\b/i,
  fire: /\b(fire|sunog|nasusunog)\b/i,
  typhoon: /\b(typhoon|storm|bagyo|strong wind|hangin)\b/i,
  landslide: /\b(landslide|guho|pagguho)\b/i,
  earthquake: /\b(earthquake|lindol|quake)\b/i,
  power: /\b(power (outage|cut)|brownout|blackout|kuryente|live wire)\b/i,
  water: /\b(water (interruption|outage)|walang tubig|tubig|pipe|leak)\b/i,
};
const GUIDE_INTENT = /(what to do|what should i do|what do i do|paano|ano (ang )?gagawin|gawin|dapat gawin|guide|tips|safety|ligtas|before|during|after|bago|habang|pagkatapos|prepare|paghahanda|handa)/i;
const NOT_GUIDE = /(report|i-?report|alert|status|ulat|babala|volunteer|event)/i;
const PHASES = {
  before: /\b(before|bago|prepare|paghahanda|handa)\b/i,
  during: /\b(during|habang|now|ngayon)\b/i,
  after: /\b(after|pagkatapos|pagkatapos ng)\b/i,
};
const GOBAG_WORDS = /(go[- ]?bag|emergency kit|survival kit|kit|family (emergency )?plan|meeting point|evacuation bag|dapat dalhin|ihanda sa bag)/i;

// Returns { kind: 'gobag', lang } | { kind: 'guide', hazard, phase|null, lang } | null
export function findGuide(text) {
  const t = String(text || '');
  const lang = detectLang(t);
  if (GOBAG_WORDS.test(t) && !NOT_GUIDE.test(t)) return { kind: 'gobag', lang };
  if (!GUIDE_INTENT.test(t) || NOT_GUIDE.test(t)) return null;
  const hazard = Object.keys(HAZARD_WORDS).find((h) => HAZARD_WORDS[h].test(t));
  if (!hazard) return null;
  const phase = Object.keys(PHASES).find((p) => PHASES[p].test(t)) || null;
  return { kind: 'guide', hazard, phase, lang };
}

export const PHASE_LABEL = {
  en: { before: 'Before', during: 'During', after: 'After' },
  tl: { before: 'Bago', during: 'Habang', after: 'Pagkatapos' },
};
