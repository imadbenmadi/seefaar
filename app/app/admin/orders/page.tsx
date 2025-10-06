"use client"

import { useState, useEffect, useMemo } from "react"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
  DialogDescription
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency, translateOrderStatus, getOrderStatusColor, translateCommissionStatus, getCommissionStatusColor, ORDER_STATUSES } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download } from "lucide-react"
import { useStore } from "@/components/providers/StoreContext"

interface Order {
  id: string
  userId: string | null
  user: {
    name: string
    email: string
  } | null
  guestName: string | null
  guestEmail: string | null
  guestPhone: string | null
  status: typeof ORDER_STATUSES[number]
  totalAmount: number
  shippingAddress: string
  createdAt: string
  statusUpdateDescription?: string
  confirmedBy?: {
    id: string
    name: string
    email: string
    role: string
  }
  items: {
    id: string
    product: {
      id: string
      name: string
      price: number
      image: string
    }
    quantity: number
    price: number
    commission: number
    commissionPercentage: number
    commissionStatus: string
  }[]
}

type SelectedOrder = Order | null;

export default function OrdersAndCommissionsPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const { store: currentStore, isStoreAdmin } = useStore();

  const [selectedUser, setSelectedUser] = useState<string>("all")
  const [selectedOrder, setSelectedOrder] = useState<SelectedOrder>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [renderKey, setRenderKey] = useState(Date.now());
  const [statusUpdateData, setStatusUpdateData] = useState({
    orderId: "",
    newStatus: "",
    description: ""
  });
  const [activeTab, setActiveTab] = useState("overview");

  // Helper function to calculate total commission from order items
  const calculateTotalCommission = (order: Order): number => {
    return order.items.reduce((total, item) => total + (item.commission || 0), 0);
  };

  useEffect(() => {
    if (!isStoreAdmin || (isStoreAdmin && currentStore)) {
      fetchOrders()
    }
  }, [currentStore, isStoreAdmin])

  const fetchOrders = async () => {
    try {
      const url = isStoreAdmin && currentStore 
        ? `/api/admin/orders?storeId=${currentStore.id}`
        : "/api/admin/orders"
      const response = await fetch(url, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        }
      })
      const data = await response.json()
      if (!response.ok) {
        const errorDetails = data.details || data.error || "فشل في جلب الطلبات";
        throw new Error(errorDetails);
      }
      console.log("Fetched orders:", data.length, "orders")
      console.log("Orders statuses:", data.map((o: any) => `${o.id.slice(-8)}: ${o.status}`))
      setOrders(data)
    } catch (error) {
      console.error("Error fetching orders:", error)
      toast.error(error instanceof Error ? error.message : "فشل في جلب الطلبات")
    }
  }

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    console.log("Status change requested:", { orderId: orderId.slice(-8), newStatus })
    setStatusUpdateData({
      orderId,
      newStatus,
      description: ""
    });
    setIsStatusModalOpen(true);
  }

  const confirmStatusUpdate = async () => {
    try {
      console.log("Updating order status:", {
        orderId: statusUpdateData.orderId,
        newStatus: statusUpdateData.newStatus,
        description: statusUpdateData.description
      })

      const response = await fetch(`/api/admin/orders/${statusUpdateData.orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          status: statusUpdateData.newStatus,
          description: statusUpdateData.description
        }),
      })

      const responseData = await response.json()
      console.log("Update response:", responseData)

      if (!response.ok) {
        throw new Error(responseData.error || "Failed to update order status")
      }

      toast.success(`تم تحديث حالة الطلب إلى ${responseData.status}`)
      setIsStatusModalOpen(false)
      setStatusUpdateData({ orderId: "", newStatus: "", description: "" })
      
      setOrders(prevOrders => {
        const updated = prevOrders.map(order => 
          order.id === statusUpdateData.orderId 
            ? { 
                ...order, 
                status: responseData.status,
                statusUpdateDescription: responseData.statusUpdateDescription,
                confirmedBy: responseData.confirmedBy,
                updatedAt: responseData.updatedAt || new Date().toISOString()
              }
            : order
        )
        console.log("Local state updated. New statuses:", updated.map((o: any) => `${o.id.slice(-8)}: ${o.status}`))
        return updated
      })
      
      setRenderKey(Date.now())
    } catch (error) {
      console.error("Error updating order status:", error)
      toast.error(error instanceof Error ? error.message : "فشل في تحديث حالة الطلب")
    }
  }



  // Removed local status color functions - using imports from utils now

  const handleExport = async () => {
    try {
      const response = await fetch("/api/admin/orders/export");
      if (!response.ok) {
        throw new Error("Failed to export orders");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `orders_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("تم تصدير الطلبات بنجاح!");
    } catch (error) {
      console.error("Error exporting orders:", error);
      toast.error("فشل في تصدير الطلبات");
    }
  };

  const handleViewDetails = (orderId: string) => {
    const orderToShow = orders.find(order => order.id === orderId);
    if (orderToShow) {
      setSelectedOrder(orderToShow);
      setIsModalOpen(true);
    }
  };



  // Get unique users for filter dropdown
  const uniqueUsers = useMemo(() => {
    const users = new Set<string>();
    orders.forEach(order => {
      if (order.user) {
        users.add(order.user.email);
      } else if (order.guestEmail) {
        users.add(order.guestEmail);
      }
    });
    return Array.from(users).sort();
  }, [orders]);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    const getOrdersByStatus = (status: string) => {
      return orders.filter(order => order.status === status).length;
    };

    return {
      totalOrders,
      totalRevenue,
      pendingOrders: getOrdersByStatus("PENDING"),
      processingOrders: getOrdersByStatus("PROCESSING"),
      shippedOrders: getOrdersByStatus("SHIPPED"),
      deliveredOrders: getOrdersByStatus("DELIVERED"),
      cancelledOrders: getOrdersByStatus("CANCELLED")
    };
  }, [orders]);

  const filteredOrders = useMemo(() => { 
    return orders
      .filter(order => {
        // Filter by order status
        const orderStatusMatch = selectedStatus === "all" || order.status === selectedStatus;
        
        // Filter by user
        const userMatch = selectedUser === "all" || 
          (order.user && order.user.email === selectedUser) ||
          (order.guestEmail === selectedUser);
        
        return orderStatusMatch && userMatch;
      });
  }, [orders, selectedStatus, selectedUser]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">الطلبات</h1>
        <div className="flex gap-2">
          <Button 
            onClick={handleExport}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            تصدير إكسل
          </Button>
          <Button 
            onClick={() => {
              console.log("Manual refresh clicked - current orders count:", orders.length)
              fetchOrders()
            }}
            variant="outline"
          >
            تحديث
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">الملخص</TabsTrigger>
          <TabsTrigger value="management">الطلبات</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>إجمالي الطلبات</CardDescription>
                <CardTitle className="text-2xl">{stats.totalOrders}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>إجمالي الإيرادات</CardDescription>
                <CardTitle className="text-2xl">{formatCurrency(stats.totalRevenue)}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Order Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>توزيع حالات الطلبات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{stats.pendingOrders}</div>
                  <div className="text-sm text-gray-500">قيد المراجعة</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.processingOrders}</div>
                  <div className="text-sm text-gray-500">قيد المعالجة</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.shippedOrders}</div>
                  <div className="text-sm text-gray-500">مسلم</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.deliveredOrders}</div>
                  <div className="text-sm text-gray-500">مسلم</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{stats.cancelledOrders}</div>
                  <div className="text-sm text-gray-500">ملغي</div>
                </div>
              </div>
            </CardContent>
          </Card>



        </TabsContent>
        <TabsContent value="management" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">إدارة الطلبات</h2>
            <div className="flex gap-2">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="تصفية حسب حالة الطلب" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع حالات الطلبات</SelectItem>
                  {ORDER_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {translateOrderStatus(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger className="w-[250px]">
                  <SelectValue placeholder="تصفية حسب العميل" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع العملاء</SelectItem>
                  {uniqueUsers.map((userEmail) => (
                    <SelectItem key={userEmail} value={userEmail}>
                      {userEmail}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>العميل</TableHead>
                  <TableHead>المنتجات</TableHead>
                  <TableHead>إجمالي الطلب</TableHead>
                  <TableHead>حالة الطلب</TableHead>
                  <TableHead>التأكيد</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div>
                        {order.user ? (
                          <>
                            <div className="font-medium">{order.user.name}</div>
                            <div className="text-sm text-gray-500">{order.user.email}</div>
                          </>
                        ) : (
                          <>
                            <div className="font-medium">{order.guestName}</div>
                            <div className="text-sm text-gray-500">{order.guestEmail}</div>
                            <div className="text-xs text-gray-400">{order.guestPhone}</div>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2 max-h-40 overflow-auto pr-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="border rounded-md p-2 bg-gray-50">
                            <div className="flex items-center gap-2">
                              <img 
                                src={item.product.image || "/placeholder.svg"} 
                                alt={item.product.name}
                                className="w-8 h-8 object-cover rounded"
                              />
                              <div className="flex-grow">
                                <div className="text-sm font-medium">{item.product.name}</div>
                                <div className="text-xs text-gray-500">
                                  {item.quantity} × {formatCurrency(item.price)}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-lg">{formatCurrency(order.totalAmount)}</TableCell>
                    <TableCell>
                      <Select
                        key={`${order.id}-${order.status}-${renderKey}`}
                        value={order.status}
                        onValueChange={(value) => handleStatusChange(order.id, value)}
                      >
                        <SelectTrigger className="w-[140px]">
                          <Badge className={getOrderStatusColor(order.status)}>
                            {translateOrderStatus(order.status)}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                              {translateOrderStatus(status)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>

                    <TableCell>
                      {order.confirmedBy ? (
                        <div>
                          <div className="font-medium text-sm">{order.confirmedBy.name}</div>
                          <div className="text-xs text-gray-500">{order.confirmedBy.email}</div>
                          {order.statusUpdateDescription && (
                            <div className="font-medium bg-blue-500 text-white p-1 rounded-md text-xs mt-1">
                              ملاحظة : {order.statusUpdateDescription}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">لم يتم التأكيد بعد</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(order.createdAt).toLocaleDateString()}</div>
                    </TableCell>
                    <TableCell>
                      <Button variant="secondary" size="sm" onClick={() => handleViewDetails(order.id)}>
                        كل التفاصيل
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Status Update Modal */}
      <Dialog open={isStatusModalOpen} onOpenChange={setIsStatusModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تحديث حالة الطلب</DialogTitle>
            <DialogDescription>
              يرجى تقديم وصف لهذا التحديث.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>الحالة الجديدة</Label>
              <Select
                value={statusUpdateData.newStatus}
                onValueChange={(value: string) => setStatusUpdateData(prev => ({ ...prev, newStatus: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {translateOrderStatus(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>الوصف</Label>
              <Textarea
                value={statusUpdateData.description}
                onChange={(e) => setStatusUpdateData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="أدخل وصف لهذا التحديث..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsStatusModalOpen(false)}>
              الإلغاء
            </Button>
            <Button onClick={confirmStatusUpdate}>
              تحديث الحالة
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Order Details Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>تفاصيل الطلب</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              {/* Customer Info */}
              <div className="grid grid-cols-4 items-center gap-4">
                <span className="font-semibold col-span-1">العميل :</span>
                <div className="col-span-3">
                  {selectedOrder.user ? (
                    <>
                      <div>{selectedOrder.user.name}</div>
                      <div className="text-sm text-gray-500">{selectedOrder.user.email}</div>
                    </>
                  ) : (
                    <>
                      <div>{selectedOrder.guestName} ({selectedOrder.guestEmail})</div>
                      <div className="text-sm text-gray-500">الهاتف: {selectedOrder.guestPhone}</div>
                    </>
                  )}
                </div>
              </div>
              {/* Shipping Address */}
              <div className="grid grid-cols-4 items-center gap-4">
                <span className="font-semibold col-span-1">الشحن :</span>
                <div className="col-span-3">{selectedOrder.shippingAddress}</div>
              </div>
              {/* Status */}
              <div className="grid grid-cols-4 items-center gap-4">
                <span className="font-semibold col-span-1">الحالة :</span>
                <div className="col-span-3">
                  <Badge className={getOrderStatusColor(selectedOrder.status)}>{translateOrderStatus(selectedOrder.status)}</Badge>
                </div>
              </div>
              {/* Items */}
              <div className="grid grid-cols-4 items-start gap-4">
                <span className="font-semibold col-span-1 pt-1">المنتجات :</span>
                <div className="col-span-3 border rounded-md p-2 max-h-48 overflow-y-auto">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 py-2 border-b last:border-b-0">
                      <img 
                        src={item.product.image || "/placeholder.svg"} 
                        alt={item.product.name}
                        className="w-10 h-10 object-cover rounded"
                      />
                      <div className="flex-grow">
                        <div className="text-sm font-medium">{item.product.name}</div>
                        <div className="text-xs text-gray-500">
                          {item.quantity} x {item.price.toLocaleString()} DZD
                        </div>
                        <div className="text-xs text-blue-600">
                          Commission: {(item.commission || 0).toLocaleString()} DZD ({item.commissionPercentage || 0}%)
                        </div>
                        <div className="text-xs">
                          <Badge className={getCommissionStatusColor(item.commissionStatus || 'PENDING')} style={{ fontSize: '10px', padding: '2px 6px' }}>
                            {translateCommissionStatus(item.commissionStatus || 'PENDING')}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-sm font-semibold">
                        {(item.quantity * item.price).toLocaleString()} DZD
                      </div>
                    </div>
                  ))}
                </div>
              </div>
               {/* Total Amount */}
               <div className="grid grid-cols-4 items-center gap-4">
                <span className="font-semibold col-span-1">المجموع :</span>
                <div className="col-span-3 text-lg font-bold">
                  {selectedOrder.totalAmount.toLocaleString()} DZD
                </div>
              </div>

              {/* Total Commission */}
              <div className="grid grid-cols-4 items-center gap-4">
                <span className="font-semibold col-span-1">العمولة :</span>
                <div className="col-span-3 text-md font-semibold text-blue-600">
                  {calculateTotalCommission(selectedOrder).toLocaleString()} DZD
                </div>
              </div>

              {/* Confirmateur Details */}
              {selectedOrder.confirmedBy && (
                <div className="grid grid-cols-4 items-start gap-4 mt-4 pt-4 border-t">
                  <span className="font-semibold col-span-1">تم تحديث الحالة بواسطة :</span>
                  <div className="col-span-3">
                    <div className="font-medium">{selectedOrder.confirmedBy.name}</div>
                    <div className="text-sm text-gray-500">{selectedOrder.confirmedBy.email}</div>
                      <div className="text-sm text-gray-500">الدور: {selectedOrder.confirmedBy.role}</div>
                    {selectedOrder.statusUpdateDescription && (
                      <div className="mt-2 p-2 bg-blue-500 rounded-md text-sm text-white">
                        <span className="font-medium p-1 rounded-md">ملاحظة :</span> {selectedOrder.statusUpdateDescription}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
} 