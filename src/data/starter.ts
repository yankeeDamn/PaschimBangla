import { categories, designations, type GuideSnapshot } from "../lib/model";
import { birbhumAdditionalStationSeed } from "./birbhum-police";
export const officeContacts: Record<
  string,
  { dm_name: string; dm_phone: string; dm_email: string }
> = {
  birbhum: { dm_name: "Dhaval Jain, IAS", dm_phone: "03462-255222", dm_email: "dm-bir@nic.in" },
  "paschim-bardhaman": {
    dm_name: "Ponnambalam S., IAS",
    dm_phone: "0341-2254545",
    dm_email: "dmpaschimbardhaman@gmail.com",
  },
  kolkata: {
    dm_name: "Krishnendu Basak, WBCS (Executive)",
    dm_phone: "6293695354",
    dm_email: "collectorkolkatawb@gmail.com",
  },
};
export const stateSeed = {
  id: 1,
  state_name: "West Bengal",
  ruling_party: "Bharatiya Janata Party",
  chief_minister: "Suvendu Adhikari",
  governor: "R. N. Ravi",
  emergency_helplines: [
    { label: "Emergency", number: "112" },
    { label: "Cyber fraud", number: "1930" },
    { label: "Women’s helpline", number: "1091" },
    { label: "Police", number: "100" },
  ],
};
export const policeSeed = [
  {
    slug: "birbhum",
    jurisdiction_name: "Birbhum Police District",
    head_designation: designations[0],
    officer_name: "Vidit Raj Bhundesh, IPS",
    control_room_phone: "03462-255523",
    official_email: "spbirbhum@policewb.gov.in",
  },
  {
    slug: "paschim-bardhaman",
    jurisdiction_name: "Asansol-Durgapur Police Commissionerate",
    head_designation: designations[1],
    officer_name: "Pranav Kumar, IPS",
    control_room_phone: "9433469745",
    official_email: "cpadpc@gmail.com",
  },
  {
    slug: "kolkata",
    jurisdiction_name: "Kolkata Police",
    head_designation: designations[1],
    officer_name: "Ajay Nand, IPS",
    control_room_phone: "033-22143024",
    official_email: "cp@kolkatapolice.gov.in",
  },
];
const stationEntries = [
  ["birbhum", "Suri", "Satyam Kr. Ghosh", "731101", "", "9147888496", "Suri Police Station, Suri"],
  [
    "birbhum",
    "Rampurhat",
    "Santanu Adhikary",
    "731224",
    "",
    "9147888498",
    "Rampurhat Police Station, Rampurhat",
  ],
  [
    "birbhum",
    "Bolpur",
    "Sudipta Mukherjee",
    "731204",
    "",
    "9147888497",
    "Bolpur Police Station, Bolpur",
  ],
  [
    "paschim-bardhaman",
    "Asansol South",
    "Akhilesh Singh",
    "713301",
    "",
    "9147889398",
    "G.T. Road at Asansol Station Road, opposite the fire brigade",
  ],
  [
    "paschim-bardhaman",
    "Durgapur",
    "Manab Ghosh",
    "713204",
    "",
    "9147889404",
    "Arabindo Avenue, E.F. Line, A-Zone, Durgapur",
  ],
  [
    "paschim-bardhaman",
    "Raniganj",
    "Sanjoy Kundu",
    "713347",
    "",
    "9147889400",
    "R.R. Road near Atwari More, Raniganj",
  ],
  [
    "paschim-bardhaman",
    "Kulti",
    "Ashok Sinha Mahapatra",
    "713343",
    "",
    "9147889394",
    "Kulti Thana More to Kulti Station Road",
  ],
  [
    "kolkata",
    "Bowbazar",
    "Rajeeb Sarkar",
    "700012",
    "033-22114813",
    "6292258006",
    "13 Kapiltolla Lane, Kolkata",
  ],
  [
    "kolkata",
    "Park Street",
    "Amit Kumar Chatterjee",
    "700016",
    "033-22268321",
    "6292258101",
    "Park Street, Kolkata",
  ],
];
// Rounded points identify station localities on the district atlas.
const stationPoints: Record<string, [number, number]> = {
  Suri: [23.91, 87.526],
  Rampurhat: [24.178, 87.783],
  Bolpur: [23.663, 87.697],
  Kulti: [23.734, 86.845],
  Raniganj: [23.612, 87.115],
  Durgapur: [23.569, 87.287],
  "Asansol South": [23.685, 86.974],
  Bowbazar: [22.569, 88.357],
  "Park Street": [22.55, 88.356],
};
const existingStationSeed = stationEntries.map(
  ([slug, station_name, officer_in_charge, pin, landline, mobile, address]) => ({
    slug,
    station_name,
    officer_in_charge,
    latitude: stationPoints[station_name][0],
    longitude: stationPoints[station_name][1],
    pin_codes: pin || null,
    landline: landline || null,
    mobile,
    address,
  }),
);
export const stationSeed = [...existingStationSeed, ...birbhumAdditionalStationSeed];
const bnss = "https://bprd.mha.gov.in/uploads/pdf/Final_BNSS.pdf";
const cyber = "https://cybercrime.gov.in/";
const rti = "https://rtionline.wb.gov.in/aspx/index.aspx";
const act = "https://www.indiacode.nic.in/bitstream/123456789/13072/1/rti_act_2005.pdf";
export const guideSeed: (GuideSnapshot & { category: string })[] = [
  {
    category: categories[0],
    title: "FIR / GD filing & follow-up",
    timeline:
      "For a cognizable offence reported electronically, BNSS section 173 provides for signature within three days. The informant or victim is entitled to a free copy of the recorded FIR forthwith.",
    required_documents: [
      "Incident details, date and location",
      "Relevant evidence, if available",
      "GD entry or FIR number for follow-up",
    ],
    steps: [
      {
        step_no: 1,
        title: "Record what happened",
        description:
          "Write down the time, place, people involved and any evidence. Call 112 if someone is in immediate danger.",
        official_link: "https://112.gov.in/",
      },
      {
        step_no: 2,
        title: "Report to the police",
        description:
          "Ask the officer to record the information. A cognizable offence may be reported at any station regardless of where it happened. For a diary entry, ask for the GD number.",
        official_link: bnss,
      },
      {
        step_no: 3,
        title: "Keep the acknowledgement",
        description:
          "Keep the GD reference or a free copy of the FIR. Save the station, reference and date in your tracker.",
        official_link: bnss,
      },
      {
        step_no: 4,
        title: "Follow up with the station",
        description:
          "Use the reference when contacting the investigating officer. If police refuse to record information about a cognizable offence, section 173(4) provides a written route by post to the Superintendent of Police.",
        official_link: bnss,
      },
    ],
  },
  {
    category: categories[1],
    title: "UPI / cyber fraud reporting",
    timeline:
      "Report financial fraud immediately. Follow the instructions in the acknowledgement to complete the online complaint promptly.",
    required_documents: [
      "Payment reference or UTR",
      "Transaction amount, date and time",
      "Bank or wallet name",
      "Screenshots or messages for the official report",
    ],
    steps: [
      {
        step_no: 1,
        title: "Call 1930 and notify your bank",
        description:
          "Report the transaction immediately. Use the bank’s official number or app to request help securing the account.",
        official_link: cyber,
      },
      {
        step_no: 2,
        title: "Complete the official complaint",
        description:
          "Open the National Cyber Crime Reporting Portal. Give the acknowledgement number, transaction details and evidence requested by the portal.",
        official_link: "https://cybercrime.gov.in/Webform/Accept.aspx",
      },
      {
        step_no: 3,
        title: "Save the complaint reference",
        description:
          "Keep the portal reference and bank complaint number. Store only the references here. Keep PINs, passwords and OTPs private.",
        official_link: cyber,
      },
      {
        step_no: 4,
        title: "Check the official status",
        description:
          "Sign in to the portal to track the complaint. Record the response and your next follow-up date.",
        official_link: "https://www.cybercrime.gov.in/webform/FAQ.aspx",
      },
    ],
  },
  {
    category: categories[3],
    title: "RTI application & status",
    timeline:
      "Section 7 ordinarily allows 30 days from receipt. Information concerning life or liberty is due within 48 hours. A first appeal under section 19 is ordinarily due within 30 days of the decision or expiry of the response period.",
    required_documents: [
      "Description of the records requested",
      "Authority or department name",
      "Fee receipt or applicable exemption proof",
      "Application and acknowledgement for an appeal",
    ],
    steps: [
      {
        step_no: 1,
        title: "Identify the public authority",
        description:
          "Describe the records you need and the period they cover. Find the relevant state authority on the West Bengal RTI portal.",
        official_link: rti,
      },
      {
        step_no: 2,
        title: "File the application",
        description:
          "Use the state portal for a participating West Bengal authority, or submit to its State Public Information Officer. Pay the applicable fee or claim an eligible exemption.",
        official_link: rti,
      },
      {
        step_no: 3,
        title: "Track the request",
        description:
          "Save the registration number and date of receipt. Use the portal or contact the receiving authority for status.",
        official_link: rti,
      },
      {
        step_no: 4,
        title: "Review the reply or file a first appeal",
        description:
          "If the response period expires or the decision is unsatisfactory, approach the designated first appellate authority and retain the appeal reference.",
        official_link: act,
      },
    ],
  },
];
