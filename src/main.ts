import { GoogleGenAI } from '@google/genai';
import mime from 'mime';

// API Key Management
const API_KEY_STORAGE = 'gemini_api_key';

class VirtualTryOnApp {
  private apiKey: string | null = null;
  private personImage: File | null = null;
  private clothingImages: File[] = [];
  private ai: GoogleGenAI | null = null;

  constructor() {
    this.init();
  }

  private init() {
    this.loadApiKey();
    this.setupEventListeners();
  }

  private loadApiKey() {
    this.apiKey = localStorage.getItem(API_KEY_STORAGE);
    if (this.apiKey) {
      this.showMainContent();
    }
  }

  private setupEventListeners() {
    // API Key management
    document.getElementById('saveApiKeyBtn')?.addEventListener('click', () => this.saveApiKey());
    document.getElementById('changeApiKeyBtn')?.addEventListener('click', () => this.changeApiKey());
    document.getElementById('removeApiKeyBtn')?.addEventListener('click', () => this.removeApiKey());
    document.getElementById('apiKeyInput')?.addEventListener('keypress', (e) => {
      if ((e as KeyboardEvent).key === 'Enter') {
        this.saveApiKey();
      }
    });

    // Person image upload
    const personDropZone = document.getElementById('personDropZone');
    const personInput = document.getElementById('personInput') as HTMLInputElement;
    
    personDropZone?.addEventListener('click', () => personInput?.click());
    personInput?.addEventListener('change', (e) => this.handlePersonImageUpload(e));
    this.setupDropZone(personDropZone!, personInput!);

    // Clothing images upload
    const clothingDropZone = document.getElementById('clothingDropZone');
    const clothingInput = document.getElementById('clothingInput') as HTMLInputElement;
    
    clothingDropZone?.addEventListener('click', () => clothingInput?.click());
    clothingInput?.addEventListener('change', (e) => this.handleClothingImagesUpload(e));
    this.setupDropZone(clothingDropZone!, clothingInput!, true);

    // Generate button
    document.getElementById('generateBtn')?.addEventListener('click', () => this.generateVirtualTryOn());
  }

