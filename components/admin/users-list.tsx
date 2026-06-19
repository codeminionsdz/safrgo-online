"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, MoreVertical, Trash2, Users, User, Mail, Loader2 } from "@/components/icons"
import { deleteUser } from "@/lib/actions/admin"
import type { Profile } from "@/lib/database.types"

interface AdminUsersProps {
  users: (Profile & { agencyName?: string | null })[]
}

const roleLabels: Record<Profile["role"], string> = {
  admin: "مسؤول",
  traveler: "مسافر",
  agency: "وكالة",
}

export function AdminUsers({ users }: AdminUsersProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.agencyName?.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    return matchesSearch && matchesRole
  })

  const handleDeleteUser = async (userId: string, name: string) => {
    if (!confirm(`هل تريد حذف المستخدم "${name}" نهائياً؟`)) return
    setLoadingId(userId)
    const result = await deleteUser(userId)
    setLoadingId(null)

    if (result.success) {
      router.refresh()
    } else {
      alert(result.error || "فشل في حذف المستخدم")
    }
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">المستخدمون</h1>
        <p className="text-muted-foreground">عرض وإدارة كافة حسابات المستخدمين</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="البحث عن المستخدمين..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-12"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="تصفية حسب الدور" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الأدوار</SelectItem>
            <SelectItem value="traveler">مسافر</SelectItem>
            <SelectItem value="agency">وكالة</SelectItem>
            <SelectItem value="admin">مسؤول</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="border-0 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="text-right p-4 text-sm font-medium text-muted-foreground">المستخدم</th>
                  <th className="text-right p-4 text-sm font-medium text-muted-foreground">البريد الإلكتروني</th>
                  <th className="text-right p-4 text-sm font-medium text-muted-foreground">الدور</th>
                  <th className="text-right p-4 text-sm font-medium text-muted-foreground">حالة الوكالة</th>
                  <th className="text-left p-4 text-sm font-medium text-muted-foreground">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-border hover:bg-secondary/30">
                    <td className="p-4">
                      <div className="flex flex-col gap-1 text-sm">
                        <span className="font-medium text-foreground">{user.name}</span>
                        <span className="text-muted-foreground text-xs">انضم {new Date(user.created_at).toLocaleDateString("ar-SA")}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">{user.email}</td>
                    <td className="p-4">
                      <Badge variant="secondary">{roleLabels[user.role]}</Badge>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {user.role === "agency" ? user.agencyName || "غير مرتبط" : "-"}
                    </td>
                    <td className="p-4 text-left">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" disabled={loadingId === user.id}>
                            {loadingId === user.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <MoreVertical className="w-4 h-4" />
                            )}
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <a href={`mailto:${user.email}`}>
                              <Mail className="w-4 h-4 mr-2" />
                              إرسال بريد
                            </a>
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteUser(user.id, user.name)}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            حذف الحساب
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredUsers.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">لا يوجد مستخدمون مطابقون للبحث</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
