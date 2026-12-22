export type Theme = 'dark' | 'light'

export interface Book {
  id: string
  title: string
  author: string
  pages: number
  pagesRead: number
  status: 'Quero ler' | 'Lendo' | 'Pausado' | 'Concluído' | 'Abandonado'
  rating: number
  genre: string
  createdAt: string
}

export interface Profile {
  name: string
  theme: Theme
}

export interface Anime {
  id: string
  name: string
  cover?: string
  genres: string
  status: 'Planejo assistir' | 'Assistindo' | 'Em espera' | 'Concluído' | 'Abandonado'
  episodesWatched: number
  totalEpisodes: number
  rating: number
  platform: string
  createdAt: string
}

export interface Manga {
  id: string
  name: string
  author: string
  cover?: string
  genres: string
  status: 'Planejo ler' | 'Lendo' | 'Em pausa' | 'Concluído' | 'Abandonado'
  chaptersRead: number
  totalChapters: number
  volumesOwned: number
  totalVolumes: number
  rating: number
  createdAt: string
}

export interface Vehicle {
  id: string
  manufacturer: string
  model: string
  year: number
  nickname: string
  currentMileage: number
  acquisitionDate: string
  acquisitionValue: number
  photo?: string
  observations: string
  createdAt: string
}

export interface Maintenance {
  id: string
  vehicleId: string
  type: string
  date: string
  mileage: number
  description: string
  workshop: string
  laborCost: number
  partsCost: number
  totalCost: number
  nextMaintenance: string
  observations: string
  createdAt: string
}

export interface Part {
  id: string
  vehicleId: string
  name: string
  manufacturer: string
  code: string
  category: string
  price: number
  purchaseDate: string
  store: string
  warranty: string
  status: 'Desejada' | 'Comprada' | 'Em estoque' | 'Instalada' | 'Substituída'
  createdAt: string
}

export interface FuelFill {
  id: string
  vehicleId: string
  date: string
  mileage: number
  liters: number
  pricePerLiter: number
  totalValue: number
  fuelType: string
  station: string
  fullTank: boolean
  createdAt: string
}

export interface MotorcycleExpense {
  id: string
  vehicleId: string
  category: 'Abastecimento' | 'Manutenção' | 'Peça' | 'Acessório' | 'Seguro' | 'Documentação' | 'Outro'
  date: string
  description: string
  value: number
  createdAt: string
}

export interface Course {
  id: string
  name: string
  platform: string
  instructor: string
  area: string
  workload: number
  progress: number
  status: 'Planejado' | 'Em andamento' | 'Concluído' | 'Pausado'
  startDate: string
  conclusionDate: string
  link: string
  notes: string
  createdAt: string
}

export interface StudySession {
  id: string
  courseId: string
  date: string
  durationMinutes: number
  topic: string
  createdAt: string
}

export interface KnowledgePage {
  id: string
  title: string
  content: string
  tags: string
  parentId?: string
  createdAt: string
  updatedAt: string
}

export interface QuickNote {
  id: string
  title: string
  content: string
  tags: string
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  priority: 'Baixa' | 'Média' | 'Alta' | 'Urgente'
  status: 'Pendente' | 'Em andamento' | 'Concluída'
  dueDate: string
  tags: string
  module: string
  recurrence: string
  createdAt: string
  completedAt?: string
}

export interface Goal {
  id: string
  title: string
  area: string
  period: 'Diária' | 'Semanal' | 'Mensal' | 'Anual'
  target: number
  progress: number
  unit: string
  dueDate: string
  createdAt: string
}

export interface CalendarEvent {
  id: string
  title: string
  date: string
  time: string
  category: 'Estudos' | 'Leitura' | 'Manutenção' | 'Tarefa' | 'Meta' | 'Personalizado'
  description: string
  createdAt: string
}
