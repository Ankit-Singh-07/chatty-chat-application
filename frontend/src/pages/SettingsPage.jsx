import { THEMES } from "../constants";
import { useThemeStore } from "../store/useThemeStore";

const SettingsPage = () => {
  const {
    theme,
    setTheme,
    messageSounds,
    readReceipts,
    lastSeen,
    setMessageSounds,
    setReadReceipts,
    setLastSeen,
  } = useThemeStore();

  return (
    <div className="h-screen container mx-auto px-4 pt-20 max-w-2xl">
      <div className="space-y-8">
        <div className="bg-base-300 rounded-xl p-4">
          <h2 className="text-lg font-semibold mb-3">Chats</h2>
          <div className="form-control">
            <label className="label cursor-pointer justify-between">
              <span className="label-text">Show Read Receipts</span>
              <input
                type="checkbox"
                className="toggle"
                checked={!!readReceipts}
                onChange={(e) => setReadReceipts(e.target.checked)}
              />
            </label>
          </div>
          <div className="form-control">
            <label className="label cursor-pointer justify-between">
              <span className="label-text">Last Seen</span>
              <input
                type="checkbox"
                className="toggle"
                checked={!!lastSeen}
                onChange={(e) => setLastSeen(e.target.checked)}
              />
            </label>
          </div>
        </div>

        <div className="bg-base-300 rounded-xl p-4">
          <h2 className="text-lg font-semibold mb-3">Notifications</h2>
          <div className="form-control">
            <label className="label cursor-pointer justify-between">
              <span className="label-text">Message Sounds</span>
              <input
                type="checkbox"
                className="toggle"
                checked={!!messageSounds}
                onChange={(e) => setMessageSounds(e.target.checked)}
              />
            </label>
          </div>
        </div>

        <div className="bg-base-300 rounded-xl p-4">
          <h2 className="text-lg font-semibold mb-3">Theme</h2>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map((t) => (
              <button
                key={t}
                className={`btn btn-sm ${theme === t ? "btn-primary" : ""} hover:opacity-80 transition-opacity`}
                onClick={() => setTheme(t)}
                style={{ color: theme === t ? t.toLowerCase() : "" }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default SettingsPage;
