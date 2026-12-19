/*
  Turns the drop password into a fingerprint for VITE_DROP_PASSWORD_HASH.

    npm run hash-password

  The password is typed out of sight and never saved. Paste the printed line
  into .env.local (and into your host's environment settings).

  Keep the format in step with src/utils/passwordHash.ts:
  scheme:iterations:salt:hash (salt and hash in hex; ":" because Vite treats "$" in .env files as a variable).
*/
import { pbkdf2Sync, randomBytes } from 'node:crypto'

const SCHEME = 'pbkdf2-sha256'
const ITERATIONS = 200_000
const SALT_BYTES = 16
const KEY_BYTES = 32
const MIN_LENGTH = 12

/** Reads one line without showing what is typed. */
function readHidden(prompt) {
  return new Promise((resolve) => {
    const stdin = process.stdin
    process.stdout.write(prompt)
    stdin.setRawMode(true)
    stdin.setEncoding('utf8')
    stdin.resume()
    let value = ''
    const finish = () => {
      stdin.off('data', onData)
      stdin.setRawMode(false)
      stdin.pause()
      process.stdout.write('\n')
      resolve(value)
    }
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') return finish()
        if (ch === '\u0003') {
          // Ctrl+C
          stdin.setRawMode(false)
          process.stdout.write('\n')
          process.exit(130)
        }
        if (ch === '\u007f' || ch === '\b') value = value.slice(0, -1)
        else value += ch
      }
    }
    stdin.on('data', onData)
  })
}

/** When the password is piped in instead of typed: the first line. */
function readPiped() {
  return new Promise((resolve) => {
    let data = ''
    process.stdin.setEncoding('utf8')
    process.stdin.on('data', (chunk) => (data += chunk))
    process.stdin.on('end', () => resolve(data.split(/\r?\n/)[0] ?? ''))
  })
}

async function main() {
  let password
  if (process.stdin.isTTY) {
    password = await readHidden('New drop password: ')
    const again = await readHidden('Type it again: ')
    if (password !== again) {
      console.error('The two passwords do not match. Nothing was changed.')
      process.exit(1)
    }
  } else {
    password = await readPiped()
  }

  if (password.length < MIN_LENGTH) {
    console.error(`Use at least ${MIN_LENGTH} characters, for example three or four random words.`)
    process.exit(1)
  }

  const salt = randomBytes(SALT_BYTES)
  const hash = pbkdf2Sync(password, salt, ITERATIONS, KEY_BYTES, 'sha256')
  console.log('\nPaste this line into .env.local:\n')
  console.log(`VITE_DROP_PASSWORD_HASH=${SCHEME}:${ITERATIONS}:${salt.toString('hex')}:${hash.toString('hex')}\n`)
}

main()
