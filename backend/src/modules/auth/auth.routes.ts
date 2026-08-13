import { Router } from "express";
import { login, register, requestPasswordReset, resetPassword, verify2FA } from "./auth.controller";

const router = Router();

    router.post("/login", login);
    router.post("/verify-2fa", verify2FA);
    router.post("/register", register);


    router.post("/request-password-reset", requestPasswordReset);
    router.post("/reset-password", resetPassword);
export default router;