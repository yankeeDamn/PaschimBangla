import Link from "next/link";
import { currentUser } from "@/lib/access";
import { lawyerDistricts, ownLawyer } from "@/lib/lawyer-service";
import { LegalWorkspace } from "@/components/legal-navigation";
import { LawyerRegistration } from "@/components/lawyer-registration";
export const metadata = { title: "Register as Advocate" };
export default async function RegisterLawyer() {
  const user = await currentUser();
  const profile = user?.role === "CUSTOMER" ? await ownLawyer(user.id) : null;
  return (
    <LegalWorkspace user={user} title="Register as Advocate">
      {user?.role !== "SUPER_ADMIN" && (
        <p className="legal-browse-link">
          <Link
            className="text-link"
            href={user ? "/dashboard?view=lawyers" : "/login?next=%2Fdashboard%3Fview%3Dlawyers"}
          >
            Find a verified lawyer in the district atlas ↗
          </Link>
        </p>
      )}
      {!user ? (
        <section className="legal-box form-stack">
          <h2>Apply with your BanglaTrack account</h2>
          <p>
            Add your Bar Council enrolment and chamber location for review. Once verified, you can
            receive consultation requests.
          </p>
          <div className="lawyer-actions">
            <Link className="btn primary" href="/login?next=/lawyers/register">
              Sign in to apply
            </Link>
            <Link className="btn" href="/register?next=/lawyers/register">
              Create an account
            </Link>
          </div>
        </section>
      ) : user.role === "SUPER_ADMIN" ? (
        <section className="legal-box">
          <Link className="text-link" href="/admin">
            Review applications in Lawyer Approvals
          </Link>
        </section>
      ) : profile ? (
        <section className="legal-box form-stack">
          <h2>{profile.fullName}</h2>
          <span className={"legal-status " + profile.status.toLowerCase()}>{profile.status}</span>
          {profile.status === "VERIFIED" ? (
            <Link href="/lawyers/dashboard" className="btn primary">
              Open advocate dashboard
            </Link>
          ) : (
            <p>
              {profile.status === "PENDING"
                ? "Your application is awaiting Super Admin verification."
                : "Your listing has been suspended. Contact the directory administrator."}
            </p>
          )}
        </section>
      ) : (
        <LawyerRegistration districts={await lawyerDistricts()} name={user.name} />
      )}
    </LegalWorkspace>
  );
}
