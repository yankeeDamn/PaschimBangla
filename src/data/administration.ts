import officers from "./district-officer-contacts.json";

// Office contacts published in the district's official directory, checked 18 December 2026.
// Use the role contact when the latest posting cannot be independently reconciled.
const additional: Record<string, string> = {
  "Alipurduar": "03564-255062",
  "Dakshin Dinajpur": "dm-bgt-wb@nic.in",
  "Howrah": "dm-how-wb@nic.in",
  "Jhargram": "03221-257915",
  "Kalimpong": "03552-255009",
  "Kolkata": "collectorkolkatawb@gmail.com",
  "Murshidabad": "03482251650",
  "Paschim Bardhaman": "0341-2254545",
  "Paschim Medinipur": "dmpmid@gmail.com"
};

export function administrationContact(district: string): string {
  return additional[district] ?? officers.find(row =>
    row.district === district && /^District Magistrate/.test(row.office)
  )?.email ?? "";
}
