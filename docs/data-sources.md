# BanglaTrack starter data

Reviewed on 13 December 2026. Office and election records are snapshots. The Super Admin can amend individual records or import transfer lists. A blank contact means a maintained value is unavailable.

## Geography

The 23 district polygons are decoded from the state-specific 2019 TopoJSON release. The GeoJSON retains the upstream district property, including **Maldah**, **Medinipur East** and **Medinipur West**. Shared boundary arcs were decoded before rounding to five decimal places. Faint neighboring-state outlines use the same dataset. The included MIT notice covers these map assets.

- [Upstream boundary source at the pinned revision](https://github.com/guneetnarula/indian-district-boundaries/tree/d0347469bf845b96dd98fc61e80a28a8235190eb/topojson/state-wise)
- [Boundary licence](../public/maps/BOUNDARY-LICENSE.txt)
- [Government of West Bengal district directory](https://wb.gov.in/government-district-and-localgovt.aspx)
- [Government district profile with division assignments, page 3](https://wbmsmeefc.wb.gov.in/documents/district_profiles/district_profile_SOUTH_24_PARAGANAS.pdf)

## State and district offices

- [Chief Minister](https://wb.gov.in/government-meet-the-chief-minister.aspx) and [Governor](https://wb.gov.in/government-meet-the-governor.aspx)
- [West Bengal Police emergency numbers](https://wbpolice.gov.in/wbp/Common/WBP_Emergency_Dial.aspx)
- [Birbhum District Magistrate](https://birbhum.gov.in/dm-profiles/)
- [Paschim Bardhaman District Magistrate](https://paschimbardhaman.gov.in/district-magistrate-office/)
- [Kolkata Collector of Stamp and Revenue](https://kolkatacollectorate.wb.gov.in/whos-who/)

## Police directory and map pins

PIN codes identify station addresses. A postal-code search is a way to find directory records. Police jurisdiction for a particular incident must be confirmed with the station.

- [Birbhum control room](https://birbhumpolice.wb.gov.in/PoliceControlRoom) and [station directory](https://birbhumpolice.wb.gov.in/PoliceStations)
- [Suri](https://birbhumpolice.wb.gov.in/ps-detail/1), [Rampurhat](https://birbhumpolice.wb.gov.in/ps-detail/14) and [Bolpur](https://birbhumpolice.wb.gov.in/ps-detail/13)
- [Asansol-Durgapur directory](https://asansoldurgapurpolice.wb.gov.in/ImportantTelephoneNumbers), [Asansol South](https://asansoldurgapurpolice.wb.gov.in/ps-detail/4), [Durgapur](https://asansoldurgapurpolice.wb.gov.in/ps-detail/11), [Raniganj](https://asansoldurgapurpolice.wb.gov.in/ps-detail/21) and [Kulti](https://asansoldurgapurpolice.wb.gov.in/ps-detail/18)
- [Kolkata officers, control room and stations](https://kolkatapolice.gov.in/contact/) and [Kolkata Police leadership](https://kolkatapolice.gov.in/hierarchy/)

Station markers are locality-scale points. The Birbhum and Paschim Bardhaman samples use rounded centres of the station maps embedded in the police directory. The Kolkata points use the public Bowbazar and Park Street location listings. Administrators can supply more precise positions in the station editor.

- [Bowbazar point, © OpenStreetMap contributors](https://www.openstreetmap.org/node/9609217317) and [OpenStreetMap attribution](https://www.openstreetmap.org/copyright)
- [Park Street location](https://in.near-place.com/park-street-police-station-89-park-street-kolkata)

## Assembly and citizen guides

The seed lists the 2026 assembly election winners for seats 158–168 and 275–294. Their constituency numbers and names support directory searches. The October by-election list was checked for subsequent changes in these seats.

- [May 2026 constituency results, compiled list](https://voterslist.in/wp-content/uploads/2026/05/west-bengal-election-results-2026-winners-list.pdf) and [constituency-wise results](https://indianexpress.com/article/india/west-bengal-assembly-election-results-2026-winners-constituency-wise-seat-wise-full-list-10665665/)
- [Election Commission of India October by-election results](https://results.eci.gov.in/ResultAcByeOct2026/)
- [BNSS section 173 and FIR procedure](https://bprd.mha.gov.in/uploads/pdf/Final_BNSS.pdf)
- [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/) and [tracking instructions](https://www.cybercrime.gov.in/webform/FAQ.aspx)
- [West Bengal RTI filing and first appeals](https://rtionline.wb.gov.in/aspx/index.aspx) and [Right to Information Act, sections 7 and 19](https://www.indiacode.nic.in/bitstream/123456789/13072/1/rti_act_2005.pdf)

## Phase D.1 — Birbhum administrative locality pilot

Sources accessed 14 December 2026: [subdivisions and blocks](https://birbhum.gov.in/sub-divisions-and-blocks/) (page last updated 29 October 2021) and [municipalities](https://birbhum.gov.in/public-utility-category/municipality/) (page last updated 27 November 2026). The locality index contains 3 subdivisions, 19 development blocks and 6 municipalities. English and Bengali aliases are search aids, not official boundary data. Municipal PIN codes describe offices, not entire service areas. No electoral or police mappings are inferred. The existing two representative pilot entries are unchanged. Full village, ward and gram panchayat coverage and admin-managed locality records remain future work.

## Phase D.1b — deep locality pilot

- [Birbhum DPRDO gram panchayat register](https://birbhumdprdo.in/reportps): 167 source-listed GPs, grouped into 19 existing development blocks.
- [Rampurhat municipal ward directory](https://rampurhatmunicipality.in/councilors.html): wards 1–18.
- Three villages named explicitly in individual GP profiles: [Chakaipur / Kusumba](https://birbhumdprdo.in/gpprofile?a_id=108886), [Barshal / Barshal](https://birbhumdprdo.in/gpprofile?a_id=108881), [Chakpara / Kharun](https://birbhumdprdo.in/gpprofile?a_id=108885).

Sources accessed 14 December 2026. These are administrative name snapshots, not independently surveyed boundaries. Internal IDs are not LGD identifiers. Bengali aliases are partial search aids. No new personal contact information, constituency assignment or police jurisdiction is inferred. Existing Ward 1 and Chakaipur representative pilots remain reachable. Remaining villages, wards in other municipalities and database-backed Super Admin editing/bulk import require further source acquisition and a separate additive migration.

## Phase D.3 — Birbhum police and public safety

The [station directory](https://birbhumpolice.wb.gov.in/PoliceStations) lists 28 stations (25 general, two women, one cybercrime); page dated 1 June 2026, accessed 14 December 2026. Public office numbers and email addresses only. The seed adds 25 missing names, preserves the three original rows and all admin edits through existing conflict handling. Existing installations must run the idempotent seed after deployment. PINs are supplied only where checked on official station pages; no fabricated coordinates, officer names or station boundaries. Officer names in existing maintained records are not independently refreshed here. Station office addresses are locality-level references.
- [Control room](https://birbhumpolice.wb.gov.in/PoliceControlRoom), [SP office](https://birbhumpolice.wb.gov.in/ImportantTelephoneNumbers), [organisation chart](https://birbhumpolice.wb.gov.in/Organisation-Structure)
- [Public grievance cell](https://birbhumpolice.wb.gov.in/PublicGrievanceCell), [official FIR search](https://birbhumpolice.wb.gov.in/fir-search)
- Official station details: Sadaipur (10), Md Bazar (11), Panrui (16), Illambazar (17), Margram (21), Mayureswar (22), Nanoor (23), Labpur (24), all under /ps-detail/.

Station emails are source snapshots, separate from editable database phone/name records. Individual SI/DSP names, complete OC/IC refresh and verified address-level jurisdiction mapping remain pending. No automatic case filing or status synchronisation is claimed.

## Phase D.4 — government offices and public services

Sources accessed 14 December 2026. [District Who's Who](https://birbhum.gov.in/whos-who/) (last updated 14 August 2026) supplies DM, four ADM and three SDO names and office emails. [DPRDO block register](https://birbhumdprdo.in/block) and [district administrative structure](https://birbhum.gov.in/sub-divisions-and-blocks/) supply all 19 block office roles. Only [Rampurhat I](https://birbhumdprdo.in/blkprofile?a_id=2253) and [Rampurhat II](https://www.birbhumdprdo.in/blkprofile?a_id=2254) individual BDO listings and office emails are transcribed; other current BDO names require confirmation. [Municipal directory](https://birbhum.gov.in/public-utility-category/municipality/) (updated 11 December 2026) supplies six office addresses and emails. No staff personal numbers or residential contacts copied. Named listings are dated snapshots; transfers are possible. Existing database-backed district administration records remain unchanged; the public source snapshot is independent, not an admin override.

Public service guidance references [BSK FAQ](https://bsk.wb.gov.in/faq), [service list](https://bsk.wb.gov.in/services), [scheme list](https://bsk.wb.gov.in/scheme_bsk/), [district e-governance section](https://birbhum.gov.in/degs-it-section/), [caste certificate](https://birbhum.gov.in/service/caste-certificate/), [NIC land services](https://informatics.nic.in/files/websites/jan-2024/west-bengal.php), [birth/death registration](https://janma-mrityutathya.wb.gov.in/), and [Food & Supplies](https://wbfss.wb.gov.in/food/). eDistrict and Banglarbhumi are referenced by official government pages; direct access could not be validated during research. Service routes are links, not submission integrations. Public office snapshots and services are version-controlled; admin editing, individual BDO refresh, BL&LRO mapping and additional departments remain future work.

## E.1 first expansion
Official statewide unit index: https://www.wbpolice.gov.in/wbp/Common/WBP_Viewunitlist.aspx?IsOthers=False . All 23 atlas districts have official portal links; links do not establish address-level jurisdiction. Five unit station snapshots (98 records) in four civil districts, accessed 17 Dec 2026; source dates in data file are 2024. Purba Bardhaman uses duty numbers where listed, otherwise published station/OC number. No inferred PINs, coordinates or officer names. Jangipur station source inaccessible; portal link only. Existing seed rows preserved. Run seed in approved staging after migration prerequisites; no live database change in this PR.

## E.1b
49 additional station entries: Malda 16, Hooghly Rural 18, Asansol-Durgapur 15. Sources are in statewide-police.ts. Four Malda numbers withheld because the official list assigns the same numbers to different stations. Existing four Asansol-Durgapur seed stations excluded from this batch. No current officer names inferred. Jangipur and Howrah remain pending. Source snapshots retrieved 17 December 2026.

## E.1c
39 additional entries from official station directories: Howrah Rural 13, Jalpaiguri 10, Cooch Behar 16. Source URLs and update dates in statewide-police.ts; retrieved 17 December 2026. Cooch Behar uses one listed office contact per station; shared landline avoided for Mekhliganj and Kuchlibari. Current postings and contact operation not independently confirmed. Jangipur and both 24 Parganas remain pending. Existing additive seed unchanged.

## E.1d
34 additional station records: Barasat 11, Baruipur 16, Jangipur 7. Official station lists at https://barasatpolice.wb.gov.in/PoliceStations, https://baruipurpolice.wb.gov.in/PoliceStations and https://jangipurpolice.wb.gov.in/PoliceStations; source website update dates 2024, retrieved 17 December 2026. One listed office number per station; no current officer or address-level jurisdiction claims. Remaining police units still need station-level import.

## E.1d.2 first batch
47 station records: Alipurduar 10, Jhargram 11, Purulia 26. Official station listings https://alipurduarpolice.wb.gov.in/PoliceStations, https://jhargrampolice.wb.gov.in/PoliceStations, https://puruliapolice.wb.gov.in/PoliceStations retrieved via web search 17 December 2026. Purulia uses published landlines; other units use published station numbers. Purulia listing has no visible update date; separate phone directory dated 12 June 2024 corroborates landlines. No current officer names or address boundaries inferred. Remaining units pending.

## E.1d.3 first verified batch
19 entries from https://kalimpongpolice.wb.gov.in/PoliceStations and https://ddinajpurpolice.wb.gov.in/PoliceStations, accessed 17 December 2026. Kalimpong's eight police stations corroborated by its HistoryofKalimpongPolice page; four checkposts/outposts excluded. Gorubathan number withheld because it also appears as SDPO office contact on ps-detail/3. Dakshin Dinajpur landlines corroborated by ImportantTelephoneNumbers (11 October 2024). Other requested districts and commissionerates pending source verification.

## E.1d.3 northern batch
26 station entries from https://darjeelingpolice.wb.gov.in/PoliceStations (13), https://raiganjpolice.wb.gov.in/PoliceStations (7), https://islampurpolice.wb.gov.in/PoliceStations (6), retrieved 17 December 2026. Raiganj Women contact withheld because shared with Raiganj PS. Sadar uses listed landline. No officer or address-level jurisdiction inferred. Medinipur and commissionerates pending.

## E.1d.3 Medinipur batch
52 station records from https://purbamedinipur.gov.in/police/ (29) and https://paschimmdppolice.wb.gov.in/PoliceStations (23), accessed 17 December 2026. Contai and Talpatighat landlines use the published subdivision STD and office numbers at https://www.purbamedinipurpolice.gov.in/important-telephone-numbers/. Six Purba contacts left blank (Haldia Women, Nayachar Coastal, Cyber Crime, Durgachak, Junput Coastal, Mandarmoni Coastal; no guessed contacts). Durgachak differs from state directory; coastal numbers differ from police telephone listing. Station names shortened for consistency. Current operation not verified. Commissionerates and other outstanding units remain pending.

## E.1d.4 Basirhat and Bongaon
19 entries checked against https://basirhatpolice.wb.gov.in/PoliceStations (updated 17 September 2026) and https://bongaonpolice.wb.gov.in/PoliceStations (updated 22 January 2025) on 17 December 2026. Traffic and administrative offices excluded. Prefer listed landlines, avoid shared mobile for women and cyber stations. Current operation not verified. Remaining commissionerates and southern units pending.

## N.4.9C.3 — Rampurhat representative mapping (drafts)

Migration `0007_representative_evidence` is additive: it adds source title, source-page date, staleness note, mapping note, import batch and verification date to `civic_representatives`, plus a locality/role index. A check constraint requires a verification date on every verified or published record; it is `NOT VALID`, so records verified before this migration are not rejected. Publishing such a record stamps the date of the admin's confirmation.

**Imported as drafts only (45 records, batch `n49c3-rampurhat-2026-12`).** Nothing is verified or published. Run in an approved environment after migrating: `npm run db:import-rampurhat-drafts` (dry run) then `npm run db:import-rampurhat-drafts -- --apply`. The import skips any locality/role that already has a record, so admin edits are never overwritten, and it can be re-run safely. No live database was changed by this PR.

| Records | Source (retrieved 19–20 Dec 2026) |
| --- | --- |
| 18 councillors, wards 1–18 | [Rampurhat Municipality councillors list](https://rampurhatmunicipality.in/councilors.html) (no date on page) |
| 17 gram panchayat pradhans (Rampurhat-I 9, Rampurhat-II 8) | Birbhum DPRDO GP profiles, IDs 108880–108897 from the [GP register](https://birbhumdprdo.in/reportps) |
| 4 sabhapatis, 2 BDOs | DPRDO block profiles: [Rampurhat-I](https://birbhumdprdo.in/blkprofile?a_id=2253), [Rampurhat-II](https://birbhumdprdo.in/blkprofile?a_id=2254), [Mayureswar-I](https://birbhumdprdo.in/blkprofile?a_id=2255), [Murarai-II](https://birbhumdprdo.in/blkprofile?a_id=2250) |
| SDO Rampurhat | District [Who's Who](https://birbhum.gov.in/whos-who/), carried forward from Phase D.4 (14 Dec 2026); the page could not be re-read in this phase |
| MLA, AC 291 Rampurhat | [ECI May 2026 result](https://results.eci.gov.in/ResultAcGenMay2026/candidateswise-S25291.htm) |
| MP, Birbhum | [Digital Sansad profile](https://sansad.in/ls/members/biography/4506) |
| Rampurhat PS in-charge | [Birbhum Police station page](https://birbhumpolice.wb.gov.in/ps-detail/14) |

**Known gaps, shown as missing in the coverage report (not guessed):**
- The DPRDO profiles for Nalhati-I and II, Mayureswar-I and II and Murarai-I and II gram panchayats (47 of the 65 GPs in the Rampurhat subdivision) were not read in this phase. Kaluha GP lists no pradhan.
- BDOs for six blocks and sabhapatis for four blocks. The Nalhati-II and Mayureswar-II profiles are blank; the Nalhati-I and Murarai-I profiles were not read (fetch rate limit).
- Other police stations, SDPO and SP records.
- **No electoral boundary is mapped to any ward, GP or village.** No official delimitation order or polling-station annexure could be read here. The MLA and MP drafts are attached to Rampurhat Municipality only as the reviewer's starting point, with a mapping note saying so. They must be confirmed against the Delimitation Order 2008 or the ECI/CEO West Bengal polling-station list before verifying. A PIN code is never used.

**Staleness.** The DPRDO profile pages carry no as-of date and their latest dated items are mostly from 2021–2022, before the July 2023 panchayat elections. Every pradhan, sabhapati and BDO draft carries a staleness note and cannot be verified without ticking that the note was resolved. Published contact numbers are copied as shown on the official pages; reviewers should decide whether to publish personal mobile numbers.

**Public display.** "Who represents my area?" shows published records for the exact locality, plus administrative offices (SDO, BDO, sabhapati) inherited down the official hierarchy. MLA, MP and police records never inherit. Atlas search results show how many expected records are published. The Super Admin page shows the coverage report and the list of missing seats.
