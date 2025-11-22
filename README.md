# AI Virtual Try-On

A modern web application for virtual clothing try-on using Google's Gemini AI. Upload a person's image and clothing items to see realistic virtual try-on results.

## Features

- **Dual Image Upload**: Upload a person's image and one or multiple clothing images
- **Enhanced Image Display**: Large, beautiful previews with hover effects and count badges
- **Drag & Drop**: Easy-to-use drag and drop interface for image uploads
- **Custom Prompts**: Write custom prompts or use automatically generated ones
- **API Key Management**: Securely store, change, or remove your Gemini API key
- **Real-time Generation**: Stream results from Gemini AI as they're generated
- **Download Results**: Save generated virtual try-on images to your device
- **Modern UI**: Stunning glassmorphism design with smooth animations and gradients
- **Error Handling**: Automatic API key validation and error recovery
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile devices

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A Gemini API key (Get one from [Google AI Studio](https://makersuite.google.com/app/apikey))

### Installation

1. Clone or navigate to the project directory:
```bash
cd ai_virtual_try_on
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`)

### Building for Production

To build the application for production:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## How to Use

1. **Enter API Key**
   - When you first open the app, you'll be prompted to enter your Gemini API key
   - The key is stored securely in your browser's localStorage
   - If the key becomes invalid, the app will automatically prompt you to enter a new one

2. **Upload Images**
   - **Left Side (Person Image)**: Upload or drag & drop an image of the person who will try on the clothes
   - **Right Side (Clothing Images)**: Upload one or multiple images of clothing items (can be on models or standalone)

3. **Add Custom Prompt (Optional)**
   - Enter a custom prompt like: "Make the person wear the dress from the second image"
   - Or leave it empty for an automatically generated prompt

4. **Generate**
   - Click the "Generate Virtual Try-On" button
   - Wait for the AI to process your request (this may take 10-30 seconds)
   - View and download your results!

## Example Prompts

- "Make the bride sitting on the chair wear the wedding dress from the second image"
- "Show the person wearing the jacket from the first clothing image"
- "Create a virtual try-on with the person wearing all the clothing items"
- "Make it look like the person is wearing the outfit in a professional setting"

## Technology Stack

- **Frontend Framework**: Vanilla TypeScript + Vite
- **AI Model**: Google Gemini 3 Pro Image Preview
- **Styling**: Modern CSS with CSS Variables
- **Build Tool**: Vite
- **Type Safety**: TypeScript

## Dependencies

- `@google/genai`: Google's Generative AI SDK
- `mime`: MIME type detection for file handling
- `vite`: Fast build tool and dev server
- `typescript`: Type safety and modern JavaScript features

## Privacy & Security

- Your API key is stored only in your browser's localStorage
- Images are processed directly through Google's AI API
- No images or data are stored on any server
- All processing happens client-side or through Google's secure API

## Limitations

- Requires a valid Gemini API key with access to image generation models
- Image generation may take 10-30 seconds depending on complexity
- Gemini API rate limits apply
- Best results with clear, high-quality images
- Model availability may vary by region

## Troubleshooting

### "Invalid API Key" Error
- Make sure you're using a valid Gemini API key
- Ensure your API key has access to image generation models
- The app will automatically prompt you to enter a new key if the current one is invalid

### Images Not Uploading
- Check file format (PNG, JPG supported)
- Ensure images are under 10MB
- Try refreshing the page

### Slow Generation
- Image generation can take 10-30 seconds
- Larger images or multiple clothing items may take longer
- Check your internet connection

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

## License

This project is open source and available for personal and educational use.

## Contributing

Feel free to fork this project and submit pull requests for any improvements!

## Acknowledgments

- Built with Google's Gemini AI
- Inspired by the need for accessible virtual try-on technology

