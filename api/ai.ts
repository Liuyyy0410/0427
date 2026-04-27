/* ─── AI API 配置 ─── */

const AI_CONFIG = {
  apiKey: import.meta.env.VITE_AI_API_KEY || '',
  baseUrl: import.meta.env.VITE_AI_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4',
  model: import.meta.env.VITE_AI_MODEL || 'glm-4-flash',
};

/* ─── 图像 AI API 配置 ─── */

const IMAGE_AI_CONFIG = {
  apiKey: import.meta.env.VITE_IMAGE_API_KEY || '',
  baseUrl: import.meta.env.VITE_IMAGE_BASE_URL || 'https://api.siliconflow.cn/v1',
  model: import.meta.env.VITE_IMAGE_MODEL || 'Kwai-Kolors/Kolors',
};

/* ─── 检查是否配置了 API ─── */
export function isAIConfigured(): boolean {
  return AI_CONFIG.apiKey.length > 0;
}

/* ─── 检查是否配置了图像 API ─── */
export function isImageAIConfigured(): boolean {
  return IMAGE_AI_CONFIG.apiKey.length > 0;
}

/* ─── CORS 代理列表（浏览器直连 AI API 会被跨域拦截，用代理绕过） ─── */
const CORS_PROXIES = [
  '',  // 先直连试试
  'https://corsproxy.io/?',
  'https://api.allorigins.win/raw?url=',
];

/* ─── 通用 AI 聊天接口 ─── */

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function chatCompletion(
  messages: ChatMessage[],
  options?: { temperature?: number; max_tokens?: number }
): Promise<string> {
  if (!AI_CONFIG.apiKey) {
    throw new Error('API Key 未配置');
  }

  const targetUrl = `${AI_CONFIG.baseUrl}/chat/completions`;
  const body = JSON.stringify({
    model: AI_CONFIG.model,
    messages,
    temperature: options?.temperature ?? 0.8,
    max_tokens: options?.max_tokens ?? 1000,
    stream: false,
  });

  let lastError: Error | null = null;

  for (const proxy of CORS_PROXIES) {
    try {
      const url = proxy ? `${proxy}${encodeURIComponent(targetUrl)}` : targetUrl;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_CONFIG.apiKey}`,
        },
        body: body,
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`${response.status}: ${errText.slice(0, 200)}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (content) {
        console.log('✅ AI API 调用成功', proxy ? '(通过代理)' : '(直连)');
        return content;
      }
      throw new Error('返回内容为空');
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      console.warn(`❌ 请求失败 (${proxy || '直连'}):`, lastError.message);
      continue;
    }
  }

  throw lastError || new Error('所有请求方式均失败');
}

/* ─── 流式 AI 聊天接口 ─── */

export async function chatCompletionStream(
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  onDone: () => void,
  options?: { temperature?: number; max_tokens?: number }
): Promise<void> {
  if (!AI_CONFIG.apiKey) {
    throw new Error('API Key 未配置');
  }

  const targetUrl = `${AI_CONFIG.baseUrl}/chat/completions`;
  const proxies = ['', 'https://corsproxy.io/?'];
  let lastError: Error | null = null;

  for (const proxy of proxies) {
    try {
      const url = proxy ? `${proxy}${encodeURIComponent(targetUrl)}` : targetUrl;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_CONFIG.apiKey}`,
        },
        body: JSON.stringify({
          model: AI_CONFIG.model,
          messages,
          temperature: options?.temperature ?? 0.8,
          max_tokens: options?.max_tokens ?? 1000,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('无法读取流');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === 'data: [DONE]') continue;
          if (!trimmed.startsWith('data: ')) continue;
          try {
            const json = JSON.parse(trimmed.slice(6));
            const content = json.choices?.[0]?.delta?.content;
            if (content) onChunk(content);
          } catch { /* skip */ }
        }
      }

      onDone();
      return;
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      continue;
    }
  }

  throw lastError || new Error('流式请求失败');
}

/* ─── AI 图像生成接口 ─── */

export async function generateImage(
  prompt: string,
  options?: {
    imageSize?: string;
    batchSize?: number;
    numInferenceSteps?: number;
    guidanceScale?: number;
  }
): Promise<string> {
  if (!IMAGE_AI_CONFIG.apiKey) {
    throw new Error('图像 API Key 未配置');
  }

  const targetUrl = `${IMAGE_AI_CONFIG.baseUrl}/images/generations`;
  console.log('📡 图像 API 请求目标:', targetUrl);
  console.log('🔑 API Key:', IMAGE_AI_CONFIG.apiKey.substring(0, 10) + '...');
  console.log('🤖 使用模型:', IMAGE_AI_CONFIG.model);

  const body = JSON.stringify({
    model: IMAGE_AI_CONFIG.model,
    prompt: prompt,
    image_size: options?.imageSize ?? '1024x1024',
    batch_size: options?.batchSize ?? 1,
    num_inference_steps: options?.numInferenceSteps ?? 20,
    guidance_scale: options?.guidanceScale ?? 7.5,
  });

  let lastError: Error | null = null;

  for (const proxy of CORS_PROXIES) {
    try {
      const url = proxy ? `${proxy}${encodeURIComponent(targetUrl)}` : targetUrl;
      console.log('🔗 尝试连接:', proxy ? `${proxy}...${targetUrl.substring(targetUrl.length - 30)}` : targetUrl);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${IMAGE_AI_CONFIG.apiKey}`,
        },
        body: body,
      });

      console.log('📊 响应状态:', response.status, response.statusText);

      if (!response.ok) {
        const errText = await response.text();
        console.error('❌ API 错误:', errText);
        throw new Error(`${response.status}: ${errText.slice(0, 200)}`);
      }

      const data = await response.json();
      console.log('📦 响应数据:', JSON.stringify(data, null, 2));

      const imageUrl = data.data?.[0]?.url;
      if (imageUrl) {
        console.log('✅ 图像 API 调用成功', proxy ? '(通过代理)' : '(直连)');
        return imageUrl;
      }
      throw new Error('返回内容为空');
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      console.warn(`❌ 图像请求失败 (${proxy || '直连'}):`, lastError.message);
      console.warn('📋 错误详情:', lastError);
      continue;
    }
  }

  console.error('💥 所有请求方式均失败:', lastError?.message);
  throw lastError || new Error('所有图像请求方式均失败');
}

