import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth/auth"
import { generatePrompt } from "@/services/prompt.service"

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { templateId, inputData, useLLM = false } = body

    if (!templateId || !inputData) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const generatedPrompt = await generatePrompt(
      (session.user as any).id,
      templateId,
      inputData,
      useLLM
    )

    return NextResponse.json(generatedPrompt)
  } catch (error: any) {
    console.error('Error generating prompt:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate prompt' },
      { status: 500 }
    )
  }
}

