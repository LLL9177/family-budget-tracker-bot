import { FamilyContext } from "@/contexts/FamilyContext";
import { AuthContext } from "@/contexts/AuthContext";
import { useContext, useEffect, useMemo, useState } from "react";
import Navigation from "../navigation/navigation";
import { Card } from "../ui/card";
import type { IUser } from "@/types/User.interface";
import TimezoneAutocomplete from "./autocomplete";

const i18n = {
  en: {
    settings: "Settings",
    loadingSettings: "Loading settings...",
    failedToLoadSettings: "Failed to load your settings.",
    timezone: "Timezone",
    selectTimezone: "Select timezone",
    searchTimezone: "Search timezone...",
    selectValidTimezone: "Select a valid timezone from the suggestions.",
    searchTimezoneButton: "Search timezone",
    selectFromList: "Select from list",
    pleaseSelectValidTimezone: "Please select a valid timezone.",
    failedToSaveSettings: "Failed to save settings.",
    settingsSaved: "Settings saved successfully.",
    somethingWentWrong: "Something went wrong.",
    language: "Language",
    theme: "Theme",
    dark: "Dark",
    light: "Light",
    saving: "Saving...",
    saveSettings: "Save settings",
  },
  uk: {
    settings: "Налаштування",
    loadingSettings: "Завантаження налаштувань...",
    failedToLoadSettings: "Не вдалося завантажити ваші налаштування.",
    timezone: "Часовий пояс",
    selectTimezone: "Виберіть часовий пояс",
    searchTimezone: "Пошук часового поясу...",
    selectValidTimezone: "Виберіть дійсний часовий пояс із підказок.",
    searchTimezoneButton: "Шукати часовий пояс",
    selectFromList: "Вибрати зі списку",
    pleaseSelectValidTimezone: "Будь ласка, виберіть дійсний часовий пояс.",
    failedToSaveSettings: "Не вдалося зберегти налаштування.",
    settingsSaved: "Налаштування успішно збережено.",
    somethingWentWrong: "Щось пішло не так.",
    language: "Мова",
    theme: "Тема",
    dark: "Темна",
    light: "Світла",
    saving: "Збереження...",
    saveSettings: "Зберегти налаштування",
  },
};

type SettingsFeedback =
  | { type: "success"; key: "settingsSaved" }
  | {
      type: "error";
      key:
        | "failedToLoadSettings"
        | "pleaseSelectValidTimezone"
        | "failedToSaveSettings"
        | "somethingWentWrong";
    }
  | { type: "error"; message: string };

