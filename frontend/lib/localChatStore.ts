export interface LocalChatMessage {
  id: string
  agentId: string
  prompt: string
  reply: string
  createdAt: string
}

const DB_NAME = "growthai_local_store"
const STORE_NAME = "chat_history"
const DB_VERSION = 1

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveLocalChat(message: LocalChatMessage): Promise<void> {
  if (typeof indexedDB === "undefined") return
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    tx.objectStore(STORE_NAME).put(message)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function loadLocalChats(limit = 30): Promise<LocalChatMessage[]> {
  if (typeof indexedDB === "undefined") return []
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const req = tx.objectStore(STORE_NAME).getAll()
    req.onsuccess = () => {
      const items = (req.result as LocalChatMessage[]) || []
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      resolve(items.slice(0, limit))
    }
    req.onerror = () => reject(req.error)
  })
}

export async function clearLocalChats(): Promise<void> {
  if (typeof indexedDB === "undefined") return
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    tx.objectStore(STORE_NAME).clear()
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}
