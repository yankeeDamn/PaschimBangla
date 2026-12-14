import { controlRoomPhones, controlRoomSource, seniorOfficeSource, organisationSource, spOfficePhone, spOfficeEmail, grievanceSource, firSearchSource, policeDirectorySource, policeSourceAccessed, policeSourceDate } from "@/data/birbhum-police";
export function PublicSafety() {
  return (
    <section className="form-stack" aria-label="Birbhum public safety">
      <h3>Police &amp; public safety · পুলিশ ও জননিরাপত্তা</h3>
      <p><a className="text-link" href="tel:112">Immediate danger: call 112</a> · <a className="text-link" href="tel:1930">Financial cyber fraud: 1930</a></p>
      <p lang="bn">জরুরি বিপদে ১১২ এবং অনলাইন আর্থিক প্রতারণায় ১৯৩০ নম্বরে ফোন করুন।</p>
      <article className="office-card">
        <h4>Birbhum police control room</h4>
        {controlRoomPhones.map((phone) => <p key={phone}><a className="text-link" href={"tel:" + phone.replace(/-/g,"")}>{phone}</a></p>)}
        <a href={controlRoomSource}>Official control room</a>
      </article>
      <article className="office-card">
        <h4>Superintendent of Police office</h4>
        <p><a className="text-link" href={"tel:" + spOfficePhone.replace(/-/g,"")}>{spOfficePhone}</a></p>
        <p><a className="text-link" href={"mailto:" + spOfficeEmail}>{spOfficeEmail}</a></p>
        <a href={seniorOfficeSource}>Official senior office directory</a>
      </article>
      <p>For ASP, Dy. SP, SDPO, duty SI or your investigating officer, ask the police station or control room for the current official contact. Individual assignments can change.</p>
      <p><a href={organisationSource}>Official police organisation chart</a></p>
      <p><a href={policeDirectorySource}>Find a police station</a> · <a href={firSearchSource}>Official FIR search</a> · <a href={grievanceSource}>Public grievance cell</a></p>
      <small>Directory page dated {policeSourceDate}; accessed {policeSourceAccessed}. Confirm current contacts with the authority. Office location/PIN is not a jurisdiction boundary.</small>
    </section>
  );
}