  private setupDropZone(dropZone: HTMLElement, input: HTMLInputElement, multiple = false) {
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      
      const files = e.dataTransfer?.files;
      if (files) {
        if (multiple) {
          input.files = files;
          this.handleClothingImagesUpload({ target: input } as any);
        } else {
          const dt = new DataTransfer();
          dt.items.add(files[0]);
          input.files = dt.files;
          this.handlePersonImageUpload({ target: input } as any);
        }
      }
    });
  }

  private saveApiKey() {
    const input = document.getElementById('apiKeyInput') as HTMLInputElement;
    const key = input.value.trim();
    
    if (!key) {
      this.showError('Please enter a valid API key');
      return;
    }

    this.apiKey = key;
    localStorage.setItem(API_KEY_STORAGE, key);
    
    const statusDiv = document.getElementById('apiKeyStatus');
    if (statusDiv) {
      statusDiv.textContent = '✓ API Key saved successfully';
      statusDiv.className = 'api-key-status success';
    }

    setTimeout(() => {
      this.showMainContent();
    }, 1000);
  }

  private changeApiKey() {
    this.apiKey = null;
    localStorage.removeItem(API_KEY_STORAGE);
    this.showApiKeySection();
    this.personImage = null;
    this.clothingImages = [];
  }

  private removeApiKey() {
    // Show confirmation dialog
    const confirmed = confirm(
      '⚠️ Are you sure you want to remove your API key?\n\n' +
      'This will:\n' +
      '• Delete your stored API key\n' +
      '• Clear all uploaded images\n' +
      '• Reset the application\n\n' +
      'You will need to enter a new API key to continue using the app.'
    );

    if (!confirmed) {
      return;
    }

    // Remove API key and reset state
    this.apiKey = null;
    localStorage.removeItem(API_KEY_STORAGE);
    this.personImage = null;
    this.clothingImages = [];
    
    // Show success message
    this.showError('✓ API key has been removed successfully. Redirecting...');
    
    // Redirect to API key section after a short delay
    setTimeout(() => {
      this.showApiKeySection();
      this.hideError();
    }, 2000);
  }

  private showMainContent() {
    document.getElementById('apiKeySection')!.style.display = 'none';
    document.getElementById('mainContent')!.style.display = 'block';
  }

  private showApiKeySection() {
    document.getElementById('apiKeySection')!.style.display = 'block';
    document.getElementById('mainContent')!.style.display = 'none';
    const input = document.getElementById('apiKeyInput') as HTMLInputElement;
    input.value = '';
    input.focus();
  }

  private handlePersonImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (!file) return;
    
    this.personImage = file;
    this.displayPersonPreview(file);
    this.updateGenerateButton();
  }

  private handleClothingImagesUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    
    if (files.length === 0) return;
    
    this.clothingImages = files;
    this.displayClothingPreviews(files);
    this.updateGenerateButton();
  }

  private displayPersonPreview(file: File) {
    const dropZone = document.getElementById('personDropZone');
    const preview = document.getElementById('personPreview') as HTMLImageElement;
    const content = dropZone?.querySelector('.drop-zone-content') as HTMLElement;
    
    if (content) content.style.display = 'none';
    
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.src = e.target?.result as string;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }

  private displayClothingPreviews(files: File[]) {
    const dropZone = document.getElementById('clothingDropZone');
    const previewsContainer = document.getElementById('clothingPreviews');
    const content = dropZone?.querySelector('.drop-zone-content') as HTMLElement;
    const countBadge = document.getElementById('clothingCount');
    
    if (content) content.style.display = 'none';
    
    // Update count badge
    if (countBadge) {
      countBadge.textContent = `${files.length} image${files.length > 1 ? 's' : ''}`;
      countBadge.style.display = 'inline-flex';
    }
    
    if (previewsContainer) {
      previewsContainer.innerHTML = '';
      previewsContainer.style.display = 'grid';
      
      files.forEach((file) => {
        const img = document.createElement('img');
        img.className = 'clothing-preview-item';
        img.title = file.name;
        
        const reader = new FileReader();
        reader.onload = (e) => {
          img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
        
        previewsContainer.appendChild(img);
      });
    }
  }

  private updateGenerateButton() {
    const btn = document.getElementById('generateBtn') as HTMLButtonElement;
    const hasImages = this.personImage !== null && this.clothingImages.length > 0;
    btn.disabled = !hasImages;
  }

  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  private async generateVirtualTryOn() {
    if (!this.apiKey || !this.personImage || this.clothingImages.length === 0) {
      this.showError('Please upload both person and clothing images');
      return;
    }

    this.showLoading(true);
    this.hideError();
    document.getElementById('resultsSection')!.style.display = 'none';

    try {
      this.ai = new GoogleGenAI({ apiKey: this.apiKey });

      // Prepare image parts
      const personBase64 = await this.fileToBase64(this.personImage);
      const personMimeType = this.personImage.type || mime.getType(this.personImage.name) || 'image/jpeg';

      const clothingParts = await Promise.all(
        this.clothingImages.map(async (file) => {
          const base64 = await this.fileToBase64(file);
          const mimeType = file.type || mime.getType(file.name) || 'image/jpeg';
          return {
            inlineData: {
              mimeType,
              data: base64,
            },
          };
        })
      );

      // Generate prompt
      const customPrompt = (document.getElementById('promptInput') as HTMLTextAreaElement).value.trim();
      const prompt = customPrompt || this.generateDefaultPrompt();

      // Prepare content parts
      const parts: any[] = [
        { text: prompt },
        {
          inlineData: {
            mimeType: personMimeType,
            data: personBase64,
          },
        },
        ...clothingParts,
      ];

      const tools = [
        {
          googleSearch: {},
        },
      ];

      const config = {
        responseModalities: ['IMAGE', 'TEXT'],
        imageConfig: {
          imageSize: '1K',
        },
        tools,
      };

      const model = 'gemini-3-pro-image-preview';

      const contents = [
        {
          role: 'user',
          parts,
        },
      ];

      const response = await this.ai.models.generateContentStream({
        model,
        config,
        contents,
      });

      let textOutput = '';
      const images: { data: string; mimeType: string }[] = [];

      for await (const chunk of response) {
        if (!chunk.candidates || !chunk.candidates[0].content || !chunk.candidates[0].content.parts) {
          continue;
        }

        if (chunk.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
          const inlineData = chunk.candidates[0].content.parts[0].inlineData;
          images.push({
            data: inlineData.data || '',
            mimeType: inlineData.mimeType || 'image/png',
          });
        } else {
          textOutput += chunk.text || '';
        }
      }

      this.displayResults(images, textOutput);
    } catch (error: any) {
      console.error('Error generating virtual try-on:', error);
      
      // Check if it's an API key error
      if (error.message?.includes('API key') || error.message?.includes('authentication') || error.message?.includes('401')) {
        localStorage.removeItem(API_KEY_STORAGE);
        this.showError('Invalid API key. Please enter a valid API key.');
        setTimeout(() => {
          this.changeApiKey();
        }, 2000);
      } else {
        this.showError(`Error: ${error.message || 'Failed to generate virtual try-on'}`);
      }
    } finally {
      this.showLoading(false);
    }
  }

  private generateDefaultPrompt(): string {
    const clothingCount = this.clothingImages.length;
    if (clothingCount === 1) {
      return 'Create a virtual try-on image showing the person from the first image wearing the clothing item from the second image. Make it look natural and realistic.';
    } else {
      return `Create a virtual try-on image showing the person from the first image wearing the clothing items from the following ${clothingCount} images. Make it look natural and realistic.`;
    }
  }

  private displayResults(images: { data: string; mimeType: string }[], textOutput: string) {
    const resultsSection = document.getElementById('resultsSection');
    const resultsContainer = document.getElementById('resultsContainer');
    
    if (!resultsSection || !resultsContainer) return;

    resultsContainer.innerHTML = '';

    if (textOutput) {
      const textDiv = document.createElement('div');
      textDiv.className = 'result-text';
      textDiv.textContent = textOutput;
      resultsContainer.appendChild(textDiv);
    }

    images.forEach((image, index) => {
      const imgContainer = document.createElement('div');
      imgContainer.className = 'result-image-container';

      const img = document.createElement('img');
      img.src = `data:${image.mimeType};base64,${image.data}`;
      img.alt = `Virtual Try-On Result ${index + 1}`;
      img.className = 'result-image';

      const downloadBtn = document.createElement('button');
      downloadBtn.className = 'btn btn-download';
      downloadBtn.textContent = '⬇ Download';
      downloadBtn.onclick = () => this.downloadImage(image.data, image.mimeType, index);

      imgContainer.appendChild(img);
      imgContainer.appendChild(downloadBtn);
      resultsContainer.appendChild(imgContainer);
    });

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
  }

  private downloadImage(base64Data: string, mimeType: string, index: number) {
    const extension = mime.getExtension(mimeType) || 'png';
    const fileName = `virtual-tryon-${Date.now()}-${index}.${extension}`;
    
    const link = document.createElement('a');
    link.href = `data:${mimeType};base64,${base64Data}`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  private showLoading(show: boolean) {
    const loading = document.getElementById('loading');
    if (loading) {
      loading.style.display = show ? 'flex' : 'none';
    }
  }

  private showError(message: string) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.style.display = 'block';
      setTimeout(() => {
        this.hideError();
      }, 5000);
    }
  }

  private hideError() {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
      errorDiv.style.display = 'none';
    }
  }
}

// Initialize the app
new VirtualTryOnApp();

