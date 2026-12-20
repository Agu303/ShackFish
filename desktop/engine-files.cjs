const { constants } = require('node:fs')
const { access, stat } = require('node:fs/promises')
const { join } = require('node:path')

function stockfishPath(resources, platform = process.platform) {
  return join(resources, 'engine', platform === 'win32' ? 'stockfish.exe' : 'stockfish')
}

async function checkEngineFile(file, platform = process.platform) {
  if (!(await stat(file)).isFile()) throw new Error('Choose an engine executable file.')
  if (platform === 'win32') {
    if (!/\.exe$/i.test(file)) throw new Error('Choose a Windows .exe engine.')
    return
  }
  if (/\.exe$/i.test(file)) throw new Error('Choose a native engine for this computer.')
  try {
    await access(file, constants.X_OK)
  } catch {
    throw new Error('The selected engine needs execute permission.')
  }
}

module.exports = { stockfishPath, checkEngineFile }
