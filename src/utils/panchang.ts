import SunCalc from 'suncalc';

export interface PanchangData {
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  rahuKalam: string;
  yamagandam: string;
  gulika: string;
  nallaNeram: string;
  tamilMonth: string;
  sunrise: string;
  sunset: string;
  isPurnima: boolean;
  isAmavasya: boolean;
}

// A simplified approximation for demo purposes. 
// Real Panchangam requires high-precision ephemeris data.
export function getPanchang(date: Date, lat: number = 13.0827, lon: number = 80.2707): PanchangData {
  const times = SunCalc.getTimes(date, lat, lon);
  
  const sunrise = times.sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const sunset = times.sunset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Tamil Month Approximations (Day of year roughly)
  const tamilMonths = [
    { name: 'Thai', startMonth: 0, startDay: 14 },
    { name: 'Maasi', startMonth: 1, startDay: 13 },
    { name: 'Panguni', startMonth: 2, startDay: 14 },
    { name: 'Chithirai', startMonth: 3, startDay: 14 },
    { name: 'Vaikasi', startMonth: 4, startDay: 15 },
    { name: 'Aani', startMonth: 5, startDay: 15 },
    { name: 'Aadi', startMonth: 6, startDay: 16 },
    { name: 'Aavani', startMonth: 7, startDay: 17 },
    { name: 'Purattasi', startMonth: 8, startDay: 17 },
    { name: 'Aippasi', startMonth: 9, startDay: 18 },
    { name: 'Karthigai', startMonth: 10, startDay: 17 },
    { name: 'Margazhi', startMonth: 11, startDay: 16 }
  ];

  let tamilMonth = 'Thai';
  for (let i = 0; i < tamilMonths.length; i++) {
    const m = tamilMonths[i];
    const checkDate = new Date(date.getFullYear(), m.startMonth, m.startDay);
    if (date >= checkDate) {
      tamilMonth = m.name;
    } else {
      break;
    }
  }
  // Wrap around for end of year/beginning
  if (date < new Date(date.getFullYear(), 0, 14)) {
    tamilMonth = 'Margazhi';
  }

  // Simplified Tithi Calculation (Approximation)
  // 1 moon cycle = 29.53 days. 30 tithis.
  // 1 moon cycle = 29.53 days. 30 tithis.
  const tithis = [
    'Prathama', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashti', 'Saptami', 'Ashtami',
    'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
    'Prathama', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashti', 'Saptami', 'Ashtami',
    'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'
  ];
  
  // Calculate lunar day (more precise approximation)
  const lwa = (d: Date) => {
    const msPerDay = 86400000;
    const date = d.getTime();
    const newMoonDate = new Date('2024-01-11').getTime(); // Reference point
    const lunarMonth = 29.530588853;
    const age = ((date - newMoonDate) / msPerDay) % lunarMonth;
    return (age / lunarMonth) * 30;
  };

  const lunarDay = lwa(date);
  const tithiIndex = Math.floor(lunarDay);
  const tithi = tithis[tithiIndex];
  const isPurnima = tithi === 'Purnima';
  const isAmavasya = tithi === 'Amavasya';
  
  // Simplified Nakshatra (based on lunar cycle + solar cycle offset)
  const nakshatras = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
  ];
  const nakshatra = nakshatras[Math.floor((lunarDay * 27) / 30) % 27];

  // Precise Rahu Kalam calculation (base on day length)
  const dayOfWeek = date.getDay(); // 0-6 (Sun-Sat)
  const sunriseTime = times.sunrise.getTime();
  const sunsetTime = times.sunset.getTime();
  const dayLength = sunsetTime - sunriseTime;
  const partLength = dayLength / 8;

  const getSlotTime = (partIndex: number) => {
    const start = new Date(sunriseTime + (partIndex - 1) * partLength);
    const end = new Date(sunriseTime + partIndex * partLength);
    return `${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  // Rahu Kalam Slots: 
  // Mon: 2, Tue: 7, Wed: 5, Thu: 6, Fri: 4, Sat: 3, Sun: 8
  const rahuSlots = [8, 2, 7, 5, 6, 4, 3];
  const yamagandamSlots = [5, 4, 3, 2, 1, 7, 6];
  const gulikaSlots = [7, 6, 5, 4, 3, 2, 1];

  // Nalla Neram (Simplified fixed slots for demo, adjusted for sunrise)
  const nallaNeramSlots = [
    [2, 7], // Sun
    [1, 7], // Mon
    [2, 8], // Tue
    [3, 8], // Wed
    [3, 9], // Thu
    [3, 8], // Fri
    [2, 8]  // Sat
  ];

  const getSlotRanges = (slots: number[]) => {
    return slots.map(s => getSlotTime(s)).join(', ');
  };

  return {
    tithi,
    nakshatra,
    yoga: 'Siddha',
    karana: 'Bava',
    rahuKalam: getSlotTime(rahuSlots[dayOfWeek]),
    yamagandam: getSlotTime(yamagandamSlots[dayOfWeek]),
    gulika: getSlotTime(gulikaSlots[dayOfWeek]),
    nallaNeram: getSlotRanges(nallaNeramSlots[dayOfWeek]),
    tamilMonth,
    sunrise,
    sunset,
    isPurnima,
    isAmavasya,
  };
}

export function getUpcomingEvents(startDate: Date, count: number = 3): { date: Date, tithi: string }[] {
  const events: { date: Date, tithi: string }[] = [];
  let checkDate = new Date(startDate);
  
  while (events.length < count) {
    checkDate.setDate(checkDate.getDate() + 1);
    const p = getPanchang(checkDate);
    if (p.isPurnima || p.isAmavasya) {
      events.push({ date: new Date(checkDate), tithi: p.tithi });
    }
    // Safety break
    if (checkDate.getTime() > startDate.getTime() + 60 * 86400000) break;
  }
  return events;
}
