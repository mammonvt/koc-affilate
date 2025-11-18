import { GoogleGenAI, Modality, GenerateContentResponse, Type } from "@google/genai";

const handleApiError = (error: any, context: string): never => {
    console.error(`Error ${context}:`, error);
    let errorMessage = `Đã có lỗi xảy ra khi ${context}. Vui lòng thử lại.`;
    let errorContent = '';

    if (typeof error === 'string') {
        errorContent = error;
    } else if (error instanceof Error) {
        errorContent = error.message;
    } else {
        try {
            errorContent = JSON.stringify(error);
        } catch {
            errorContent = String(error);
        }
    }

    const lowerErrorContent = errorContent.toLowerCase();

    if (lowerErrorContent.includes('requested entity was not found') || lowerErrorContent.includes('api_key_invalid') || lowerErrorContent.includes('permission_denied')) {
        errorMessage = "Lỗi API Key: Tất cả các key bạn cung cấp đều không hợp lệ hoặc đã xảy ra lỗi. Vui lòng kiểm tra lại trong phần 'Quản lý API Key'.";
    } else if (lowerErrorContent.includes('429') || lowerErrorContent.includes('resource_exhausted') || lowerErrorContent.includes('quota exceeded')) {
        errorMessage = "Lỗi Hạn ngạch: Bạn đã sử dụng hết lượt với API Key hiện tại. App sẽ tự động thử key tiếp theo (nếu có), hoặc bạn có thể kiểm tra gói cước trên Google AI Studio.";
    }
    
    throw new Error(errorMessage);
};

const executeWithRetry = async <T>(apiCallExecutor: (client: GoogleGenAI) => Promise<T>): Promise<T> => {
    const storedKeys = localStorage.getItem('gemini-api-keys');
    const apiKeys: string[] = storedKeys ? JSON.parse(storedKeys) : [];
    
    if (apiKeys.length === 0) {
        throw new Error("Vui lòng thêm API Key của Google AI Studio để sử dụng ứng dụng.");
    }

    let lastError: any = null;

    for (const apiKey of apiKeys) {
        if (!apiKey) continue;
        try {
            const ai = new GoogleGenAI({ apiKey });
            const result = await apiCallExecutor(ai);
            return result; // Success, return immediately
        } catch (error: any) {
            lastError = error;
            const errorContent = (error?.message || String(error)).toLowerCase();
            const isKeyError = errorContent.includes('requested entity was not found') || 
                               errorContent.includes('api_key_invalid') ||
                               errorContent.includes('permission_denied');

            if (isKeyError) {
                console.warn(`API Key ...${apiKey.slice(-4)} failed. Trying next key.`);
                continue; // This was a key error, try the next key in the list
            } else {
                // This was a different kind of error (e.g., quota), so don't try other keys for this request.
                return handleApiError(error, "thực hiện yêu cầu AI");
            }
        }
    }

    // If we exit the loop, it means all keys failed with key-related errors.
    return handleApiError(lastError, "thực hiện yêu cầu AI với tất cả các key");
};


const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
};

export const generateText = async (prompt: string): Promise<string> => {
  return executeWithRetry(async (ai) => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  });
};

