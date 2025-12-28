"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Heart, Copy, Trash2, FileText } from "lucide-react"

interface GeneratedPrompt {
  id: string
  title?: string
  generatedPrompt: string
  isFavorite: boolean
  createdAt: string
  template?: {
    title: string
    category: {
      name: string
    }
  }
}

export default function MyPromptsPage() {
  const [prompts, setPrompts] = useState<GeneratedPrompt[]>([])
  const [filter, setFilter] = useState<"all" | "favorites">("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPrompts()
  }, [filter])

  const fetchPrompts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filter === "favorites") {
        params.append("isFavorite", "true")
      }

      const res = await fetch(`/api/prompts?${params.toString()}`)
      const data = await res.json()
      setPrompts(data)
    } catch (error) {
      console.error("Error fetching prompts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleFavorite = async (promptId: string) => {
    try {
      const res = await fetch(`/api/prompts/${promptId}/favorite`, {
        method: "POST",
      })
      const data = await res.json()
      fetchPrompts()
    } catch (error) {
      console.error("Error toggling favorite:", error)
    }
  }

  const handleDelete = async (promptId: string) => {
    if (!confirm("Are you sure you want to delete this prompt?")) return

    try {
      await fetch(`/api/prompts?id=${promptId}`, {
        method: "DELETE",
      })
      fetchPrompts()
    } catch (error) {
      console.error("Error deleting prompt:", error)
    }
  }

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    alert("Copied to clipboard!")
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Prompts</h1>
          <p className="text-muted-foreground mt-2">
            Manage your generated prompts
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
          >
            All
          </Button>
          <Button
            variant={filter === "favorites" ? "default" : "outline"}
            onClick={() => setFilter("favorites")}
          >
            Favorites
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : prompts.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p>No prompts found. Start generating prompts to see them here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {prompts.map((prompt) => (
            <Card key={prompt.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">
                      {prompt.title || prompt.template?.title || "Untitled Prompt"}
                    </CardTitle>
                    <CardDescription>
                      {prompt.template?.category.name} • {new Date(prompt.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleToggleFavorite(prompt.id)}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        prompt.isFavorite ? "fill-red-500 text-red-500" : ""
                      }`}
                    />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-md max-h-48 overflow-y-auto">
                    <p className="text-sm whitespace-pre-wrap">
                      {prompt.generatedPrompt.substring(0, 300)}
                      {prompt.generatedPrompt.length > 300 && "..."}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(prompt.generatedPrompt)}
                      className="flex-1"
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(prompt.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

