import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth/auth"
import { toggleFavorite } from "@/services/prompt.service"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const updatedPrompt = await toggleFavorite(params.id, (session.user as any).id)

    return NextResponse.json(updatedPrompt)
  } catch (error: any) {
    console.error('Error toggling favorite:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to toggle favorite' },
      { status: 500 }
    )
  }
}