export default function Settings() {
  const { family } = useContext(FamilyContext);
  const auth = useContext(AuthContext);

  const [user, setUser] = useState<IUser>();
  const [timezone, setTimezone] = useState("");
  const [isManualInput, setIsManualInput] = useState(false);
  const [showAutocomplete, setShowAutocomplete] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<SettingsFeedback | null>(null);

  const [language, setLanguage] = useState<"en" | "uk">(
    () => (localStorage.getItem("lang") as "en" | "uk") ?? "en"
  );
  const t = i18n[language];

  type Theme = "dark" | "light";

  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem("theme") as Theme) ?? "dark"
  );

  function changeTheme(value: Theme) {
    setTheme(value);
    setFeedback(null);
    localStorage.setItem("theme", value);

    document.documentElement.classList.toggle("dark", value === "dark");
  }

  const allTimezones = useMemo(() => Intl.supportedValuesOf("timeZone"), []);

  const filteredTimezones = useMemo(() => {
    const value = timezone.trim().toLowerCase();

    if (!value) return [];

    return allTimezones.filter((tz) =>
      tz
        .toLowerCase()
        .split("/")
        .some((part) => part.startsWith(value))
    );
  }, [timezone, allTimezones]);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/auth/profile`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: auth.access ? `Bearer ${auth.access}` : "",
            },
          }
        );

        if (!res.ok) {
          throw new Error("Failed to load profile");
        }

        const data: IUser = await res.json();

        setUser(data);
        setTimezone(data.timezone ?? "");
      } catch (err) {
        console.error(err);
        setFeedback({ type: "error", key: "failedToLoadSettings" });
      }
    }

    fetchData();
  }, [auth.access]);

  async function saveSettings(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!allTimezones.includes(timezone)) {
      setFeedback({ type: "error", key: "pleaseSelectValidTimezone" });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/user/timezone`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.access ? `Bearer ${auth.access}` : "",
          },
          body: JSON.stringify({ timezone }),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);

        setFeedback(
          typeof data?.message === "string"
            ? { type: "error", message: data.message }
            : { type: "error", key: "failedToSaveSettings" }
        );
        return;
      }

      setUser((prev) => (prev ? { ...prev, timezone } : prev));

      setFeedback({ type: "success", key: "settingsSaved" });
      setTimeout(() => {setIsSaving(false)})
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? { type: "error", message: err.message }
          : { type: "error", key: "somethingWentWrong" }
      );
    } finally {
      setIsSaving(false);
    }
  }

  function selectTimezone(value: string) {
    setTimezone(value);
    setShowAutocomplete(false);
    setFeedback(null);
  }

  const feedbackMessage =
    feedback && ("key" in feedback ? t[feedback.key] : feedback.message);

  if (!user) {
    return (
      <div className="min-h-screen bg-background p-6 text-white">
        {feedbackMessage || t.loadingSettings}
      </div>
    );
  }

  const isDark = theme === "dark";

  return (
    <div
      className={`relative min-h-screen p-6 transition-colors duration-200 ${
        isDark ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-900"
      }`}
    >
      {family && (
        <img
          src={family.banner.url}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 h-full w-full scale-110 object-cover blur-sm ${
            isDark ? "opacity-20" : "opacity-10"
          }`}
        />
      )}

      <Navigation exclude="settings" />

      <div className="relative mx-auto max-w-7xl space-y-6">
        <h1
          className={`tracking-light text-5xl font-black lg:text-7xl ${
            isDark ? "text-white" : "text-slate-900"
          }`}
        >
          {t.settings}
        </h1>

        <Card
          className={`relative overflow-visible rounded-3xl border-2 p-5 text-lg backdrop-blur-xl transition-colors duration-200 ${
            isDark
              ? "border-white/10 bg-slate-900/80 text-white"
              : "border-slate-200 bg-white/85 text-slate-900 shadow-lg"
          }`}
        >
          <form onSubmit={saveSettings} className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label htmlFor="timezone">{t.timezone}</label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  {isManualInput ? (
                    <select
                      id="timezone"
                      name="timezone"
                      value={timezone}
                      onChange={(e) => selectTimezone(e.target.value)}
                      className={`w-full rounded-lg border-2 px-3 py-2 sm:w-80 ${
                        isDark
                          ? "border-white/20 bg-slate-800 text-white"
                          : "border-slate-300 bg-white text-slate-900"
                      }`}
                    >
                      <option value="" disabled>
                        {t.selectTimezone}
                      </option>

                      {allTimezones.map((tz) => (
                        <option
                          value={tz}
                          key={tz}
                          className="bg-background text-white"
                        >
                          {tz}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <>
                      <input
                        id="timezone"
                        name="timezone"
                        type="text"
                        value={timezone}
                        onChange={(e) => {
                          setTimezone(e.target.value);
                          setShowAutocomplete(e.target.value.trim().length > 0);
                          setFeedback(null);
                        }}
                        onFocus={() =>
                          setShowAutocomplete(timezone.trim().length > 0)
                        }
                        onBlur={() =>
                          setTimeout(() => setShowAutocomplete(false), 150)
                        }
                        autoComplete="off"
                        placeholder={t.searchTimezone}
                        className={`w-full rounded-lg border-2 px-3 py-2 transition-colors ${
                          isDark
                            ? "border-white/20 bg-slate-800 text-white placeholder:text-slate-400"
                            : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
                        }`}
                      />

                      <TimezoneAutocomplete
                        timezones={filteredTimezones}
                        show={showAutocomplete}
                        onSelect={selectTimezone}
                        theme={theme}
                      />
                    </>
                  )}

                  {timezone && !allTimezones.includes(timezone) && (
                    <p className="mt-1 text-sm text-red-300">
                      {t.selectValidTimezone}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className={`cursor-pointer rounded-lg border-2 px-3 py-2 transition-colors ${
                    isDark
                      ? "border-white/20 bg-white/10 hover:bg-white/20"
                      : "border-slate-300 bg-slate-100 hover:bg-slate-200"
                  }`}
                  onClick={() => {
                    setIsManualInput((prev) => !prev);
                    setShowAutocomplete(false);
                    setFeedback(null);
                  }}
                >
                  {isManualInput ? t.searchTimezoneButton : t.selectFromList}
                </button>
              </div>
            </div>

            {feedback?.type === "error" && (
              <p role="alert" className="text-red-300">
                {feedbackMessage}
              </p>
            )}

            {feedback?.type === "success" && (
              <p role="status" className="text-green-300">
                {feedbackMessage}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label htmlFor="language">{t.language}</label>

              <select
                id="language"
                value={language}
                onChange={(e) => {
                  const value = e.target.value as "en" | "uk";
                  setLanguage(value);
                  setFeedback(null);
                  localStorage.setItem("lang", value);
                }}
                className={`w-full rounded-lg border-2 px-3 py-2 sm:w-80 ${
                  isDark
                    ? "border-white/20 bg-slate-800 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                <option value="en">English</option>
                <option value="uk">Українська</option>
              </select>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label htmlFor="theme">{t.theme}</label>

              <select
                id="theme"
                value={theme}
                onChange={(e) => changeTheme(e.target.value as Theme)}
                className={`w-full rounded-lg border-2 px-3 py-2 sm:w-80 ${
                  isDark
                    ? "border-white/20 bg-slate-800 text-white"
                    : "border-slate-300 bg-white text-slate-900"
                }`}
              >
                <option value="dark">{t.dark}</option>
                <option value="light">{t.light}</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving || !allTimezones.includes(timezone)}
                className={`cursor-pointer rounded-xl border-2 px-6 py-2 transition-colors disabled:opacity-50 ${
                  isDark
                    ? "border-white/20 bg-white/20 hover:bg-white/30"
                    : "border-slate-300 bg-slate-200 hover:bg-slate-300"
                }`}
              >
                {isSaving ? t.saving : t.saveSettings}
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