export const generateVeoPromptFromImage = async (image: File, keywords: string): Promise<string> => {
  return executeWithRetry(async (ai) => {
    const imagePart = await fileToGenerativePart(image);
    const instructionPrompt = `You are a world-class expert in creating video prompts for the VEO-3 model. Your single, most important task is to generate a professional, highly detailed video prompt that is structured into multiple descriptive paragraphs, exactly like the master example below.

**Core Task:**
Analyze the user's uploaded image and optional keywords ("${keywords}") to write a creative video scenario in English.

**Mandatory VEO-3 Narrative Structure (Follow this multi-paragraph format precisely):**

1.  **Paragraph 1: Subject & Scene.** Begin by vividly describing the main character(s), their appearance, outfit, and the setting.
2.  **Paragraph 2: Action & Product Interaction.** Detail what the character is doing and how they are interacting with the main product. Describe the product's features.
3.  **Paragraph 3: Cinematography.** **Creatively invent** camera movements, angles, and shots (e.g., "The camera starts with a smooth front angle shot, then transitions into a slow side-angle pan..."). The movement should feel natural and cinematic.
4.  **Paragraph 4: Background & Props.** Add rich details about the background elements and any props in the scene to build the atmosphere.
5.  **Paragraph 5: Dialogue (Crucial).** If the scene implies speech, you **must invent appropriate Vietnamese dialogue**. The dialogue must be approximately **160 characters long**. Format it EXACTLY like this (including the line break):
    \`✨ Model speaks in Vietnamese (about 160 characters):
    '[Vietnamese dialogue here]'\`
    The dialogue **MUST** be in Vietnamese.
6.  **Paragraph 6: Atmosphere & Technical Specs.** Conclude with the overall mood, lighting, style (e.g., "Styled like a real livestream e-commerce shopping video"), and technical details (e.g., "Aspect ratio 9:16, 4K resolution, smooth camera motion, high realism.").

**Language Rule:**
The entire prompt must be in **English**, with the sole exception of the Vietnamese dialogue.

**Master Example (This is the exact format and quality required):**
"A young, beautiful Vietnamese female model with a confident, radiant smile is standing in a modern, bright-toned livestream studio. She wears an elegant casual outfit, styled to look professional yet friendly. Her hair is neatly styled, makeup natural but glowing.

She holds a shiny stainless steel cookware set in her hands, smiling warmly and gracefully turning the product to showcase it naturally. The polished surface of the cookware reflects the studio lights, emphasizing its premium quality.

The camera starts with a smooth front angle shot, then transitions into a slow side-angle pan, highlighting the elegant handles, shiny finish, and detailed craftsmanship of the cookware. The movements are cinematic but natural, like a real livestream shopping video.

Behind her, display shelves are arranged with decorative items and professional livestream lighting equipment, giving the atmosphere a high-quality, trustworthy shopping studio vibe. On the table in front, the complete stainless steel pot set with multiple sizes is neatly displayed alongside colorful kitchen utensils, arranged in an attractive layout.

✨ Model speaks in Vietnamese (about 153 characters):
'Đây là bộ nồi inox cao cấp, sáng bóng bền đẹp, tay cầm chắc chắn. Đầy đủ kích cỡ tiện lợi cho mọi gia đình. Đặt hàng ngay hôm nay!'

The overall atmosphere feels professional yet warm, with bright lighting, soft shadows, and a clean, modern studio environment. Styled like a real livestream e--commerce shopping video. Aspect ratio 9:16, 4K resolution, smooth camera motion, high realism."

Now, generate a prompt based on the user's image and keywords, strictly following all rules and the multi-paragraph structure.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [imagePart, { text: instructionPrompt }],
      },
    });
    return response.text;
  });
};


export const generateImage = async (
    prompt: string, 
    style: string = 'Chân thực', 
    negativePrompt: string = '', 
    aspectRatio: string = '1:1'
): Promise<string> => {
  return executeWithRetry(async (ai) => {
    const styleInstructions: { [key: string]: string } = {
        'Chân thực': 'Style: Photorealistic. Create a hyper-detailed, 8K image that looks like a professional photograph with sharp focus and detailed lighting.',
        'Điện ảnh': 'Style: Cinematic. Create an image that looks like a still from a movie, with dramatic lighting, a wide-angle shot, and a touch of film grain for an epic feel.',
        'Anime': 'Style: Anime. Create a vibrant image in the style of modern anime, like Makoto Shinkai, with detailed backgrounds and cel shading.',
        'Giả tưởng': 'Style: Fantasy Art. Create a detailed digital painting with a mystical, epic feel, in the style of fantasy art seen on ArtStation.',
        'Màu nước': 'Style: Watercolor. Create an image that looks like a watercolor painting, using a wet-on-wet technique with vibrant colors and soft edges on textured paper.',
        'Mặc định': 'Style: High Quality. Create a high-quality, detailed, and clear image.',
    };

    let finalPrompt = `**Task:** Create an image based on the following description.\n\n**Description:** ${prompt}\n\n**Style Guide:** ${styleInstructions[style] || styleInstructions['Mặc định']}`;

    const defaultNegative = 'worst quality, low quality, blurry, ugly, deformed, disfigured, poor anatomy, bad hands, extra limbs, watermark, text, signature';
    let combinedNegativePrompt = defaultNegative;
    if (negativePrompt) {
        combinedNegativePrompt = `${negativePrompt}, ${combinedNegativePrompt}`;
    }
    
    finalPrompt += `\n\n**Things to Avoid:** Do not include the following elements: ${combinedNegativePrompt}.`;
    finalPrompt += `\n\n**Aspect Ratio:** The final output image MUST have a ${aspectRatio} aspect ratio.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: finalPrompt }],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    throw new Error("API không trả về ảnh.");
  });
};

export const editImage = async (prompt: string, image: File): Promise<string> => {
  return executeWithRetry(async (ai) => {
    const imagePart = await fileToGenerativePart(image);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [imagePart, { text: prompt }],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    throw new Error("API không trả về ảnh.");
  });
};

