# Erzeugt die Flyer-Dateien aus flyer-bild.html / flyer-druck.html
#
#   powershell -ExecutionPolicy Bypass -File make-flyer.ps1
#
# Ergebnis (Ordner ..\ = Flyer_offiziell):
#   Flyer_ZM_148x148.pdf   Druckvorlage, 148 x 148 mm, 1 Seite (Vektor-Text)
#   Flyer_ZM.jpg           2508 x 2508 px (~430 dpi) - zum Teilen/WhatsApp
#   Flyer_ZM.png           gleiches Bild als PNG
#
# Voraussetzung: Microsoft Edge oder Google Chrome.

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$edge = @(
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not $edge) { throw "Weder Edge noch Chrome gefunden." }

$src = (Resolve-Path $PSScriptRoot).Path
$out = (Resolve-Path (Join-Path $src "..")).Path
$profile = Join-Path $env:TEMP "zm-flyer-profile"

function Invoke-Chrome {
  param([string[]]$Argumente)
  $ErrorActionPreference = "Continue"
  & $edge @Argumente 2>&1 | Out-Null
  $ErrorActionPreference = "Stop"
}

& node (Join-Path $src "build-flyer.mjs")

# ------------------------------------------------------------------ PDF
$pdf = Join-Path $out "Flyer_ZM_148x148.pdf"
if (Test-Path $pdf) { Remove-Item $pdf -Force }

Invoke-Chrome @(
  "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  "--user-data-dir=$profile", "--virtual-time-budget=20000",
  "--print-to-pdf=$pdf", "file:///$($src.Replace('\','/'))/../flyer-druck.html"
)

if (Test-Path $pdf) {
  Write-Host ("{0,-24} {1,8} KB" -f "Flyer_ZM_148x148.pdf", [math]::Round((Get-Item $pdf).Length / 1KB, 1))
} else {
  Write-Host "FEHLT: Flyer_ZM_148x148.pdf" -ForegroundColor Red
}

# ------------------------------------------------------------------ Bilder
$png = Join-Path $out "Flyer_ZM.png"
$jpg = Join-Path $out "Flyer_ZM.jpg"
foreach ($f in @($png, $jpg)) { if (Test-Path $f) { Remove-Item $f -Force } }

Invoke-Chrome @(
  "--headless=new", "--disable-gpu", "--hide-scrollbars",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  "--user-data-dir=$profile",
  "--force-device-scale-factor=2",
  "--window-size=1254,1254",
  "--virtual-time-budget=20000",
  "--screenshot=$png", "file:///$($src.Replace('\','/'))/../flyer-bild.html"
)

if (Test-Path $png) {
  $bild = [System.Drawing.Image]::FromFile($png)
  $bmp = New-Object System.Drawing.Bitmap($bild.Width, $bild.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::White)
  $g.DrawImage($bild, 0, 0, $bild.Width, $bild.Height)
  $g.Dispose()

  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq "image/jpeg" } | Select-Object -First 1
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]94)
  $bmp.Save($jpg, $codec, $ep)

  $w = $bmp.Width; $h = $bmp.Height
  $bmp.Dispose(); $bild.Dispose()

  Write-Host ("{0,-24} {1}x{2} px  {3} KB" -f "Flyer_ZM.jpg", $w, $h,
    [math]::Round((Get-Item $jpg).Length / 1KB, 1))
} else {
  Write-Host "FEHLT: Flyer_ZM.png" -ForegroundColor Red
}
