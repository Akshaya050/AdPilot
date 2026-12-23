
import { useEffect, useState } from "react";
import { Save, SlidersHorizontal, Building2, Globe } from "lucide-react";
import "./SettingsPage.css";

export interface WorkspaceSettings {
  workspaceName: string;
  adminName: string;
  currency: string;
  timeZone: string;
}

interface SettingsPageProps {
  settings: WorkspaceSettings;
  onSave: (settings: WorkspaceSettings) => void;
  sidebarWidth: number;
  onSidebarWidthChange: (width: number) => void;
}

function SettingsPage({
  settings,
  onSave,
  sidebarWidth,
  onSidebarWidthChange,
}: SettingsPageProps) {
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const updateField = (field: keyof WorkspaceSettings, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    if (!draft.workspaceName.trim() || !draft.adminName.trim()) {
      return;
    }

    onSave({
      ...draft,
      workspaceName: draft.workspaceName.trim(),
      adminName: draft.adminName.trim(),
    });

    setSaved(true);
  };

  return (
    <div className="settings-page">
      <div className="settings-intro">
        <div>
          <p className="settings-eyebrow">WORKSPACE CONFIGURATION</p>
          <h2>Settings</h2>
          <p>Manage workspace identity, regional preferences and appearance.</p>
        </div>
      </div>

      <section className="settings-card">
        <div className="settings-card-heading">
          <Building2 size={19} />
          <div>
            <h3>Workspace information</h3>
            <p>Configure how your AdPilot workspace is identified.</p>
          </div>
        </div>

        <div className="settings-form-grid">
          <label>
            Workspace name
            <input
              value={draft.workspaceName}
              onChange={(e) => updateField("workspaceName", e.target.value)}
              placeholder="Enter workspace name"
              maxLength={50}
            />
          </label>

          <label>
            Administrator display name
            <input
              value={draft.adminName}
              onChange={(e) => updateField("adminName", e.target.value)}
              placeholder="Enter display name"
              maxLength={50}
            />
          </label>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <Globe size={19} />
          <div>
            <h3>Regional preferences</h3>
            <p>Choose the currency and timezone used by your workspace.</p>
          </div>
        </div>

        <div className="settings-form-grid">
          <label>
            Reporting currency
            <select
              value={draft.currency}
              onChange={(e) => updateField("currency", e.target.value)}
            >
              <option value="INR">Indian Rupee (INR ₹)</option>
              <option value="USD">US Dollar (USD $)</option>
              <option value="EUR">Euro (EUR €)</option>
              <option value="GBP">British Pound (GBP £)</option>
            </select>
          </label>

          <label>
            Workspace timezone
            <select
              value={draft.timeZone}
              onChange={(e) => updateField("timeZone", e.target.value)}
            >
              <option value="Asia/Kolkata">India Standard Time</option>
              <option value="UTC">Coordinated Universal Time</option>
              <option value="Europe/London">London</option>
              <option value="America/New_York">New York</option>
            </select>
          </label>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-heading">
          <SlidersHorizontal size={19} />
          <div>
            <h3>Sidebar appearance</h3>
            <p>Customize the width of the expanded navigation panel.</p>
          </div>
        </div>

        <div className="sidebar-width-control">
          <div>
            <strong>Expanded sidebar width</strong>
            <span>{sidebarWidth}px</span>
          </div>

          <input
            type="range"
            min="220"
            max="340"
            step="10"
            value={sidebarWidth}
            onChange={(e) => onSidebarWidthChange(Number(e.target.value))}
            aria-label="Expanded sidebar width"
          />

          <div className="sidebar-width-range">
            <span>220 px</span>
            <span>340 px</span>
          </div>

          <p>
            Changes apply immediately and are saved automatically. You can
            also drag the sidebar's right edge to resize it.
          </p>
        </div>
      </section>

      <div className="settings-save-row">
        {saved && (
          <span className="settings-saved">
            Workspace settings saved successfully.
          </span>
        )}

        <button onClick={handleSave}>
          <Save size={16} />
          Save changes
        </button>
      </div>
    </div>
  );
}

export default SettingsPage;
