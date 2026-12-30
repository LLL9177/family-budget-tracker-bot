import { useContext, useRef, useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { AuthContext } from "@/contexts/AuthContext";
import Navigation from "./navigation/navigation";

const i18n = {
  en: {
    title: "Register a new account",
    description:
      "Enter your email, username, and password to create a new account.",

    loginInstead: "Login instead",

    email: "Email",
    username: "Username",
    password: "Password",
    repeatPassword: "Repeat password",

    register: "Register",
    loginWithGoogle: "Login with Google",

    fieldsMissingTitle: "Fields missing",
    fieldsMissingDescription: "Please make sure to fill in every field.",

  },

  uk: {
    title: "Створіть новий акаунт",
    description:
      "Введіть електронну пошту, ім’я користувача та пароль, щоб створити новий акаунт.",

    loginInstead: "Увійти",

    email: "Електронна пошта",
    username: "Ім’я користувача",
    password: "Пароль",
    repeatPassword: "Повторіть пароль",

    register: "Зареєструватися",
    loginWithGoogle: "Увійти через Google",

    fieldsMissingTitle: "Не всі поля заповнені",
    fieldsMissingDescription: "Будь ласка, заповніть усі поля.",

  },
};

export default function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const alertRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const auth = useContext(AuthContext);
  const { googleAuth } = useGoogleAuth(
    auth.setAccess,
    () => navigate("/dashboard")
  );

  const t = i18n[localStorage.getItem("lang") == "en" ? "en" : "uk"];

  async function handleSubmit(e: React.MouseEvent<HTMLButtonElement>) {
    if (!alertRef.current) return;

    e.preventDefault();
    e.stopPropagation();

    if ([email, password, repeatPassword].includes("")) {
      (alertRef.current.querySelector(".title")! as HTMLElement).innerText =
        t.fieldsMissingTitle;
      (alertRef.current.querySelector(".desc")! as HTMLElement).innerText =
        t.fieldsMissingDescription;
      setIsAlertVisible(true);
      setTimeout(() => {
        setIsAlertVisible(false);
      }, 6000);
      return null;
    }

    const res = await fetch(
      import.meta.env.VITE_BACKEND_URL + "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({
          email,
          username,
          password,
          repeat_password: repeatPassword,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      }
    );

    const data = await res.json();
    if (data.error) {
      (alertRef.current.querySelector(".title")! as HTMLElement).innerText =
        data.error;
      (alertRef.current.querySelector(".desc")! as HTMLElement).innerText =
        data.message;
      setIsAlertVisible(true);
      setTimeout(() => {
        setIsAlertVisible(false);
      }, 6000);
    } else {
      auth.setAccess(data.access_token.access);
      navigate("/dashboard");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 bg-[#1a191f]">
      <Navigation exclude="register" />
      <form className="flex items-center justify-center">
        <Card className="w-[90%] lg:w-100">
          <CardHeader>
            <CardTitle>{t.title}</CardTitle>
            <CardDescription>{t.description}</CardDescription>
            <CardAction>
              <Link to="/login">{t.loginInstead}</Link>
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="email">{t.email}</label>
              <Input
                required={true}
                id="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="username">{t.username}</label>
              <Input
                required={true}
                id="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password">{t.password}</label>
              <Input
                required={true}
                type="password"
                id="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="repeat_password">{t.repeatPassword}</label>
              <Input
                required={true}
                type="password"
                id="repeat_password"
                value={repeatPassword}
                onChange={(e) => {
                  setRepeatPassword(e.target.value);
                }}
              />
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-3">
            <Button
              className="w-[100%] cursor-pointer"
              type="submit"
              onClick={(e) => {
                handleSubmit(e);
              }}
            >
              {t.register}
            </Button>
            <Button
              type="button"
              className="w-[100%] cursor-pointer bg-neutral-300 text-black"
              onClick={() => googleAuth()}
            >
              <img src="/google_logo.png" alt="google" className="h-6" />
              {t.loginWithGoogle}
            </Button>
          </CardFooter>
        </Card>
      </form>
      <Alert
        ref={alertRef}
        className={`ease fixed -bottom-14 w-100 transform transition-all duration-300 ${isAlertVisible ? "opcaity-100 -translate-y-21" : "translate-y-0 opacity-0"}`}
        variant="destructive"
      >
        <AlertTitle className="title"></AlertTitle>
        <AlertDescription className="desc"></AlertDescription>
      </Alert>
    </div>
  );
}
