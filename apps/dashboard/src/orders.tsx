import { BuffetLink, useRemoteRoute } from "@buffet/core"
import { ArrowLeft } from "lucide-react"
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@buffet/shared-ui/ui"

/*
 * The dashboard's Orders pages: /dashboard/orders and /dashboard/orders/<id>.
 * Sample data, so the routes have something to show.
 */

type Order = {
  id: string
  customer: string
  date: string
  status: "Delivered" | "Shipped" | "Processing"
  items: { name: string; quantity: number; price: number }[]
}

export const orders: Order[] = [
  {
    id: "1046",
    customer: "Charlie Brown",
    date: "2026-12-12",
    status: "Processing",
    items: [
      { name: "Smart Watch", quantity: 1, price: 299.99 },
      { name: "Wireless Mouse", quantity: 1, price: 59.99 },
    ],
  },
  {
    id: "1045",
    customer: "Bob Johnson",
    date: "2026-12-11",
    status: "Shipped",
    items: [
      { name: "Laptop Backpack", quantity: 1, price: 49.99 },
      { name: "Desk Lamp", quantity: 1, price: 39.99 },
    ],
  },
  { id: "1044", customer: "John Doe", date: "2026-12-10", status: "Shipped", items: [{ name: "Mechanical Keyboard", quantity: 1, price: 159.99 }] },
  { id: "1043", customer: "Alice Williams", date: "2026-12-08", status: "Delivered", items: [{ name: "Wireless Headphones", quantity: 2, price: 129.99 }] },
  { id: "1042", customer: "Jane Smith", date: "2026-12-06", status: "Delivered", items: [{ name: "Desk Lamp", quantity: 3, price: 39.99 }] },
]

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" })
const total = (order: Order) => order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
const day = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })

function StatusBadge({ status }: { status: Order["status"] }) {
  return <Badge variant={status === "Delivered" ? "secondary" : status === "Shipped" ? "outline" : "default"}>{status}</Badge>
}

export function OrderList() {
  const { href } = useRemoteRoute()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders</CardTitle>
        <CardDescription>Each order has its own URL under /dashboard/orders.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="divide-y">
          {orders.map((order) => (
            <BuffetLink
              key={order.id}
              href={href(`/orders/${order.id}`)}
              className="flex items-center justify-between gap-4 py-3 rounded-md hover:bg-muted/50 px-2 -mx-2"
            >
              <div>
                <p className="font-medium">#{order.id}</p>
                <p className="text-sm text-muted-foreground">
                  {order.customer} · {day(order.date)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={order.status} />
                <span className="font-semibold tabular-nums">{money(total(order))}</span>
              </div>
            </BuffetLink>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function OrderDetail({ id }: { id: string }) {
  const { href } = useRemoteRoute()
  const order = orders.find((candidate) => candidate.id === id)
  if (!order) return <NotFound what={`Order #${id}`} />

  return (
    <Card>
      <CardHeader>
        <BuffetLink href={href("/orders")} className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
          All orders
        </BuffetLink>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>Order #{order.id}</CardTitle>
          <StatusBadge status={order.status} />
        </div>
        <CardDescription>
          {order.customer} · {day(order.date)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {order.items.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-4 text-sm">
              <span>
                {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
              </span>
              <span className="tabular-nums">{money(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 border-t pt-2 text-sm font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{money(total(order))}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/** Shown for a path under /dashboard that the dashboard doesn't have. */
export function NotFound({ what }: { what: string }) {
  const { href } = useRemoteRoute()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{what} doesn't exist</CardTitle>
        <CardDescription>The link may be old, or the address may have a typo.</CardDescription>
      </CardHeader>
      <CardContent>
        <BuffetLink href={href("/")} className="text-sm font-medium text-primary hover:underline">
          Back to the dashboard
        </BuffetLink>
      </CardContent>
    </Card>
  )
}
