Add-Type -AssemblyName System.Drawing
# Normalize the near-neutral charcoal returned by image generation to the
# requested exact color, preserving colored artwork and bright labels.
$imageDirectory = Join-Path $PSScriptRoot '../dist/images/Portfolio Project Images'
foreach ($file in Get-ChildItem -LiteralPath $imageDirectory -Filter '*.png') {
    $bitmap = [System.Drawing.Bitmap]::new($file.FullName)
    $rect = [System.Drawing.Rectangle]::new(0, 0, $bitmap.Width, $bitmap.Height)
    $data = $bitmap.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $bytes = [byte[]]::new($data.Stride * $data.Height)
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
    for ($i = 0; $i -lt $bytes.Length; $i += 4) {
        $lo = [Math]::Min($bytes[$i], [Math]::Min($bytes[$i+1], $bytes[$i+2]))
        $hi = [Math]::Max($bytes[$i], [Math]::Max($bytes[$i+1], $bytes[$i+2]))
        if ($lo -ge 10 -and $hi -le 30 -and ($hi - $lo) -le 3) {
            $bytes[$i] = 23
            $bytes[$i+1] = 23
            $bytes[$i+2] = 23
        }
    }
    [System.Runtime.InteropServices.Marshal]::Copy($bytes, 0, $data.Scan0, $bytes.Length)
    $bitmap.UnlockBits($data)
    $memory = [System.IO.MemoryStream]::new()
    $bitmap.Save($memory, [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
    [System.IO.File]::WriteAllBytes($file.FullName, $memory.ToArray())
    $memory.Dispose()
    Write-Output "Normalized $($file.Name)"
}
