import mongoose from 'mongoose'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { services } from '../src/catalogue.ts'
import { limits } from '../src/enquiry.ts'

const schema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true, maxlength: limits.name },
    email: { type: String, required: true, maxlength: limits.email },
    phone: { type: String, maxlength: limits.phone },
    service: { type: String, required: true, enum: services.map((s) => s.slug) },
    message: { type: String, required: true, maxlength: limits.message },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false, bufferCommands: false },
)

export async function database({ uri, temporary = false } = {}) {
  let local
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server-core')
    const dbPath = resolve('.data/review')
    if (!temporary) await mkdir(dbPath, { recursive: true, mode: 0o700 })
    local = await MongoMemoryServer.create({
      binary: { version: '8.0.12', downloadDir: resolve('.data/bin') },
      instance: { ip: '127.0.0.1', storageEngine: 'wiredTiger', ...(!temporary && { dbPath }) },
    })
    uri = local.getUri(temporary ? 'kevalyn_test' : 'kevalyn_review')
  }
  const connection = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 5000 }).asPromise()
  const model = connection.model('Enquiry', schema)
  return {
    model,
    async save(key, fields) {
      try {
        await model.create({ _id: key, ...fields })
        return 'created'
      } catch (err) {
        if (err.code !== 11000) throw err
        // The first response may have been lost after MongoDB accepted the write.
        return (await model.exists({ _id: key, ...fields })) ? 'duplicate' : 'conflict'
      }
    },
    async close() {
      await connection.close()
      await local?.stop({ doCleanup: temporary, force: false })
    },
  }
}
