import { useGoogleLogin } from "@react-oauth/google";

export function useGoogleAuth(
  setAccess: (data: string) => void,
  onSuccessFunction?: () => void,
  onErrorFunction?: () => void
) {
  const googleAuth = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      const userInfo = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        }
      ).then((res) => res.json());

      const data = await fetch(
        import.meta.env.VITE_BACKEND_URL + "/auth/google_auth",
        {
          method: "POST",
          body: JSON.stringify({
            username: userInfo.name,
            email: userInfo.email,
            googleId: userInfo.sub,
          }),
          mode: "cors",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      ).then((res) => res.json());

      setAccess(data.access_token.access);
      if (onSuccessFunction) onSuccessFunction();
    },
    onError: () => {
      if (onErrorFunction) onErrorFunction();
    },
  });

  return { googleAuth };
}
