import { prisma } from "@/lib/db/prisma"
import { generatePromptWithLLM } from "./llm.service"
import { fillTemplate } from "./template.service"
import { incrementUsageCount } from "./template.service"

export async function generatePrompt(
  userId: string,
  templateId: string,
  inputData: Record<string, any>,
  useLLM: boolean = false
) {
  const template = await prisma.promptTemplate.findUnique({
    where: { id: templateId }
  })

  if (!template) {
    throw new Error('Template not found')
  }

  let generatedPrompt: string

  if (useLLM) {
    // Use LLM to enhance the prompt
    generatedPrompt = await generatePromptWithLLM({
      template: template.promptTemplate,
      variables: inputData
    })
  } else {
    // Simple template replacement
    generatedPrompt = await fillTemplate(template.promptTemplate, inputData)
  }

  // Save generated prompt
  const savedPrompt = await prisma.generatedPrompt.create({
    data: {
      userId,
      templateId,
      inputData: JSON.stringify(inputData),
      generatedPrompt,
      title: template.title,
    }
  })

  // Increment usage count
  await incrementUsageCount(templateId)

  return savedPrompt
}

export async function getGeneratedPrompts(userId: string, filters?: {
  isFavorite?: boolean
  isArchived?: boolean
}) {
  const where: any = { userId }

  if (filters?.isFavorite !== undefined) {
    where.isFavorite = filters.isFavorite
  }

  if (filters?.isArchived !== undefined) {
    where.isArchived = filters.isArchived
  }

  return await prisma.generatedPrompt.findMany({
    where,
    include: {
      template: {
        include: {
          category: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })
}

export async function toggleFavorite(promptId: string, userId: string) {
  const prompt = await prisma.generatedPrompt.findUnique({
    where: { id: promptId }
  })

  if (!prompt || prompt.userId !== userId) {
    throw new Error('Prompt not found')
  }

  return await prisma.generatedPrompt.update({
    where: { id: promptId },
    data: {
      isFavorite: !prompt.isFavorite
    }
  })
}

export async function deleteGeneratedPrompt(promptId: string, userId: string) {
  const prompt = await prisma.generatedPrompt.findUnique({
    where: { id: promptId }
  })

  if (!prompt || prompt.userId !== userId) {
    throw new Error('Prompt not found')
  }

  await prisma.generatedPrompt.delete({
    where: { id: promptId }
  })
}

