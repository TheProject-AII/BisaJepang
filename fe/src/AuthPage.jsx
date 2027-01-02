import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from "@mui/material";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import ArrowBackIosNew from "@mui/icons-material/ArrowBackIosNew";
import GoogleIcon from "@mui/icons-material/Google";
import { api, setSession } from "./api.js";
import logo from "./assets/logo.png";
import logoTulisan from "./assets/logo-login.png";

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isLogin = mode === "login";

  function switchMode(next) {
    setError("");
    setMode(next);
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const path = isLogin ? "/api/auth/login" : "/api/auth/register";
      const body = isLogin ? { email, password } : { name, email, password };
      const data = await api(path, { method: "POST", body });
      setSession(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const icon = (el) => ({
    startAdornment: <InputAdornment position="start">{el}</InputAdornment>,
  });

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        bgcolor: "#e9e9ee",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 440,
          minHeight: "100dvh",
          bgcolor: "#f7f7f7",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Hiasan merah di atas */}
        <Box
          component="svg"
          viewBox="0 0 400 120"
          preserveAspectRatio="none"
          sx={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: 90,
            zIndex: 0,
          }}
        >
          <path
            d="M0 0 L400 0 L400 55 C330 95 260 40 190 65 C120 90 60 50 0 75 Z"
            fill="#f7c9c9"
          />
          <path
            d="M0 0 L400 0 L400 35 C330 70 260 20 190 45 C120 70 60 30 0 55 Z"
            fill="#D32F2F"
          />
        </Box>
        {!isLogin && (
          <>
            <IconButton
              onClick={() => switchMode("login")}
              sx={{ color: "#fff", position: "absolute", left: 8, top: 4, zIndex: 2 }}
            >
              <ArrowBackIosNew fontSize="small" />
            </IconButton>
            <Typography
              fontWeight={600}
              sx={{ color: "#fff", position: "absolute", top: 12, left: 0, right: 0, textAlign: "center", zIndex: 2 }}
            >
              Daftar
            </Typography>
          </>
        )}
        <Box sx={{ height: 56, flexShrink: 0 }} />

        {/* Latar gelombang */}
        <Box
          component="svg"
          viewBox="0 0 400 160"
          preserveAspectRatio="none"
          sx={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "100%",
            height: 170,
            zIndex: 0,
          }}
        >
          <path
            d="M0 60 C60 20 120 80 200 50 C280 20 340 70 400 40 L400 160 L0 160 Z"
            fill="#fde8e8"
          />
          <path
            d="M0 100 C80 70 150 120 230 95 C310 70 360 110 400 90 L400 160 L0 160 Z"
            fill="#f7c9c9"
          />
        </Box>

        {/* Form: di tengah vertikal di antara bilah atas dan footer */}
        <Box
          component="form"
          onSubmit={submit}
          sx={{
            px: 5,
            py: 2,
            flex: 1,
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {/* Logo bulat */}
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: "50%",
              mx: "auto",
              mb: 1,
              overflow: "hidden",
              boxShadow: 1,
              bgcolor: "#fff",
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="LPK Ganbaru"
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </Box>
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              mb: 2,
            }}
          >
            <Box component="img" src={logoTulisan} alt="LPK Ganbaru" sx={{ width: 260, height: "auto", display: "block" }} />
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 1.5 }}>
              {error}
            </Alert>
          )}

          {!isLogin && (
            <TextField
              fullWidth
              variant="standard"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              sx={{ mb: 1.5, fontSize: 12 }}
              InputProps={icon(<PersonOutlined color="primary" />)}
            />
          )}
          <TextField
            fullWidth
            variant="standard"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            sx={{ mb: 1.5, fontSize: 12 }}
            InputProps={icon(<EmailOutlined color="primary" />)}
          />
          <TextField
            fullWidth
            variant="standard"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            helperText={!isLogin ? "Minimal 8 karakter" : ""}
            sx={{ mb: 1.5, fontSize: 11 }}
            InputProps={icon(<LockOutlined color="primary" />)}
          />
          <Typography textAlign="center" sx={{ mb: 1 }}>
            <Link
              component="button"
              type="button"
              underline="none"
              sx={{ fontSize: 12, color: "black", fontWeight: 700 }}
              onClick={() => setError("Fitur lupa kata sandi belum tersedia")}
            >
              Forgot your password?
            </Link>
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, my: 0.9 }}>
            <Checkbox
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
            />
            <Typography
              variant="body2"
              textAlign="center"
              sx={{ flex: 1, fontSize: 12, ml: -1 }}
            >
              By accessing LPK Ganbaru, you agree to{" "}
              <Link
                href="#"
                onClick={(e) => e.preventDefault()}
                sx={{ color: "#e08a00" }}
              >
                Terms and Privacy Policy
              </Link>
            </Typography>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading || !agree}
            sx={{
              borderRadius: 999,
              height: 46,
              fontSize: 18,
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            {isLogin ? "Sign In" : "Sign Up"}
          </Button>

          {isLogin && (
            <>
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 2, my: 1 }}
              >
                <Box sx={{ flex: 1, height: "1px", bgcolor: "#bdbdbd" }} />
                <Typography color="text.secondary">or</Typography>
                <Box sx={{ flex: 1, height: "1px", bgcolor: "#bdbdbd" }} />
              </Box>

              <Button
                fullWidth
                variant="contained"
                startIcon={<GoogleIcon sx={{ color: "#DB4437" }} />}
                onClick={() =>
                  setError("Login with Google is not available yet")
                }
                sx={{
                  borderRadius: 999,
                  height: 46,
                  bgcolor: "#fff",
                  color: "#222",
                  boxShadow: "none",
                  textTransform: "none",
                  fontSize: 16,
                  fontWeight: 600,
                  "&:hover": { bgcolor: "#f0f0f0" },
                }}
              >
                Sign in with Google
              </Button>
            </>
          )}
        </Box>

        {/* Footer: ikut alur halaman, tidak menempel absolut */}
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            textAlign: "center",
            pb: 1.5,
            flexShrink: 0,
          }}
        >
          {isLogin && (
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              Don't have an account?{" "}
              <Link
                component="button"
                type="button"
                underline="none"
                onClick={() => switchMode("register")}
                sx={{ verticalAlign: "baseline", fontWeight: 750 }}
              >
                Create account
              </Link>
            </Typography>
          )}
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            Versi {__APP_VERSION__} (build {__APP_BUILD__})
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

