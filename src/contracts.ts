type Product = [name: string, price: number, aliases: string]
type Line = { p: number; c: number; q: number }
type Entry = { msg?: string; reply: string; manual?: boolean; intent?: string }
type Draft = {
  name: string
  log: Entry[]
  p: number | null
  c: number | null
  q: number | null
  status: 'draft' | 'approved' | 'cancelled'
  review: boolean
  more?: Line[]
  address?: string
  phone?: string
  fee?: number
  discount?: number
  finalTotal?: number
}
type Item = { p: number; product: string; color: string; qty: number; price: number }
type Receipt = Item & {
  id: number
  thread: number
  name: string
  items: Item[]
  address: string
  phone: string
  fee: number
  discount: number
  paid: number
  total: number
  created: string
  stage: number
  voided?: boolean
  history?: { event: string; paid?: number; stage?: number; time: string }[]
}
type Role = 'owner' | 'seller' | 'viewer'
type Lesson = Line & { i: number; phrase: string }
type Shop = {
  rev: number
  stock: number[]
  threads: Draft[]
  orders: Receipt[]
  extra?: Product[]
  prices?: Record<number, number>
  labels?: Lesson[]
  role?: Role
  user?: string
}
type Action = { i?: number } & (
  | { type: 'new'; name: string }
  | { type: 'stock'; p: number; n: number }
  | { type: 'product'; name: string; alias: string; price: number; n: number }
  | { type: 'price'; p: number; price: number }
  | { type: 'ship' | 'void'; id: number }
  | { type: 'payment'; id: number; paid: number }
  | { i: number; type: 'teach' | 'withdraw' | 'cancel' | 'approve' }
  | {
      i: number
      type: 'details'
      fee: number
      discount: number
      address?: string
      phone?: string
      name?: string
    }
  | { i: number; type: 'message'; msg: string }
  | ({ i: number; type: 'edit' | 'addLine' } & Line)
  | { i: number; type: 'removeLine'; index: number }
)
type Interpretation = Partial<Line> & {
  intent?: string
  error?: string
  cancel?: boolean
  query?: boolean
}
type AuditRecord = { rev: number; actor: string; action: string; target: string; created: string }
type Session = { user: string; role: Role; expires: number }
type Account = { password: string; role: Role }
type FormValues = Record<string, string | number>
declare const require: { (name: string): any; main: unknown }
declare const module: { exports: unknown }
declare const __dirname: string
declare const process: { env: Record<string, string | undefined>; argv: string[] }
declare const Buffer: { byteLength(data: string): number }
