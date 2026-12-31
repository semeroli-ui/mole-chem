export interface Env {
  DB: D1Database
  SESSIONS: KVNamespace
  BUCKET: R2Bucket
  ASSETS: Fetcher
  ADMIN_USERNAME?: string
  ADMIN_PASSWORD?: string
}

export interface UserRow {
  id: number
  username: string
  email: string
  password_hash: string
  role: 'user' | 'admin'
  status: 'active' | 'disabled'
  agreed_terms: number
  agreed_at: string | null
  created_at: string
  last_login_at: string | null
}

export interface QuestionRow {
  id: number
  kp_id: number
  type: 'single' | 'multiple' | 'judge' | 'essay'
  stem: string
  options: string
  answer: string
  explanation: string
  difficulty: number
  source: string
  created_at: string
}

export interface KnowledgePointRow {
  id: number
  name: string
  chapter: string
  summary: string
  formula: string
  sort_order: number
  created_at: string
}

export type AppEnv = {
  Bindings: Env
  Variables: {
    user: UserRow
  }
}

export function publicUser(u: UserRow) {
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    role: u.role,
    status: u.status,
    agreedAt: u.agreed_at,
    createdAt: u.created_at,
    lastLoginAt: u.last_login_at,
  }
}
