import { prisma } from "@/lib/db/prisma"
import { PromptVariable } from "@/types"

export async function getTemplates(filters?: {
  categoryId?: string
  search?: string
  isActive?: boolean
}) {
  const where: any = {}

  if (filters?.categoryId) {
    where.categoryId = filters.categoryId
  }

  if (filters?.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ]
  }

  if (filters?.isActive !== undefined) {
    where.isActive = filters.isActive
  } else {
    where.isActive = true
  }

  return await prisma.promptTemplate.findMany({
    where,
    include: {
      category: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    },
    orderBy: {
      usageCount: 'desc'
    }
  })
}

export async function getTemplateById(id: string) {
  return await prisma.promptTemplate.findUnique({
    where: { id },
    include: {
      category: true,
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        }
      }
    }
  })
}

export async function parseTemplateVariables(template: string): Promise<PromptVariable[]> {
  const variableRegex = /{(\w+)}/g
  const matches = Array.from(template.matchAll(variableRegex))
  const uniqueVariables = Array.from(new Set(matches.map(m => m[1])))
  
  return uniqueVariables.map(name => ({
    name,
    label: name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, ' '),
    type: 'text',
    required: true,
    placeholder: `Enter ${name}`,
  }))
}

export async function fillTemplate(
  template: string,
  variables: Record<string, any>
): Promise<string> {
  let filledTemplate = template
  for (const [key, value] of Object.entries(variables)) {
    filledTemplate = filledTemplate.replace(
      new RegExp(`{${key}}`, 'g'),
      String(value)
    )
  }
  return filledTemplate
}

export async function incrementUsageCount(templateId: string) {
  await prisma.promptTemplate.update({
    where: { id: templateId },
    data: {
      usageCount: {
        increment: 1
      }
    }
  })
}

