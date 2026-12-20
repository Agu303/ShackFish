import assert from 'node:assert/strict'
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkEngineFile, stockfishPath } from '../desktop/engine-files.cjs'

test('resolves the bundled executable relative to the app resources', () => {
  const resources = join('ShackFish.app', 'Contents', 'Resources')
  assert.equal(stockfishPath(resources, 'darwin'), join(resources, 'engine', 'stockfish'))
  assert.equal(stockfishPath('resources', 'win32'), join('resources', 'engine', 'stockfish.exe'))
})

test('the Mac picker accepts extensionless executables and Windows still requires .exe', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'shackfish engines '))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const mac = join(directory, 'UCI engine')
  const windows = join(directory, 'UCI engine.EXE')
  await writeFile(mac, '', { mode: 0o755 })
  await writeFile(windows, '')
  await checkEngineFile(mac, 'darwin')
  await checkEngineFile(windows, 'win32')
  await assert.rejects(checkEngineFile(mac, 'win32'), /\.exe/)
  await assert.rejects(checkEngineFile(windows, 'darwin'), /native engine/)
  await assert.rejects(checkEngineFile(directory, 'darwin'), /executable file/)
  if (process.platform !== 'win32') {
    await chmod(mac, 0o644)
    await assert.rejects(checkEngineFile(mac, 'darwin'), /execute permission/)
  }
})
