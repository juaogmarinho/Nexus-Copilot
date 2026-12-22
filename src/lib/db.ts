const DB_NAME = 'nexus-local'
const DB_VERSION = 1
type StoreName = 'books' | 'animes' | 'mangas' | 'vehicles' | 'maintenance' | 'parts' | 'fuel' | 'expenses' | 'courses' | 'studySessions' | 'knowledgePages' | 'quickNotes' | 'tasks' | 'goals' | 'calendarEvents' | 'settings'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('animes')) db.createObjectStore('animes', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('mangas')) db.createObjectStore('mangas', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('vehicles')) db.createObjectStore('vehicles', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('maintenance')) db.createObjectStore('maintenance', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('parts')) db.createObjectStore('parts', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('fuel')) db.createObjectStore('fuel', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('expenses')) db.createObjectStore('expenses', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('courses')) db.createObjectStore('courses', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('studySessions')) db.createObjectStore('studySessions', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('knowledgePages')) db.createObjectStore('knowledgePages', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('quickNotes')) db.createObjectStore('quickNotes', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('tasks')) db.createObjectStore('tasks', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('goals')) db.createObjectStore('goals', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('calendarEvents')) db.createObjectStore('calendarEvents', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function getAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readonly')
    const request = transaction.objectStore(storeName).getAll()
    request.onsuccess = () => resolve(request.result as T[])
    request.onerror = () => reject(request.error)
  })
}

export async function put<T>(storeName: StoreName, value: T): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).put(value)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}

export async function remove(storeName: StoreName, key: string): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).delete(key)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}
