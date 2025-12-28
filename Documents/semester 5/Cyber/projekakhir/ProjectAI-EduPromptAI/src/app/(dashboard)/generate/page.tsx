"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Sparkles, Copy, Check, Save } from "lucide-react"

interface PromptVariable {
  name: string
  label: string
  type: string
  required: boolean
  placeholder?: string
}

interface Template {
  id: string
  title: string
  description?: string
  promptTemplate: string
  variables: PromptVariable[]
  category: {
    name: string
  }
}

export default function GeneratePage() {
  const searchParams = useSearchParams()
  const templateId = searchParams.get("template")

  const [template, setTemplate] = useState<Template | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [generatedPrompt, setGeneratedPrompt] = useState("")
  const [preview, setPreview] = useState("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [useLLM, setUseLLM] = useState(false)

  useEffect(() => {
    if (templateId) {
      fetchTemplate(templateId)
    }
  }, [templateId])

  useEffect(() => {
    if (template) {
      generatePreview()
    }
  }, [formData, template])

  const fetchTemplate = async (id: string) => {
    try {
      const res = await fetch(`/api/templates/${id}`)
      const data = await res.json()
      setTemplate(data)
      
      // Parse variables from JSON string if needed
      if (typeof data.variables === 'string') {
        data.variables = JSON.parse(data.variables)
      }
      
      // Initialize form data
      const initialData: Record<string, string> = {}
      data.variables.forEach((v: PromptVariable) => {
        initialData[v.name] = ""
      })
      setFormData(initialData)
    } catch (error) {
      console.error("Error fetching template:", error)
    }
  }

  const generatePreview = () => {
    if (!template) return

    let previewText = template.promptTemplate
    for (const [key, value] of Object.entries(formData)) {
      previewText = previewText.replace(
        new RegExp(`{${key}}`, 'g'),
        value || `{${key}}`
      )
    }
    setPreview(previewText)
  }

  const handleGenerate = async () => {
    if (!template) return

    setLoading(true)
    try {
      const res = await fetch("/api/prompts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: template.id,
          inputData: formData,
          useLLM,
        }),
      })

      const data = await res.json()
      setGeneratedPrompt(data.generatedPrompt || preview)
    } catch (error) {
      console.error("Error generating prompt:", error)
      setGeneratedPrompt(preview)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    const textToCopy = generatedPrompt || preview
    await navigator.clipboard.writeText(textToCopy)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSave = async () => {
    // Save functionality would be implemented here
    alert("Prompt saved!")
  }

  if (!template) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Generate Prompt</h1>
          <p className="text-muted-foreground mt-2">
            Select a template from the library to get started
          </p>
        </div>
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No template selected. <a href="/library" className="text-primary underline">Browse templates</a>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Generate Prompt</h1>
        <p className="text-muted-foreground mt-2">
          Fill in the template variables and generate your prompt
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{template.title}</CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {template.variables.map((variable) => (
                <div key={variable.name} className="space-y-2">
                  <Label htmlFor={variable.name}>
                    {variable.label}
                    {variable.required && <span className="text-red-500">*</span>}
                  </Label>
                  {variable.type === "textarea" ? (
                    <Textarea
                      id={variable.name}
                      placeholder={variable.placeholder}
                      value={formData[variable.name] || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, [variable.name]: e.target.value })
                      }
                      rows={4}
                    />
                  ) : (
                    <Input
                      id={variable.name}
                      type={variable.type === "number" ? "number" : "text"}
                      placeholder={variable.placeholder}
                      value={formData[variable.name] || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, [variable.name]: e.target.value })
                      }
                    />
                  )}
                </div>
              ))}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="useLLM"
                  checked={useLLM}
                  onChange={(e) => setUseLLM(e.target.checked)}
                />
                <Label htmlFor="useLLM">Enhance with AI (OpenAI)</Label>
              </div>
              <Button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {loading ? "Generating..." : "Generate Prompt"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>Real-time preview of your prompt</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="min-h-[200px] p-4 bg-muted rounded-md whitespace-pre-wrap">
                  {preview || "Fill in the form to see preview"}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleCopy}
                    className="flex-1"
                  >
                    {copied ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={handleSave}>
                    <Save className="mr-2 h-4 w-4" />
                    Save
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {generatedPrompt && (
            <Card>
              <CardHeader>
                <CardTitle>Generated Prompt</CardTitle>
                <CardDescription>Your final generated prompt</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="min-h-[200px] p-4 bg-muted rounded-md whitespace-pre-wrap">
                  {generatedPrompt}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

