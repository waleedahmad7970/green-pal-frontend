import { PageHeader } from "@/components/admin/ui";
import SettingsWithHistory from "@/components/admin/SettingsWithHistory";

// Admin > Settings (Super Admins, and Admins given the Settings section): Tax & fee settings, with the History of changes on the right
export default function AdminSettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" description="Tax & fee settings for every payment, and who changed them." />
      <SettingsWithHistory />
    </div>
  );
}
