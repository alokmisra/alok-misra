import { ContentPage } from "@/components/admin/ContentPage";

export default function AdminEvaluationPage() {
  return (
    <ContentPage
      id="evaluation"
      intro={
        <div className="admin-notice admin-notice--info">
          Create the group in the DiaLabs evaluator first, then paste its access token here. The group name
          and deadline shown to students come from the evaluator; the values here are only a backup.
        </div>
      }
    />
  );
}
