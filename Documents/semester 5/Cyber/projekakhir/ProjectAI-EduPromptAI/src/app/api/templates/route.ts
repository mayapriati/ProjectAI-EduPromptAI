import { NextRequest, NextResponse } from "next/server"
import { getTemplates } from "@/services/template.service"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const categoryId = searchParams.get('categoryId')
    const search = searchParams.get('search')
    const isActive = searchParams.get('isActive') === 'true' ? true : undefined

    const templates = await getTemplates({
      categoryId: categoryId || undefined,
      search: search || undefined,
      isActive
    })

    return NextResponse.json(templates)
  } catch (error) {
    console.error('Error fetching templates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    )
  }
}

