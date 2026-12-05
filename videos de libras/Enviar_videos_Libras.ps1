$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$branch = 'feat/camara-revelacao'
$repo = 'https://github.com/quimicaifbacampusvca/raizes-da-materia.git'
$archive = Join-Path $PSScriptRoot 'Recortes_Libras_118_revisao.zip'
$expectedHash = 'A4E7BC4E27229E0EF05F8B76F012185D03DAE29BC3512B29547A8DFD2A397E3C'
$work = Join-Path $PSScriptRoot 'raizes-da-materia-envio'
function Run-Git([string[]]$Arguments) {
    & git @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Git falhou: $($Arguments -join ' ')" }
}
try {
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Instale o Git para Windows e execute novamente.' }
    if (-not (Test-Path -LiteralPath $archive)) { throw 'O ZIP original precisa estar na mesma pasta deste script.' }
    if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expectedHash) { throw 'O ZIP nao corresponde ao pacote de recortes conferido.' }
    Write-Host 'Pacote verificado. O Git podera solicitar sua autenticacao.'
    if (-not (Test-Path -LiteralPath $work)) {
        Run-Git @('clone','--single-branch','--branch',$branch,$repo,$work)
    }
    Push-Location -LiteralPath $work
    try {
        $actualRemote = (Run-Git @('remote','get-url','origin') | Out-String).Trim()
        if ($actualRemote -ne $repo) { throw 'Repositorio incorreto.' }
        $changes = (Run-Git @('status','--porcelain') | Out-String).Trim()
        if ($changes) { throw 'A pasta de envio possui alteracoes locais. Revise antes de continuar.' }
        Run-Git @('switch',$branch)
        Run-Git @('fetch','origin',$branch)
        Run-Git @('merge','--ff-only',"origin/$branch")
        $currentHead = (Run-Git @('rev-parse','HEAD') | Out-String).Trim()
        $remoteHead = (Run-Git @('rev-parse',"origin/$branch") | Out-String).Trim()
        if ($currentHead -ne $remoteHead) { throw 'A branch local possui commits nao enviados. Revise antes de continuar.' }
        $manifestPath = Join-Path $work 'src/game/librasClips.json'
        if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'Manifesto do PR 18 nao encontrado.' }
        $manifest = @(Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json)
        if ($manifest.Count -ne 118 -or @($manifest.file | Sort-Object -Unique).Count -ne 118) { throw 'Manifesto deve conter 118 codigos unicos.' }
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        $zip = [System.IO.Compression.ZipFile]::OpenRead($archive)
        try {
            $indexEntry = $zip.GetEntry('indice_recortes.json')
            if ($null -eq $indexEntry) { throw 'Indice original ausente.' }
            $reader = New-Object System.IO.StreamReader($indexEntry.Open(), [System.Text.Encoding]::UTF8)
            try { $index = @($reader.ReadToEnd() | ConvertFrom-Json) } finally { $reader.Dispose() }
            if ($index.Count -ne 118) { throw 'Indice original incompleto.' }
            $entries = @($zip.Entries | Where-Object { $_.FullName -match '^videos/S[0-9]{3}\.mp4$' })
            if ($entries.Count -ne 118) { throw 'ZIP nao contem exatamente 118 MP4.' }
            $mapping = @{}
            foreach ($item in $index) { $mapping[[int]$item.Z] = [System.IO.Path]::GetFileName($item.arquivo) }
            foreach ($item in $manifest) {
                if ($mapping[[int]$item.z] -ne $item.file) { throw "Associacao incorreta para Z=$($item.z)" }
                if ($item.file -notmatch '^S[0-9]{3}\.mp4$') { throw 'Codigo de video invalido.' }
                $entry = $zip.GetEntry("videos/$($item.file)")
                if ($null -eq $entry -or $entry.Length -lt 32) { throw "MP4 ausente ou invalido: $($item.file)" }
                $stream = $entry.Open()
                try {
                    $header = New-Object byte[] 8
                    if ($stream.Read($header,0,8) -ne 8 -or [System.Text.Encoding]::ASCII.GetString($header,4,4) -ne 'ftyp') { throw "Cabecalho invalido: $($item.file)" }
                } finally { $stream.Dispose() }
            }
            Write-Host '118 correspondencias confirmadas. Importando cada MP4 individualmente...'
            $target = Join-Path $work 'public/libras/videos'
            New-Item -ItemType Directory -Force -Path $target | Out-Null
            $i = 0
            $paths = @()
            foreach ($item in ($manifest | Sort-Object z)) {
                $i++
                $entry = $zip.GetEntry("videos/$($item.file)")
                $dest = Join-Path $target $item.file
                [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$dest,$true)
                if ((Get-Item -LiteralPath $dest).Length -ne $entry.Length) { throw "Tamanho divergente: $($item.file)" }
                $path = "public/libras/videos/$($item.file)"
                Run-Git @('add','--',$path)
                $paths += $path
                Write-Host "[$i/118] $($item.file)"
            }
            $indexDest = Join-Path $work 'public/libras/indice_recortes.json'
            [System.IO.Compression.ZipFileExtensions]::ExtractToFile($indexEntry,$indexDest,$true)
            Run-Git @('add','--','public/libras/indice_recortes.json')
            $paths += 'public/libras/indice_recortes.json'
        } finally { $zip.Dispose() }
        $tracked = @(Run-Git @('ls-files','--','public/libras/videos') | Where-Object { $_ -match '^public/libras/videos/S[0-9]{3}\.mp4$' })
        if ($tracked.Count -ne 118) { throw "Quantidade incorreta no Git: $($tracked.Count)" }
        $staged = @(Run-Git @('diff','--cached','--name-only'))
        foreach ($path in $staged) { if ($paths -notcontains $path) { throw "Arquivo inesperado no commit: $path" } }
        if ($staged.Count -gt 0) {
            Write-Host 'Criando um commit com os 118 arquivos individuais para evitar 118 execucoes de CI.'
            Run-Git @('commit','-m','Tela 4: adiciona 118 clipes individuais de Libras')
            Run-Git @('push','origin',$branch)
        } else { Write-Host 'Os arquivos ja estao identicos no repositorio local.' }
        Run-Git @('fetch','origin',$branch)
        $remote = (Run-Git @('rev-parse',"origin/$branch") | Out-String).Trim()
        $remoteFiles = @(Run-Git @('ls-tree','-r','--name-only',$remote,'--','public/libras/videos') | Where-Object { $_ -match '^public/libras/videos/S[0-9]{3}\.mp4$' })
        if ($remoteFiles.Count -ne 118) { throw "Confirmacao remota falhou: $($remoteFiles.Count)/118" }
        foreach ($item in $manifest) {
            $path = "public/libras/videos/$($item.file)"
            $localBlob = (Run-Git @('hash-object','--', $path) | Out-String).Trim()
            $remoteBlob = (Run-Git @('rev-parse',("${remote}:$path")) | Out-String).Trim()
            if ($localBlob -ne $remoteBlob) { throw "Conteudo remoto divergente: $path" }
        }
        Write-Host "SUCESSO: 118/118 arquivos conferidos na branch remota. Commit $remote" -ForegroundColor Green
        Write-Host 'PR: https://github.com/quimicaifbacampusvca/raizes-da-materia/pull/18'
        Write-Host 'Nenhum merge foi realizado.'
    } finally { Pop-Location }
} catch {
    Write-Host "ERRO: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
