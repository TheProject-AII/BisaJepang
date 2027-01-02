import { Box, Typography } from "@mui/material";

export default function ItemMateri({ jenis, item, tampilSatuan = false }) {
  const arti = item.arti_id || item.arti_en || "";

  if (jenis === "kanji") {
    return (
      <Box sx={{ bgcolor: "#fff", borderRadius: 3, p: 2, mb: 1.5, display: "flex", gap: 2, alignItems: "center" }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            flexShrink: 0,
            borderRadius: 2,
            bgcolor: "#fdeaea",
            color: "primary.main",
            fontSize: 36,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {item.kanji}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={700}>{arti}</Typography>
          {item.baca_on_latin && (
            <Typography fontSize={13} color="text.secondary" sx={{ wordBreak: "break-word" }}>
              On: {item.baca_on_latin}
            </Typography>
          )}
          {item.baca_kun_latin && (
            <Typography fontSize={13} color="text.secondary" sx={{ wordBreak: "break-word" }}>
              Kun: {item.baca_kun_latin}
            </Typography>
          )}
          {tampilSatuan && (
            <Typography fontSize={12} color="text.secondary">Satuan {item.satuan}</Typography>
          )}
        </Box>
      </Box>
    );
  }

  const bacaan = [item.bacaan, item.romaji].filter(Boolean).join(" \u00B7 ");
  return (
    <Box sx={{ bgcolor: "#fff", borderRadius: 3, p: 2, mb: 1.5 }}>
      <Typography fontSize={22} fontWeight={700} sx={{ wordBreak: "break-word" }}>
        {item.kata}
      </Typography>
      {bacaan && (
        <Typography fontSize={13} color="text.secondary" sx={{ wordBreak: "break-word" }}>
          {bacaan}
        </Typography>
      )}
      <Typography sx={{ mt: 0.5 }}>{arti}</Typography>
      {tampilSatuan && (
        <Typography fontSize={12} color="text.secondary">Satuan {item.satuan}</Typography>
      )}
    </Box>
  );
}