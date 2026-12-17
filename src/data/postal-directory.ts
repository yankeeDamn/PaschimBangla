import officers from "./district-officer-contacts.json";
import snapshots from "./postal-places.json";

export const officerDirectory: Record<string, string> = {
  "Alipurduar": "https://alipurduar.gov.in/about-district/whos-who/",
  "Bankura": "https://bankura.gov.in/whos-who/",
  "Birbhum": "https://birbhum.gov.in/whos-who/",
  "Cooch Behar": "https://coochbehar.gov.in/about-district/whos-who/",
  "Dakshin Dinajpur": "https://ddinajpur.nic.in/collectorate/",
  "Darjeeling": "https://darjeeling.gov.in/about-district/whos-who/",
  "Hooghly": "https://hooghly.nic.in/whos-who/",
  "Howrah": "https://howrah.gov.in/whos-who/",
  "Jalpaiguri": "https://jalpaiguri.gov.in/whos-who/",
  "Jhargram": "https://jhargram.gov.in/about-district/whos-who/",
  "Kalimpong": "https://kalimpong.gov.in/about-district/whos-who/",
  "Kolkata": "https://kolkatacollectorate.wb.gov.in/whos-who/",
  "Malda": "https://malda.gov.in/about-district/whos-who/",
  "Murshidabad": "https://murshidabad.gov.in/about-district/whos-who/",
  "Nadia": "https://nadia.gov.in/about-district/whos-who/",
  "North 24 Parganas": "https://north24parganas.gov.in/about-district/whos-who/",
  "Paschim Bardhaman": "https://paschimbardhaman.gov.in/about-district/whos-who/",
  "Paschim Medinipur": "https://paschimmedinipur.gov.in/about-district/whos-who/",
  "Purba Bardhaman": "https://purbabardhaman.nic.in/about-district/whos-who/",
  "Purba Medinipur": "https://purbamedinipur.gov.in/about-district/whos-who/",
  "Purulia": "https://purulia.gov.in/whos-who/",
  "South 24 Parganas": "https://s24pgs.gov.in/about-district/whos-who/",
  "Uttar Dinajpur": "https://uttardinajpur.gov.in/about-district/whos-who/"
};

const postalPlaces = snapshots.flatMap(({ district, source, places }) =>
  places.map(([name, pin]) => ({ district, source, name, pin })),
);

export function searchPostalPlaces(input: string) {
  const words = input.trim().toLowerCase().split(/\s+/);
  if (words[0].length < 2) return [];
  return postalPlaces.filter(({ district, name, pin }) => {
    const label = (name + " " + district).toLowerCase();
    return words.every((word) => /^\d+$/.test(word) ? word === pin : label.includes(word));
  });
}

export function searchDistrictOfficers(input: string) {
  const words = input.trim().toLowerCase().split(/\s+/);
  if (words[0].length < 2) return [];
  return officers.filter(({ person, office, district }) => {
    const text = [person, office, district].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
