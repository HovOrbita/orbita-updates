# Голос Windows (Microsoft Irina / Pavel, ru-RU) → WAV для каждой фразы
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$all = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$all | ForEach-Object { "$($_.DisplayName) | $($_.Language) | $($_.Gender)" } | Tee-Object -FilePath out/voices.txt
$lines = Get-Content -Raw -Encoding UTF8 lines.json | ConvertFrom-Json
foreach ($l in $lines) {
  $v = $all | Where-Object { $_.Language -eq 'ru-RU' -and $_.DisplayName -like "*$($l.v)*" } | Select-Object -First 1
  if (-not $v) { $v = $all | Where-Object { $_.Language -eq 'ru-RU' } | Select-Object -First 1 }
  if (-not $v) { throw 'нет русского голоса' }
  $s.Voice = $v
  $s.Options.SpeakingRate = 1.08
  $st = Await ($s.SynthesizeTextToStreamAsync($l.t)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $r = New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0))
  $n = Await ($r.LoadAsync([uint32]$st.Size)) ([uint32])
  $b = New-Object byte[] $n; $r.ReadBytes($b)
  [IO.File]::WriteAllBytes("out/$($l.id).wav", $b)
  "$($l.id) $($v.DisplayName) $n"
}
