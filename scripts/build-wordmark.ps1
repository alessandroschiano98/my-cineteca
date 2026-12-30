# Regenerate the outlined VISIOLOGY wordmark from the original favicon eye.
# Windows PowerShell, Arial Nova Bold. No font dependency in the generated SVG.
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$rootPath = Split-Path $PSScriptRoot -Parent
$culture = [System.Globalization.CultureInfo]::InvariantCulture
function F([double]$value) { return $value.ToString('0.###', $culture) }
function Get-Lettering([string]$text) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $font = New-Object System.Drawing.FontFamily('Arial Nova')
    $path.AddString($text, $font, [int][System.Drawing.FontStyle]::Bold, 150, [System.Drawing.PointF]::new(0,0), [System.Drawing.StringFormat]::GenericTypographic)
    $bounds = $path.GetBounds()
    $points = $path.PathPoints
    $types = $path.PathTypes
    $commands = New-Object System.Collections.Generic.List[string]
    for ($i=0; $i -lt $points.Length; $i++) {
        $kind = $types[$i] -band 7
        if ($kind -eq 0) { $commands.Add('M' + (F $points[$i].X) + ' ' + (F $points[$i].Y)) }
        elseif ($kind -eq 1) { $commands.Add('L' + (F $points[$i].X) + ' ' + (F $points[$i].Y)) }
        elseif ($kind -eq 3) {
            $commands.Add('C' + (F $points[$i].X) + ' ' + (F $points[$i].Y) + ' ' + (F $points[$i+1].X) + ' ' + (F $points[$i+1].Y) + ' ' + (F $points[$i+2].X) + ' ' + (F $points[$i+2].Y))
            $i += 2
        }
        if (($types[$i] -band 128) -ne 0) { $commands.Add('Z') }
    }
    $scale = 107 / $bounds.Height
    $result = @{ Data=($commands -join ''); Scale=(F $scale); X=(F (-$bounds.X)); Y=(F (-$bounds.Y)); Width=($bounds.Width*$scale) }
    $path.Dispose(); $font.Dispose()
    return $result
}
[xml]$favicon = Get-Content -Raw -LiteralPath (Join-Path $rootPath 'public/favicon-eye.svg')
$image = $favicon.SelectSingleNode("//*[local-name()='image']")
$eyeData = $image.GetAttribute('href')
if (!$eyeData) { $eyeData = $image.GetAttribute('href', 'http://www.w3.org/1999/xlink') }
if (!$eyeData.StartsWith('data:image/png;base64,')) { throw 'Original eye image missing' }
$left = Get-Lettering 'VISI'
$right = Get-Lettering 'LOGY'
$eyeX = $left.Width + 14
$rightX = $eyeX + 164.245 + 14
$total = $rightX + $right.Width + 40
$svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (F $total) + '" height="147" viewBox="-20 -20 ' + (F $total) + ' 147" role="img" aria-label="VISIOLOGY"><title>VISIOLOGY</title><g fill="#e8edb0">' +
    '<path d="' + $left.Data + '" transform="scale(' + $left.Scale + ') translate(' + $left.X + ' ' + $left.Y + ')"/>' +
    '<svg x="' + (F $eyeX) + '" y="0" width="164.245" height="107" viewBox="70 185 660 430" overflow="hidden"><defs><mask id="brand-eye" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="800"><image href="' + $eyeData + '" width="800" height="800"/></mask></defs><rect width="800" height="800" fill="#e8edb0" mask="url(#brand-eye)"/></svg>' +
    '<path d="' + $right.Data + '" transform="translate(' + (F $rightX) + ' 0) scale(' + $right.Scale + ') translate(' + $right.X + ' ' + $right.Y + ')"/></g></svg>'
[System.IO.File]::WriteAllText((Join-Path $rootPath 'public/visiology-wordmark.svg'), $svg, [System.Text.UTF8Encoding]::new($false))
Write-Output ('VISIOLOGY wordmark generated: ' + (F $total) + ' x 147')
