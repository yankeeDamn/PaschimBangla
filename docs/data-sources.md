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

## Phase D.2 — elected representatives

Sources accessed 14 December 2026. The [municipal councillor directory](https://rampurhatmunicipality.in/councilors.html) lists 18 names. The [DPRDO register](https://birbhumdprdo.in/reportps) links all nine Rampurhat-I profiles (IDs 108880–108888); each lists a pradhan. These are directory snapshots, not independently confirmed officeholder tenure. No residential addresses or individual mobile numbers copied. Public office emails and official profile links only.

The assembly reference is a transcription of the 2008 Delimitation Order, West Bengal schedule, pp. 537–538 and 542 ([third-party hosted copy](https://www.writinglaw.com/wp-content/uploads/2019/10/Delimitation-of-Parliamentary-Constituencies-Order-2008.pdf#page=538)); the original archived government link was inaccessible. The order uses administrative boundaries of 15 February 2004. All 167 indexed GP names are mapped using whole blocks or specifically named GPs; do not assume present boundaries exactly match. Five split blocks and subdivisions have no single assignment; Nalhati municipality is left unassigned because it is not explicitly named. Village and ward references use their documented parents. No police jurisdiction is inferred.

MLAs come from the existing maintained database; no new name snapshot is claimed. The [official district constituency list](https://birbhum.gov.in/constituencies/) confirms 11 assembly and two parliamentary constituencies. MP names and institutional email: [Bolpur](https://sansad.in/ls/members/biography/5040), [Birbhum](https://sansad.in/ls/members/biography/4506). The 2008 order places Mayureswar in Bolpur PC and Sainthia in Birbhum PC. Remaining GP pradhans and other municipality councillors, current boundary reconciliation, and admin editing require separate work.
