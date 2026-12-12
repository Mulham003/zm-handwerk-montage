# Erzeugt alle Flyer-Dateien aus den HTML-Vorlagen.
#
#   npm run flyer                      (aus Website_offiziell)
#   powershell -ExecutionPolicy Bypass -File make-flyer.ps1
#
# Ergebnis in ..\ (Ordner Flyer_offiziell):
#   Flyer_ZM_A5.pdf             2 Seiten A5, ohne Beschnitt  -> Copyshop / A5-Drucker
#   Flyer_ZM_A5_Druckerei.pdf   2 Seiten 154x216 mm, 3 mm Beschnitt + Schneidemarken
#   Flyer_ZM_A4_Druckbogen.pdf  2 Seiten A4, je 1 A5 + Schneidemarken -> Heimdrucker
#   Flyer_ZM_Vorderseite.jpg    Vorderseite 1750x2481 px (~300 dpi)
#   Flyer_ZM_Rueckseite.jpg     Rückseite 1750x2481 px (~300 dpi)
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

$src = (Resolve-Path $PSScriptRoot).Path.Replace('\', '/')
$out = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path.Replace('\', '/')
$profile = Join-Path $env:TEMP "zm-flyer-chrome-profile"

function Invoke-Chrome {
  param([string[]]$Argumente)
  $ErrorActionPreference = "Continue"
  & $edge @Argumente 2>&1 | Out-Null
  $ErrorActionPreference = "Stop"
}

& node "$src/build-flyer.mjs"

# ---------------------------------------------------------------- PDFs
$pdfJobs = @(
  @{ html = "flyer-a5";       pdf = "Flyer_ZM_A5" },
  @{ html = "flyer-a5-druck"; pdf = "Flyer_ZM_A5_Druckerei" },
  @{ html = "flyer-a4";       pdf = "Flyer_ZM_A4_Druckbogen" }
)

foreach ($j in $pdfJobs) {
  $pdf = "$out/$($j.pdf).pdf"
  if (Test-Path $pdf) { Remove-Item $pdf -Force }

  Invoke-Chrome @(
    "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=$profile", "--virtual-time-budget=20000",
    "--print-to-pdf=$pdf", "file:///$src/$($j.html).html"
  )

  if (Test-Path $pdf) {
    Write-Host ("{0,-30} {1,8} KB" -f "$($j.pdf).pdf", [math]::Round((Get-Item $pdf).Length / 1KB, 1))
  } else {
    Write-Host ("FEHLT: {0}" -f "$($j.pdf).pdf") -ForegroundColor Red
  }
}

# ---------------------------------------------------------------- Bilder (300 dpi)
$bildJobs = @(
  @{ html = "bild-front"; name = "Flyer_ZM_Vorderseite" },
  @{ html = "bild-back";  name = "Flyer_ZM_Rueckseite" }
)

$jpgCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq "image/jpeg" } | Select-Object -First 1

foreach ($b in $bildJobs) {
  $png = "$out/$($b.name).png"
  $jpg = "$out/$($b.name).jpg"
  if (Test-Path $png) { Remove-Item $png -Force }
  if (Test-Path $jpg) { Remove-Item $jpg -Force }

  Invoke-Chrome @(
    "--headless=new", "--disable-gpu", "--hide-scrollbars",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=$profile",
    "--force-device-scale-factor=3.125",
    "--window-size=560,794",
    "--virtual-time-budget=20000",
    "--screenshot=$png", "file:///$src/$($b.html).html"
  )

  if (-not (Test-Path $png)) { Write-Host "FEHLT: $png" -ForegroundColor Red; continue }

  $img = [System.Drawing.Image]::FromFile($png)
  $bmp = New-Object System.Drawing.Bitmap($img.Width, $img.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::FromArgb(247, 243, 234))
  $g.DrawImage($img, 0, 0, $img.Width, $img.Height)
  $g.Dispose()

  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]92)
  $bmp.Save($jpg, $jpgCodec, $ep)

  $w = $bmp.Width; $h = $bmp.Height
  $bmp.Dispose(); $img.Dispose()

  Write-Host ("{0,-30} {1}x{2} px  {3} KB" -f "$($b.name).jpg", $w, $h,
    [math]::Round((Get-Item $jpg).Length / 1KB, 1))
}
