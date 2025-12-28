"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Search } from "lucide-react"

interface Category {
  id: string
  name: string
  slug: string
  description?: string
  icon?: string
}

interface Template {
  id: string
  title: string
  description?: string
  category: Category
  difficulty?: string
  estimatedTime?: number
  usageCount: number
}

export default function LibraryPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCategories()
    fetchTemplates()
  }, [])

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories")
      const data = await res.json()
      setCategories(data)
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }

  const fetchTemplates = async (categoryId?: string, searchTerm?: string) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (categoryId) params.append("categoryId", categoryId)
      if (searchTerm) params.append("search", searchTerm)
      params.append("isActive", "true")

      const res = await fetch(`/api/templates?${params.toString()}`)
      const data = await res.json()
      setTemplates(data)
    } catch (error) {
      console.error("Error fetching templates:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryClick = (categoryId: string) => {
    const newCategory = selectedCategory === categoryId ? null : categoryId
    setSelectedCategory(newCategory)
    fetchTemplates(newCategory || undefined, search || undefined)
  }

  const handleSearch = (value: string) => {
    setSearch(value)
    fetchTemplates(selectedCategory || undefined, value || undefined)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Template Library</h1>
        <p className="text-muted-foreground mt-2">
          Browse and discover educational prompt templates
        </p>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="flex gap-4">
        <div className="w-64 space-y-2">
          <h3 className="font-semibold">Categories</h3>
          <div className="space-y-1">
            <Button
              variant={selectedCategory === null ? "default" : "ghost"}
              className="w-full justify-start"
              onClick={() => handleCategoryClick("")}
            >
              All Categories
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => handleCategoryClick(category.id)}
              >
                {category.icon && <span className="mr-2">{category.icon}</span>}
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : templates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No templates found
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((template) => (
                <Card key={template.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{template.title}</CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {template.category.name}
                        </span>
                        {template.difficulty && (
                          <span className="px-2 py-1 bg-secondary rounded">
                            {template.difficulty}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {template.usageCount} uses
                        </span>
                        <Button asChild size="sm">
                          <Link href={`/generate?template=${template.id}`}>
                            Use Template
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

