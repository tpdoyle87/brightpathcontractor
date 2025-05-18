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
  if (!response) {
    return '';
  }
  
  if (response.content && Array.isArray(response.content) && response.content.length > 0) {
    const contentBlock = response.content[0];
    if (typeof contentBlock === 'object' && contentBlock !== null) {
      // Handle different Anthropic API response formats
      if (contentBlock.type === 'text' && 'text' in contentBlock) {
        return contentBlock.text || '';
      } else if ('text' in contentBlock) {
        return contentBlock.text || '';
      }
    }
  }
  
  // Fall back to content property if it's a string
  if (typeof response.content === 'string') {
    return response.content;
  }
  
  // Final fallback to full response stringification (for debugging)
  console.log("Unexpected response format:", JSON.stringify(response, null, 2));
  return '';
}

/**
 * Generate blog content from a prompt using Claude AI
 */
export async function generateBlogContent(prompt: string, category?: string): Promise<BlogContent> {
  try {
    console.log(`Claude API - Generating blog content with category: ${category || 'general'}`);
    
    const systemPrompt = `You are an expert content writer specializing in contractor and home service topics.
You're writing content for a contractor directory website that focuses on ${category || 'home services'}.
Your goal is to create informative, helpful content that demonstrates expertise and authority on the topic.

You MUST format the response as valid JSON with the following structure:
{
  "title": "Your SEO-friendly title here",
  "excerpt": "Brief 1-2 sentence summary under 150 characters",
  "content": "Full HTML-formatted blog post content using h2, h3, p, ul, and li tags"
}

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
    console.log(`Claude API - Got response length: ${responseText.length} characters`);
    
    if (!responseText || responseText.length === 0) {
      throw new Error('Empty response from Claude API');
    }
    
    let content: BlogContent;
    
    try {
      // Try to parse the response as JSON
      let jsonText = responseText;
      
      // Sometimes Claude includes markdown code blocks, so try to extract just the JSON
      const jsonMatch = responseText.match(/```json\s*([\s\S]+?)\s*```/);
      if (jsonMatch) {
        jsonText = jsonMatch[1];
      }
      
      // Try to find JSON object if there's text before or after it
      if (jsonText.includes('{') && jsonText.includes('}')) {
        const startIdx = jsonText.indexOf('{');
        const endIdx = jsonText.lastIndexOf('}') + 1;
        if (startIdx >= 0 && endIdx > startIdx) {
          jsonText = jsonText.substring(startIdx, endIdx);
        }
      }
      
      content = JSON.parse(jsonText);
      
      // Validate required fields
      if (!content.title || !content.excerpt || !content.content) {
        throw new Error('Missing required fields in response');
      }
    } catch (err) {
      console.log('Failed to parse JSON response, extracting manually');
      // If parsing fails, manually extract title, excerpt, and content using regex
      const titleMatch = responseText.match(/["']?title["']?\s*:\s*["'](.+?)["']/i);
      const excerptMatch = responseText.match(/["']?excerpt["']?\s*:\s*["'](.+?)["']/i);
      
      // Extract content - have to be careful with multiline content
      let contentMatch = null;
      const contentStart = responseText.search(/["']?content["']?\s*:\s*["']/i);
      if (contentStart !== -1) {
        const valueStart = responseText.indexOf("'", contentStart + 8) || responseText.indexOf('"', contentStart + 8);
        if (valueStart !== -1) {
          const valueEnd = responseText.indexOf("'", valueStart + 1) || responseText.indexOf('"', valueStart + 1);
          if (valueEnd !== -1) {
            contentMatch = [null, responseText.substring(valueStart + 1, valueEnd)];
          }
        }
      }

      content = {
        title: titleMatch ? titleMatch[1] : 'Generated Blog Post',
        excerpt: excerptMatch ? excerptMatch[1] : 'Automatically generated blog post about contractors and home services.',
        content: contentMatch ? contentMatch[1] : responseText,
      };
    }

    return {
      title: content.title,
      excerpt: content.excerpt,
      content: content.content
    };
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
    console.log(`Claude API - Generating blog title for prompt: ${prompt.substring(0, 50)}...`);
    
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 100,
      system: 'You are an expert at creating catchy, SEO-friendly blog titles for contractor and home service articles. Return only the title by itself, with no quotes or formatting around it. The title should be 5-12 words long.',
      messages: [
        { role: 'user', content: `Create a catchy, SEO-friendly title for a blog post about: ${prompt}` }
      ],
    });

    const responseText = getResponseText(response);
    console.log(`Claude API - Generated title: ${responseText}`);
    
    // Clean up the response to just get the title
    let title = responseText.trim()
      .replace(/^["']|["']$/g, '') // Remove surrounding quotes
      .replace(/^Title:\s*/i, '') // Remove "Title:" prefix if present
      .replace(/^Here's\s+a\s+title:?\s*/i, '') // Remove "Here's a title:" prefix
      .replace(/^How\s+about:\s*/i, '') // Remove "How about:" prefix
      .trim();
    
    return title;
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
    console.log(`Claude API - Generating blog excerpt for prompt: ${prompt.substring(0, 50)}...`);
    
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 150,
      system: 'You are an expert at creating concise, engaging blog excerpts (meta descriptions) for contractor and home service articles. The excerpt should be a single paragraph under 150 characters. Return only the excerpt text itself, with no quotes or formatting around it.',
      messages: [
        { role: 'user', content: `Create a concise, engaging excerpt (meta description) for a blog post about: ${prompt}` }
      ],
    });

    const responseText = getResponseText(response);
    console.log(`Claude API - Generated excerpt length: ${responseText.length} characters`);
    
    // Clean up the response to just get the excerpt
    let excerpt = responseText.trim()
      .replace(/^["']|["']$/g, '') // Remove surrounding quotes
      .replace(/^Excerpt:\s*/i, '') // Remove "Excerpt:" prefix if present
      .replace(/^Meta\s+Description:\s*/i, '') // Remove "Meta Description:" prefix
      .replace(/^Here's\s+an?\s+excerpt:?\s*/i, '') // Remove "Here's an excerpt:" prefix
      .trim();
    
    // Ensure the excerpt is under 160 characters (typical meta description limit)
    if (excerpt.length > 160) {
      excerpt = excerpt.substring(0, 157) + '...';
    }
    
    return excerpt;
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
    console.log(`Claude API - Generating full blog content for prompt: ${prompt.substring(0, 50)}...`);
    
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 3000,
      system: `You are an expert content writer specializing in contractor and home service topics.
Your goal is to create informative, helpful content that demonstrates expertise and authority.
Write a well-structured blog post with proper HTML formatting using <h2>, <h3>, <p>, <ul>, and <li> tags.
The content should be educational, factual, and valuable to homeowners looking for information.
Never include AI-related disclaimers or mentions that this was AI-generated.
Return only the formatted HTML content, with no markdown or code blocks surrounding it.`,
      messages: [
        { role: 'user', content: `Write a comprehensive, well-structured blog post about: ${prompt}` }
      ],
    });

    const responseText = getResponseText(response);
    console.log(`Claude API - Generated content length: ${responseText.length} characters`);
    
    // If the content is wrapped in HTML tags, return it as is
    if (responseText.trim().startsWith('<') && responseText.trim().endsWith('>')) {
      return responseText.trim();
    }
    
    // Sometimes Claude wraps content in markdown code blocks, so check for HTML content
    const htmlContentMatch = responseText.match(/```html\s*([\s\S]+?)\s*```/);
    if (htmlContentMatch) {
      return htmlContentMatch[1].trim();
    }
    
    // If there's no HTML formatting, add basic paragraph tags
    if (!responseText.includes('<')) {
      const paragraphs = responseText.split(/\n\s*\n/);
      return paragraphs.map(p => `<p>${p.trim()}</p>`).join('\n\n');
    }
    
    return responseText.trim();
  } catch (err) {
    const error = err as Error;
    console.error('Error generating blog content:', error);
    throw new Error(`Failed to generate blog content: ${error.message}`);
  }
}