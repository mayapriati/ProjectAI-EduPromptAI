import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface GeneratePromptRequest {
  template: string
  variables: Record<string, any>
}

export async function generatePromptWithLLM(
  request: GeneratePromptRequest
): Promise<string> {
  try {
    // Replace variables in template
    let prompt = request.template
    for (const [key, value] of Object.entries(request.variables)) {
      prompt = prompt.replace(new RegExp(`{${key}}`, 'g'), String(value))
    }

    // Optionally, enhance the prompt with LLM if needed
    // For now, we just return the filled template
    // You can add LLM enhancement here if needed
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // or "gpt-3.5-turbo" for cost efficiency
      messages: [
        {
          role: "system",
          content: "You are an expert educational content creator. Enhance and refine educational prompts to be clear, comprehensive, and effective for teachers."
        },
        {
          role: "user",
          content: `Please review and enhance this educational prompt if needed:\n\n${prompt}`
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    })

    return completion.choices[0]?.message?.content || prompt
  } catch (error) {
    console.error('Error generating prompt with LLM:', error)
    // Fallback to template replacement if LLM fails
    let prompt = request.template
    for (const [key, value] of Object.entries(request.variables)) {
      prompt = prompt.replace(new RegExp(`{${key}}`, 'g'), String(value))
    }
    return prompt
  }
}

export async function generateContentFromPrompt(
  prompt: string
): Promise<string> {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert educational assistant helping teachers create educational content."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    })

    return completion.choices[0]?.message?.content || ""
  } catch (error) {
    console.error('Error generating content from prompt:', error)
    throw error
  }
}

