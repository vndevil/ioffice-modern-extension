param(
  [string]$OutputDir = "assets/icons"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

function New-Color([string]$hex, [int]$alpha = 255) {
  $clean = $hex.TrimStart("#")
  return [System.Drawing.Color]::FromArgb(
    $alpha,
    [Convert]::ToInt32($clean.Substring(0, 2), 16),
    [Convert]::ToInt32($clean.Substring(2, 2), 16),
    [Convert]::ToInt32($clean.Substring(4, 2), 16)
  )
}

function New-RoundedPath([float]$x, [float]$y, [float]$width, [float]$height, [float]$radius) {
  $diameter = $radius * 2
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddArc($x, $y, $diameter, $diameter, 180, 90)
  $path.AddArc($x + $width - $diameter, $y, $diameter, $diameter, 270, 90)
  $path.AddArc($x + $width - $diameter, $y + $height - $diameter, $diameter, $diameter, 0, 90)
  $path.AddArc($x, $y + $height - $diameter, $diameter, $diameter, 90, 90)
  $path.CloseFigure()
  return $path
}

function Add-Sparkle([System.Drawing.Graphics]$graphics, [float]$centerX, [float]$centerY, [float]$radius, [System.Drawing.Color]$color) {
  $points = [System.Drawing.PointF[]]@(
    [System.Drawing.PointF]::new($centerX, $centerY - $radius),
    [System.Drawing.PointF]::new($centerX + ($radius * 0.32), $centerY - ($radius * 0.32)),
    [System.Drawing.PointF]::new($centerX + $radius, $centerY),
    [System.Drawing.PointF]::new($centerX + ($radius * 0.32), $centerY + ($radius * 0.32)),
    [System.Drawing.PointF]::new($centerX, $centerY + $radius),
    [System.Drawing.PointF]::new($centerX - ($radius * 0.32), $centerY + ($radius * 0.32)),
    [System.Drawing.PointF]::new($centerX - $radius, $centerY),
    [System.Drawing.PointF]::new($centerX - ($radius * 0.32), $centerY - ($radius * 0.32))
  )

  $brush = [System.Drawing.SolidBrush]::new($color)
  try {
    $graphics.FillPolygon($brush, $points)
  } finally {
    $brush.Dispose()
  }
}

function Fill-RoundedRect(
  [System.Drawing.Graphics]$graphics,
  [System.Drawing.Brush]$brush,
  [float]$x,
  [float]$y,
  [float]$width,
  [float]$height,
  [float]$radius
) {
  $path = New-RoundedPath $x $y $width $height $radius
  try {
    $graphics.FillPath($brush, $path)
  } finally {
    $path.Dispose()
  }
}

function Stroke-RoundedRect(
  [System.Drawing.Graphics]$graphics,
  [System.Drawing.Pen]$pen,
  [float]$x,
  [float]$y,
  [float]$width,
  [float]$height,
  [float]$radius
) {
  $path = New-RoundedPath $x $y $width $height $radius
  try {
    $graphics.DrawPath($pen, $path)
  } finally {
    $path.Dispose()
  }
}

function New-GradientBrush([float]$x, [float]$y, [float]$width, [float]$height, [System.Drawing.Color]$start, [System.Drawing.Color]$end, [float]$angle) {
  return [System.Drawing.Drawing2D.LinearGradientBrush]::new(
    [System.Drawing.RectangleF]::new($x, $y, $width, $height),
    $start,
    $end,
    $angle
  )
}

function Draw-Icon([int]$size, [string]$targetPath) {
  $bitmap = [System.Drawing.Bitmap]::new($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  try {
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.Clear([System.Drawing.Color]::Transparent)
      $graphics.ScaleTransform($size / 256.0, $size / 256.0)

      $bgBrush = New-GradientBrush 8 8 240 240 (New-Color "#081021") (New-Color "#1b2a4d") 50
      try {
        Fill-RoundedRect $graphics $bgBrush 8 8 240 240 54
      } finally {
        $bgBrush.Dispose()
      }

      $glowBrush = [System.Drawing.SolidBrush]::new((New-Color "#f7b500" 28))
      try {
        $graphics.FillEllipse($glowBrush, 156, 18, 74, 74)
      } finally {
        $glowBrush.Dispose()
      }

      $bgBorder = [System.Drawing.Pen]::new((New-Color "#425884" 210), 3)
      try {
        Stroke-RoundedRect $graphics $bgBorder 9.5 9.5 237 237 52
      } finally {
        $bgBorder.Dispose()
      }

      $shadowBrush = [System.Drawing.SolidBrush]::new((New-Color "#01040c" 72))
      try {
        Fill-RoundedRect $graphics $shadowBrush 45 50 166 152 28
      } finally {
        $shadowBrush.Dispose()
      }

      $panelBrush = New-GradientBrush 42 44 172 156 (New-Color "#0d152a") (New-Color "#121d36") 90
      try {
        Fill-RoundedRect $graphics $panelBrush 42 42 172 156 28
      } finally {
        $panelBrush.Dispose()
      }

      $panelBorder = [System.Drawing.Pen]::new((New-Color "#4a628f" 235), 2.5)
      try {
        Stroke-RoundedRect $graphics $panelBorder 43.5 43.5 169 153 26
      } finally {
        $panelBorder.Dispose()
      }

      $headerBrush = [System.Drawing.SolidBrush]::new((New-Color "#182544"))
      try {
        Fill-RoundedRect $graphics $headerBrush 54 56 148 22 10
      } finally {
        $headerBrush.Dispose()
      }

      $sidebarBrush = New-GradientBrush 56 86 34 88 (New-Color "#ffcd38") (New-Color "#f28c28") 90
      try {
        Fill-RoundedRect $graphics $sidebarBrush 56 86 34 88 12
      } finally {
        $sidebarBrush.Dispose()
      }

      $sidebarDot = [System.Drawing.SolidBrush]::new((New-Color "#ffffff" 220))
      try {
        $graphics.FillEllipse($sidebarDot, 67, 95, 12, 12)
      } finally {
        $sidebarDot.Dispose()
      }

      $accentBrush = [System.Drawing.SolidBrush]::new((New-Color "#56d6ff"))
      try {
        $graphics.FillEllipse($accentBrush, 176, 60, 12, 12)
      } finally {
        $accentBrush.Dispose()
      }

      foreach ($row in @(
        @{ Y = 90; Width = 84; Fill = "#1c2a4d" },
        @{ Y = 118; Width = 94; Fill = "#22345d" },
        @{ Y = 146; Width = 76; Fill = "#1a2746" }
      )) {
        $rowBrush = [System.Drawing.SolidBrush]::new((New-Color $row.Fill))
        try {
          Fill-RoundedRect $graphics $rowBrush 102 $row.Y $row.Width 18 9
        } finally {
          $rowBrush.Dispose()
        }
      }

      $linePen = [System.Drawing.Pen]::new((New-Color "#ffe08a" 220), 5)
      $linePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
      $linePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
      try {
        $graphics.DrawLine($linePen, 108, 98, 148, 98)
        $graphics.DrawLine($linePen, 108, 126, 168, 126)
        $graphics.DrawLine($linePen, 108, 154, 144, 154)
      } finally {
        $linePen.Dispose()
      }

      $dividerPen = [System.Drawing.Pen]::new((New-Color "#31405f" 190), 2)
      try {
        $graphics.DrawLine($dividerPen, 96, 86, 96, 174)
      } finally {
        $dividerPen.Dispose()
      }

      Add-Sparkle $graphics 192 74 16 (New-Color "#ffd24d")
      Add-Sparkle $graphics 206 92 7 (New-Color "#56d6ff" 240)
    } finally {
      $graphics.Dispose()
    }

    $directory = Split-Path -Parent $targetPath
    if (-not (Test-Path -LiteralPath $directory)) {
      New-Item -ItemType Directory -Force -Path $directory | Out-Null
    }

    $bitmap.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)
  } finally {
    $bitmap.Dispose()
  }
}

foreach ($size in @(16, 32, 48, 128, 256, 512)) {
  Draw-Icon -size $size -targetPath (Join-Path $OutputDir "icon-$size.png")
}
