import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import LoadingScreen from "@/components/LoadingScreen";

export default function GoogleCallback() {
    const finishSocialLogin = useAuthStore((s) => s.finishSocialLogin);
    const navigate = useNavigate();

    useEffect(() => {
        const code = new URLSearchParams(window.location.search).get("code");

        if (!code) {
            navigate("/login", { replace: true });
            return;
        }

        finishSocialLogin("google", code)
            .then(() => {
                navigate("/dashboard", { replace: true });
            })
            .catch(() => navigate("/login", { replace: true }));
    }, []);

    return <LoadingScreen />;
}