import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AuthContext } from "@/contexts/AuthContext";
import React, { useContext, useState } from "react";
import Navigation from "../navigation/navigation";
import { useNavigate } from "react-router-dom";

const i18n = {
  en: {
    joinRequestSent:
      "Join request has been sent to the family owner. Wait until they accept or reject it.",
    somethingWrongOnFamilyJoin:
      "Something went wrong while joining the family.",
    invalidUUID: "Please enter a valid UUID.",
    connectToFamily: "Connect to a Family",
    join: "Join",
    "User is already in this family.": "User is already in this family.",
  },
  uk: {
    joinRequestSent:
      "Запит на приєднання надіслано власнику сім'ї. Зачекайте, поки він прийме або відхилить його.",
    somethingWrongOnFamilyJoin: "Під час приєднання до сім'ї сталася помилка.",
    invalidUUID: "Будь ласка, введіть дійсний UUID.",
    connectToFamily: "Приєднатися до сім'ї",
    join: "Приєднатися",
    "User is already in this family.": "Користувач вже є частиною цієї сім'ї.",
  },
};

export default function ConnectFamily() {
  const auth = useContext(AuthContext);

  const [familyId, setFamilyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const { resolvedTheme } = useTheme();
  const currentTheme = resolvedTheme;
  const navigate = useNavigate();

  const t = i18n[localStorage.getItem("lang") == "en" ? "en" : "uk"];

  async function joinFamily() {
    try {
      const result = await fetch(
        import.meta.env.VITE_BACKEND_URL + "/family/request_to_join",
        {
          method: "POST",
          credentials: "include",
          body: JSON.stringify({ familyId }),
          headers: {
            "Content-Type": "application/json",
            Authorization: auth.access ? `Bearer ${auth.access}` : "",
          },
        }
      );
      if (!result.ok) {
        const body: { message: string } = await result.json();
        const key = body.message;

        setError(
          Object.hasOwn(t, key)
            ? t[key as keyof typeof t]
            : t.somethingWrongOnFamilyJoin
        );
      } else {
        setMessage(t.joinRequestSent);
        navigate("/dashboard");
      }
    } catch (err) {
      console.error(err);
      setError(t.somethingWrongOnFamilyJoin);
    }
  }

  function submitFamilyId(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const regexp = new RegExp(
      "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$"
    );

    if (!regexp.test(familyId)) {
      setError(t.invalidUUID);
      return;
    }

    setError("");
    joinFamily();
  }

  return (
    <div
      className={
        "flex h-screen w-screen flex-col items-center justify-center gap-4" +
        `${currentTheme === "dark" ? " bg-[url('/main-background.png')]" : " bg-[url('/main-background-light.jpg')]"}`
      }
    >
      <Navigation exclude="connectFamily" />
      <Card className="flex h-[15%] w-[90%] flex-row items-center justify-around px-5 lg:w-[40%] lg:p-0">
        <h1 className="text-xl font-semibold lg:text-2xl">
          {t.connectToFamily}
        </h1>

        <form className="flex items-center justify-center gap-2">
          <Input
            value={familyId}
            onChange={(e) => setFamilyId(e.target.value)}
            id="family-id-input"
            placeholder="Family ID"
          />

          <Button onClick={(e) => submitFamilyId(e)} className="cursor-pointer">
            {t.join}
          </Button>
        </form>
      </Card>

      {error.length ? (
        <span
          className={`transform text-red-500 transition-all duration-300 ease-out ${
            error.length
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-2 opacity-0"
          }`}
        >
          {error}
        </span>
      ) : (
        <span
          className={`transform text-green-300 transition-all duration-300 ease-out ${message.length ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}
        >
          {message}
        </span>
      )}
    </div>
  );
}
