# Erzeugt aus den HTML-Vorlagen die Druck-PDFs und die Upload-Bilder.
#   powershell -ExecutionPolicy Bypass -File Flyer_offiziell/quellen/make-flyer.ps1
#
# Ergebnis (Ordner Flyer_offiziell/):
#   Flyer_ZM_Vorderseite.pdf   A5 148x210 mm, 1 Seite
#   Flyer_ZM_Rueckseite.pdf    A5 148x210 mm, 1 Seite
#   Flyer_ZM_Vorderseite.jpg   1750x2481 px (~300 dpi)
#   Flyer_ZM_Rueckseite.jpg    1750x2481 px (~300 dpi)
#   Flyer_ZM_2Seiten.pdf       beide Seiten in einer Datei (zum Verschicken)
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
$out = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path.Replace('\', '/')
$profile = Join-Path $env:TEMP "zm-flyer-profile"

function Invoke-Chrome {
  param([string[]]$Argumente)
  $ErrorActionPreference = "Continue"
  & $edge @Argumente 2>&1 | Out-Null
  $ErrorActionPreference = "Stop"
}

& node "$src/build-flyer.mjs"
if ($LASTEXITCODE -ne 0) { throw "build-flyer.mjs fehlgeschlagen" }

# ---------------------------------------------------------------- PDFs (148x210 mm)
$seiten = @(
  @{ html = "print-front"; name = "Flyer_ZM_Vorderseite" },
  @{ html = "print-back";  name = "Flyer_ZM_Rueckseite" }
)

foreach ($s in $seiten) {
  $pdf = "$out/$($s.name).pdf"
  if (Test-Path $pdf) { Remove-Item $pdf -Force }

  Invoke-Chrome @(
    "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=$profile", "--virtual-time-budget=20000",
    "--print-to-pdf=$pdf", "file:///$src/$($s.html).html"
  )

  if (Test-Path $pdf) {
    Write-Host ("{0,-30} {1,7} KB" -f "$($s.name).pdf", [math]::Round((Get-Item $pdf).Length / 1KB, 0))
  } else {
    Write-Host "FEHLT: $($s.name).pdf" -ForegroundColor Red
  }
}

# ---------------------------------------------------------------- Bilder 300 dpi
$jpgCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq "image/jpeg" } | Select-Object -First 1

foreach ($s in $seiten) {
  $png = "$out/$($s.name).png"
  $jpg = "$out/$($s.name).jpg"
  if (Test-Path $png) { Remove-Item $png -Force }
  if (Test-Path $jpg) { Remove-Item $jpg -Force }

  Invoke-Chrome @(
    "--headless=new", "--disable-gpu", "--hide-scrollbars",
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--user-data-dir=$profile",
    "--force-device-scale-factor=3.125", "--window-size=560,794",
    "--virtual-time-budget=20000",
    "--screenshot=$png", "file:///$src/$($s.html).html"
  )

  if (-not (Test-Path $png)) { Write-Host "FEHLT: $png" -ForegroundColor Red; continue }

  $img = [System.Drawing.Image]::FromFile($png)
  $bmp = New-Object System.Drawing.Bitmap($img.Width, $img.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.DrawImage($img, 0, 0, $img.Width, $img.Height)
  $g.Dispose()

  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]92)
  $bmp.Save($jpg, $jpgCodec, $ep)

  $w = $bmp.Width; $h = $bmp.Height
  $bmp.Dispose(); $img.Dispose()
  Remove-Item $png -Force

  Write-Host ("{0,-30} {1}x{2} px  {3} KB" -f "$($s.name).jpg", $w, $h, [math]::Round((Get-Item $jpg).Length / 1KB, 0))
}

Write-Host "Fertig. Druckfertig: Flyer_ZM_Vorderseite.pdf + Flyer_ZM_Rueckseite.pdf" -ForegroundColor Green
