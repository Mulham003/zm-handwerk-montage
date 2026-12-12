# Schneidet Logo, Icons und Fotos aus dem bestehenden Flyer heraus,
# damit der Flyer mit aktuellen Daten neu zusammengesetzt werden kann.
#
#   powershell -ExecutionPolicy Bypass -File extract-assets.ps1
#
# Quelle: ..\..\..\Firmenlogo_offiziell.png  (Flyer-Entwurf, 1254 x 1254 px)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$quellen = (Resolve-Path $PSScriptRoot)
$bild = Join-Path $quellen "..\..\..\Firmenlogo_offiziell.png"
$ziel = Join-Path $quellen "assets"
New-Item -ItemType Directory -Force -Path $ziel | Out-Null

if (-not (Test-Path $bild)) { throw "Quelldatei nicht gefunden: $bild" }
$src = [System.Drawing.Image]::FromFile((Resolve-Path $bild))

function Schneide-Rechteck {
  param($Name, $X, $Y, $W, $H)
  $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle(0, 0, $W, $H)), (New-Object System.Drawing.Rectangle($X, $Y, $W, $H)), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $bmp.Save((Join-Path $ziel "$Name.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Host ("  {0,-12} {1}x{2}" -f $Name, $W, $H)
}

function Schneide-Kreis {
  param($Name, $X, $Y, $W, $H)
  $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $pfad = New-Object System.Drawing.Drawing2D.GraphicsPath
  $pfad.AddEllipse(0, 0, $W - 1, $H - 1)
  $g.SetClip($pfad)
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle(0, 0, $W, $H)), (New-Object System.Drawing.Rectangle($X, $Y, $W, $H)), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose(); $pfad.Dispose()
  $bmp.Save((Join-Path $ziel "$Name.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
  Write-Host ("  {0,-12} {1}x{2}" -f $Name, $W, $H)
}

Write-Host "Logo:"
Schneide-Kreis "logo" 598 2 288 288

Write-Host "Icons:"
$icons = @(
  @{ n = "icon-elektro";      y = 419 },
  @{ n = "icon-sanitaer";     y = 527 },
  @{ n = "icon-hausmeister";  y = 636 },
  @{ n = "icon-boden";        y = 727 },
  @{ n = "icon-montage";      y = 812 },
  @{ n = "icon-tueren";       y = 903 },
  @{ n = "icon-maler";        y = 992 },
  @{ n = "icon-klein";        y = 1078 }
)
foreach ($i in $icons) { Schneide-Kreis $i.n 44 $i.y 94 94 }

Write-Host "Fotos:"
Schneide-Rechteck "foto-elektro"    838   0 416 252
Schneide-Rechteck "foto-fenster"    580 250 350 270
Schneide-Rechteck "foto-kueche"     928 272 326 250
Schneide-Rechteck "foto-waschbecken" 556 520 350 238
Schneide-Rechteck "foto-tv"         902 518 352 240
Schneide-Rechteck "foto-tuer"       520 754 282 178
Schneide-Rechteck "foto-laminat"    698 754 292 178
Schneide-Rechteck "foto-solar"      958 754 296 178

$src.Dispose()
Write-Host "Fertig."