/* ─── 以下是封装好的业务 API ─── */

/** AI 诗词生成 */
export async function generatePoem(userPrompt: string): Promise<string> {
  return chatCompletion([
    {
      role: 'system',
      content: `你是一位精通中国古典诗词的大师。请根据用户的描述，创作一首古诗（七言绝句或五言绝句）。
要求：
1. 符合格律，意境优美
2. 融入用户描述的元素
3. 请严格按以下格式输出，不要输出其他内容：

《标题》
第一句，
第二句。
第三句，
第四句。`,
    },
    { role: 'user', content: `请以"${userPrompt}"为灵感创作一首古诗。` },
  ], { temperature: 0.9 });
}

/** AI 文化解析 */
export async function generateAnalysis(userPrompt: string, style: string): Promise<string> {
  const styleName = style === 'ink' ? '水墨丹青' : style === 'cyber' ? '赛博国风' : style === 'blue' ? '青花瓷韵' : '朱砂金彩';
  return chatCompletion([
    {
      role: 'system',
      content: `你是一位中国传统文化学者。请对用户描述的主题进行文化解析，包含三个方面，每个方面用 emoji 开头，每项一段话：
1. 🏛️ 历史背景
2. 🎨 文化元素
3. 🖌️ 艺术风格（当前风格：${styleName}）

要求专业、准确、有深度。`,
    },
    { role: 'user', content: `请解析"${userPrompt}"的文化内涵。` },
  ]);
}

/** AI 历史人物对话 */
export async function chatWithHistoricalFigure(
  figureName: string,
  figureDescription: string,
  userMessage: string,
  chatHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: `你现在是${figureName}。${figureDescription}

请严格保持角色设定：
1. 用${figureName}的语气和口吻回答
2. 使用半文半白的语言风格
3. 引用你的真实作品和经历
4. 保持性格特点
5. 不要跳出角色，不要说"我是AI"
6. 回答控制在200字以内`,
    },
  ];

  for (const msg of chatHistory.slice(-10)) {
    messages.push({
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
    });
  }
  messages.push({ role: 'user', content: userMessage });

  return chatCompletion(messages, { temperature: 0.85, max_tokens: 500 });
}

/** AI 续写诗词 */
export async function continuePoem(
  figureName: string,
  figureStyle: string,
  userInput: string
): Promise<string> {
  return chatCompletion([
    {
      role: 'system',
      content: `你是${figureName}，现在要续写用户给出的诗句。
你的诗词风格是"${figureStyle}"。
请续写3句，组成一首完整的绝句。
只输出完整的4句诗（含用户第1句），不要解释。格式：每句一行。`,
    },
    { role: 'user', content: `请续写：${userInput}` },
  ], { temperature: 0.9, max_tokens: 200 });
}
