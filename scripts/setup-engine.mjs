import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { chmod, copyFile, constants, mkdtemp, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { stockfishPath } from '../desktop/engine-files.cjs'

const releases = {
  darwin: {
    filename: 'stockfish-macos-universal',
    extension: '.tar.gz',
    archiveHash: 'a1f0e3bcc5a6927a11fe6fc8e54a779754645f3c2bae2cf13420fd1957adaa77',
    engineHash: '8eed61129d1493c5d1f2fd9323f0c54c47ac49319911fbde18c6b9c87e8b13c5',
  },
  win32: {
    filename: 'stockfish-windows-x86-64-universal.exe',
    extension: '.zip',
    archiveHash: '3c8bf1f9ea66a09350a40df4f632288285ac206d99f33ab5842c408fc30b48a7',
    engineHash: '45bc8e4969147db9c2eb533810637994619bff0eacc81ccfd9854394901bcbd0',
  },
}

async function digest(file) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(file)) hash.update(chunk)
  return hash.digest('hex')
}

async function install(release, destination) {
  const name = release.filename.replace(/\.exe$/, '') + release.extension
  const tmp = await mkdtemp(join(dirname(destination), '.setup-'))
  try {
    console.log(`Downloading Stockfish 19 (${name})…`)
    const response = await fetch(`https://github.com/official-stockfish/Stockfish/releases/download/sf_19/${name}`)
    if (!response.ok) throw new Error(`Stockfish download failed (HTTP ${response.status}).`)
    const archive = join(tmp, name)
    await pipeline(response.body, createWriteStream(archive))
    if (await digest(archive) !== release.archiveHash) throw new Error('Stockfish archive checksum mismatch.')

    const member = `stockfish/${release.filename}`
    execFileSync('tar', ['-xf', name, member], { cwd: tmp })
    const binary = join(tmp, member)
    if (await digest(binary) !== release.engineHash) throw new Error('Stockfish executable checksum mismatch.')
    await copyFile(binary, destination, constants.COPYFILE_EXCL)
  } finally {
    await rm(tmp, { recursive: true, force: true })
  }
}

const release = releases[process.platform]
if (!release) throw new Error('Stockfish setup supports macOS and Windows.')
const destination = stockfishPath(join(import.meta.dirname, '..'))
try {
  if (await digest(destination) !== release.engineHash) {
    throw new Error(`Unexpected Stockfish build. Move ${destination} aside and run npm run setup:engine again.`)
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  await install(release, destination)
}
if (process.platform === 'darwin') await chmod(destination, 0o755)
console.log('Stockfish 19 verified.')
