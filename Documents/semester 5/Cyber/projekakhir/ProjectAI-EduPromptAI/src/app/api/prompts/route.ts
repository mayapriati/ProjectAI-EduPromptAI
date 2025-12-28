import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth/auth"
import { getGeneratedPrompts, deleteGeneratedPrompt } from "@/services/prompt.service"

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const isFavorite = searchParams.get('isFavorite') === 'true' ? true : undefined
    const isArchived = searchParams.get('isArchived') === 'true' ? true : undefined

    const prompts = await getGeneratedPrompts((session.user as any).id, {
      isFavorite,
      isArchived
    })

    return NextResponse.json(prompts)
  } catch (error) {
    console.error('Error fetching prompts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch prompts' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const promptId = searchParams.get('id')

    if (!promptId) {
      return NextResponse.json(
        { error: 'Missing prompt ID' },
        { status: 400 }
      )
    }

    await deleteGeneratedPrompt(promptId, (session.user as any).id)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting prompt:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to delete prompt' },
      { status: 500 }
    )
  }
}

