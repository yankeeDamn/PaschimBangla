import { requirePage } from "@/lib/access";
import { listChamberDocuments } from "@/lib/chamber-documents";
import { HttpError } from "@/lib/http";
import { ChamberDocumentStudio } from "@/components/chamber-document-studio";

export const metadata = { title: "Document Studio · Chamber Pro" };

export default async function Page() {
  const user = await requirePage("CUSTOMER");
  try {
    return <ChamberDocumentStudio initialDocuments={await listChamberDocuments(user.id)} />;
  } catch (error) {
    if (error instanceof HttpError && error.status === 403) {
      return <main className="help-page"><h1>Document Studio</h1><p>{error.message}</p><a href="/chamber">Return to Chamber OS</a></main>;
    }
    throw error;
  }
}