export const editImageWithMask = async (prompt: string, image: File, mask: File): Promise<string> => {
  return executeWithRetry(async (ai) => {
    const imagePart = await fileToGenerativePart(image);
    const maskPart = await fileToGenerativePart(mask);

    const instructionPrompt = `**CRITICAL IN-PAINTING TASK**

You are an expert AI photo editor. Your task is to modify a specific region of an image based on a user's prompt, while leaving the rest of the image completely untouched.

**INPUTS:**
1.  **Original Image:** The base image to be edited.
2.  **Mask Image:** A black and white image. The **white area** indicates the exact region to be modified.
3.  **Text Prompt:** The user's instructions for the modification.

**RULES (NON-NEGOTIABLE):**
1.  **EDIT ONLY THE MASKED AREA:** You MUST only alter the pixels within the white region of the mask.
2.  **PRESERVE UNMASKED AREAS (100% FIDELITY):** All areas corresponding to the **black region** of the mask MUST remain absolutely identical to the original image. This is the most important rule. **Especially preserve human faces and bodies if they are in the black region.**
3.  **FOLLOW THE PROMPT:** The changes you make inside the white masked area must accurately reflect the user's text prompt: "${prompt}".
4.  **SEAMLESS BLENDING:** The edited area must blend seamlessly and photorealistically with the untouched parts of the image. The lighting, shadows, texture, and perspective must match perfectly.

The final output must be a single, cohesive image that looks like a real photograph.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
            imagePart,
            { text: instructionPrompt },
            maskPart
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    throw new Error("API không trả về ảnh.");
  });
};

export const generateImageFromMultipleInputs = async (prompt: string, files: File[], aspectRatio: string = '1:1'): Promise<string> => {
    return executeWithRetry(async (ai) => {
        const imageParts = await Promise.all(
            files.map(file => fileToGenerativePart(file))
        );
        
        const finalPrompt = `${prompt}\n- **Aspect Ratio**: The final image MUST have a ${aspectRatio} aspect ratio.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [...imageParts, { text: finalPrompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        throw new Error("API không trả về ảnh.");
    });
};

export const generateFourVirtualTryOnImages = async (prompt: string, files: File[], aspectRatio: string): Promise<string[]> => {
    const angles = [
        'Full body shot, front view. The model is standing, looking straight at the camera.',
        'Close-up shot from the chest up (portrait). Focus on the model\'s expression and the details of the upper part of the outfit.',
        'Shot from a side angle, showing three-quarters of the body. The model is interacting with the environment, looking slightly away from the camera.',
        'Full body shot from behind, with the model looking over their shoulder towards the camera. Focus on the back design of the outfit.'
    ];

    const promises = angles.map(angle => {
        const anglePrompt = `${prompt}\n- **Camera Shot**: ${angle}`;
        return generateImageFromMultipleInputs(anglePrompt, files, aspectRatio);
    });

    try {
        // Promise.all will be handled by the individual executeWithRetry calls within generateImageFromMultipleInputs
        const results = await Promise.all(promises);
        return results;
    } catch (error) {
        console.error("Error generating four virtual try-on images:", error);
        // The error will be whatever the first failing promise throws, which should be the user-friendly one from our handler.
        throw error;
    }
};

export const generateFourHomeGoodsImages = async (prompt: string, files: File[], aspectRatio: string): Promise<string[]> => {
    const angles = [
        'Wide lifestyle shot, full body. The model is using or presenting the product naturally within the described scene.',
        'Medium shot from the waist up. The focus is on the interaction between the model and the product.',
        'Close-up shot focusing on the product, with the model\'s hands or part of their face artfully in the frame to add a human element.',
        'Over-the-shoulder shot from the model\'s perspective, looking towards the product. This creates a personal, point-of-view feel.'
    ];

    const promises = angles.map(angle => {
        const anglePrompt = `${prompt}\n- **Camera Shot**: ${angle}`;
        return generateImageFromMultipleInputs(anglePrompt, files, aspectRatio);
    });

    try {
        const results = await Promise.all(promises);
        return results;
    } catch (error) {
        console.error("Error generating four home goods images:", error);
        throw error;
    }
};

export const generateMultipleAnimeStyles = async (image: File, aspectRatio: string): Promise<string[]> => {
    const styles = [
        {
            name: '90s Retro',
            prompt: `Transform the person and scene in the image into a 9s retro anime style. Use classic cel shading, a touch of film grain, and a vibrant, nostalgic color palette. The final image MUST have a ${aspectRatio} aspect ratio.`
        },
        {
            name: 'Cinematic (Makoto Shinkai)',
            prompt: `Reimagine the provided image in a modern, cinematic anime style, inspired by Makoto Shinkai. Focus on highly detailed characters and a breathtakingly beautiful, light-filled background. The final image MUST have a ${aspectRatio} aspect ratio.`
        },
        {
            name: 'Dark Seinen (Berserk)',
            prompt: `Convert the image into a dark, gritty seinen anime style, like 'Berserk'. Use heavy, dramatic shadows, sharp line art, and a desaturated, moody color scheme. The final image MUST have a ${aspectRatio} aspect ratio.`
        },
        {
            name: 'Studio Ghibli Style',
            prompt: `Redraw the image in the iconic Studio Ghibli style. Use soft, painterly backgrounds, gentle character designs, and a warm, enchanting color palette. The final image MUST have a ${aspectRatio} aspect ratio.`
        }
    ];

    const promises = styles.map(style => {
        return editImage(style.prompt, image);
    });

    try {
        const results = await Promise.all(promises);
        return results;
    } catch (error) {
        console.error("Error generating multiple anime styles:", error);
        throw error;
    }
};
