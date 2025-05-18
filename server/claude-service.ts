import Anthropic from '@anthropic-ai/sdk';

// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface BlogContent {
  title: string;
  excerpt: string;
  content: string;
}

/**
 * Helper function to safely extract text from Anthropic response
 */
function getResponseText(response: any): string {
  if (!response || !response.content || response.content.length === 0) {
    return '';
  }
  
  const contentBlock = response.content[0];
  if (contentBlock && contentBlock.type === 'text') {
    return contentBlock.text || '';
  }
  
  return '';
}

/**
 * Generate blog content from a prompt using Claude AI
 */
export async function generateBlogContent(prompt: string, category?: string): Promise<BlogContent> {
  try {
    const systemPrompt = `You are an expert content writer specializing in contractor and home service topics.
You're writing content for a contractor directory website that focuses on ${category || 'home services'}.
Your goal is to create informative, helpful content that demonstrates expertise and authority on the topic.
Format the response in JSON with the following fields:
- title: A catchy, SEO-friendly title
- excerpt: A brief 1-2 sentence summary of the article (max 150 characters)
- content: A well-structured, comprehensive blog post with proper HTML formatting using <h2>, <h3>, <p>, <ul>, and <li> tags for formatting.

Keep all content 100% factual, useful, and valuable to homeowners looking for information about contractors and services.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    const responseText = getResponseText(response);
    let content: BlogContent;
    
    try {
      // Try to parse the response as JSON
      content = JSON.parse(responseText);
    } catch (err) {
      // If parsing fails, manually extract title, excerpt, and content
      const titleMatch = responseText.match(/title:\s*["'](.+?)["']/);
      const excerptMatch = responseText.match(/excerpt:\s*["'](.+?)["']/);
      const contentMatch = responseText.match(/content:\s*["'](.+?)["']/);

      content = {
        title: titleMatch ? titleMatch[1] : 'Generated Blog Post',
        excerpt: excerptMatch ? excerptMatch[1] : 'Automatically generated blog post about contractors and home services.',
        content: contentMatch ? contentMatch[1] : responseText,
      };
    }

    return content;
  } catch (err) {
    const error = err as Error;
    console.error('Error generating blog content:', error);
    throw new Error(`Failed to generate blog content: ${error.message}`);
  }
}

/**
 * Generate a blog title from a prompt
 */
export async function generateBlogTitle(prompt: string): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 100,
      system: 'You are an expert at creating catchy, SEO-friendly blog titles for contractor and home service articles. Return only the title, nothing else.',
      messages: [
        { role: 'user', content: `Create a catchy, SEO-friendly title for a blog post about: ${prompt}` }
      ],
    });

    const responseText = getResponseText(response);
    return responseText.trim().replace(/^["']|["']$/g, '');
  } catch (err) {
    const error = err as Error;
    console.error('Error generating blog title:', error);
    throw new Error(`Failed to generate blog title: ${error.message}`);
  }
}

/**
 * Generate a blog excerpt from a prompt
 */
export async function generateBlogExcerpt(prompt: string): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 150,
      system: 'You are an expert at creating concise, engaging blog excerpts (meta descriptions) for contractor and home service articles. Keep it under 150 characters. Return only the excerpt, nothing else.',
      messages: [
        { role: 'user', content: `Create a concise, engaging excerpt (meta description) for a blog post about: ${prompt}` }
      ],
    });

    const responseText = getResponseText(response);
    return responseText.trim().replace(/^["']|["']$/g, '');
  } catch (err) {
    const error = err as Error;
    console.error('Error generating blog excerpt:', error);
    throw new Error(`Failed to generate blog excerpt: ${error.message}`);
  }
}

/**
 * Generate full blog content from a prompt
 */
export async function generateFullBlogContent(prompt: string): Promise<string> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 3000,
      system: `You are an expert content writer specializing in contractor and home service topics.
Your goal is to create informative, helpful content that demonstrates expertise and authority.
Write a well-structured blog post with proper HTML formatting using <h2>, <h3>, <p>, <ul>, and <li> tags.
The content should be educational, factual, and valuable to homeowners looking for information.
Never include AI-related disclaimers or mentions that this was AI-generated.
Return only the formatted content, no introductions or explanations.`,
      messages: [
        { role: 'user', content: `Write a comprehensive, well-structured blog post about: ${prompt}` }
      ],
    });

    const responseText = getResponseText(response);
    return responseText.trim();
  } catch (err) {
    const error = err as Error;
    console.error('Error generating blog content:', error);
    throw new Error(`Failed to generate blog content: ${error.message}`);
  }
}