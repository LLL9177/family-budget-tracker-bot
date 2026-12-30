import { AuthContext } from "@/contexts/AuthContext";
import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const i18n = {
  en: {
    authenticating: "Authenticating as ",
    invalidUrl: "Invalid URL",
    failed: "Authentication has failed",
    succeeded: "Authentication has succeeded",
  },
  uk: {
    authenticating: "Авторизування як ",
    invalidUrl: "Недійсна URL-адреса",
    failed: "Авторизування провалилося",
    succeeded: "Авторизування пройшло успішно",
  },
};

export default function BotAuth() {
  const language = localStorage.getItem("lang") == "en" ? "en" : "uk";
  const t = i18n[language];
  const [searchParams] = useSearchParams();
  const username = searchParams.get("username");
  const telegramId = searchParams.get("telegram_id");
  const lang = searchParams.get("lang");
  const [authDone, setAuthDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const auth = useContext(AuthContext);

  useEffect(() => {
    if (!auth.access || !username || !telegramId || !lang) return;

    async function fetchData() {
      try {
        const res = await fetch(
          import.meta.env.VITE_BACKEND_URL + "/auth/bot/login",
          {
            method: "POST",
            body: JSON.stringify({
              username,
              telegram_id: telegramId,
              lang,
            }),
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              Authorization: auth.access ? `Bearer ${auth.access}` : "",
            },
          }
        );

        setFailed(!res.ok);
        setAuthDone(true);
      } catch (err) {
        console.error(err);
        setFailed(true);
        setAuthDone(true);
      }
    }

    fetchData();
  }, [auth.access, lang, telegramId, username]);

  if (!username || !telegramId || !lang) {
    return (
      <div className="flex h-[100vh] items-center justify-center bg-card">
        <h1 className="text-7xl font-bold">{t.invalidUrl}</h1>
      </div>
    );
  }

  return (
    <div className="flex h-[100vh] items-center justify-center bg-card">
      <h1 className="text-7xl font-bold">
        {authDone
          ? failed
            ? t.failed
            : t.succeeded
          : t.authenticating + searchParams.get("username") + "..."}
      </h1>
    </div>
  );
}
