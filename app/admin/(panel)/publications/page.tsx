import { ContentPage } from "@/components/admin/ContentPage";

export default function AdminPublicationsPage() {
  return (
    <ContentPage
      id="publications"
      intro={
        <div className="admin-notice admin-notice--info">
          The public page sorts by year automatically. New entries are added at the top.
        </div>
      }
    />
  );
}
