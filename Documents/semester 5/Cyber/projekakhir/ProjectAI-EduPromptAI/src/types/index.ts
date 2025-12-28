export interface PromptVariable {
  name: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'number'
  required: boolean
  placeholder?: string
  options?: string[]
  description?: string
}

export interface PromptTemplate {
  id: string
  categoryId: string
  title: string
  description?: string
  promptTemplate: string
  variables: PromptVariable[]
  exampleOutput?: string
  tags: string[]
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  estimatedTime?: number
  isFeatured: boolean
  isActive: boolean
  usageCount: number
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  icon?: string
  sortOrder: number
  isActive: boolean
}

export interface GeneratedPrompt {
  id: string
  userId: string
  templateId?: string
  inputData: Record<string, any>
  generatedPrompt: string
  title?: string
  isFavorite: boolean
  isArchived: boolean
  createdAt: Date
}

