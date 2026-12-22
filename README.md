# Image Paste for LinkedIn

**English** · [Русский](README.ru.md)

Paste a screenshot into a LinkedIn post with **⌘V** on macOS or **Ctrl+V** on Windows and Linux. This Chrome extension opens LinkedIn’s image preview so you can review the attachment before adding it to your post.

## Install in Chrome

1. Clone this repository or choose **Code → Download ZIP** on GitHub and extract the archive.
2. Open `chrome://extensions` in the Chrome profile you use for LinkedIn.
3. Turn on **Developer mode**, click **Load unpacked**, and select the [`src` folder](src) that contains `manifest.json`.
4. Open LinkedIn in a new tab. If you already have LinkedIn open, save any unfinished post before refreshing the tab.

Keep the extension folder in place. After updating the files, reload the extension on `chrome://extensions` and refresh LinkedIn. You can disable the extension using the toggle on its card.

## Paste one or more images

1. Copy a screenshot to your clipboard or right-click an image in your browser and choose **Copy image**.
2. Start a LinkedIn post. Click in the text field and paste. You can also paste into the empty **Media** dialog. If your system’s file picker is open, press **Esc** first.
3. To add another image, leave the preview open, copy the next image, and press **⌘V** or **Ctrl+V** again. The extension uses LinkedIn’s **+** button to keep the previous images and add the new one.
4. Review the thumbnails and click **Next** when you’re ready to attach the images.

You decide when to publish or schedule the post. LinkedIn handles pasted text and links as usual. The extension leaves comments and private messages alone.

## Supported images and limits

- Paste one image at a time. Supported formats are PNG, JPEG, GIF, WebP, AVIF, and BMP. If you copy an image address, LinkedIn receives the URL as text.
- Wait for the preview before each paste. You can add images while LinkedIn’s **+** button is available. If you’re editing alternative text, return to the preview first.
- If LinkedIn changes its editor and pasting stops working, use **Upload from computer**.

## How it works and privacy

The [Manifest V3 configuration](src/manifest.json) loads a [content script](src/content.js) only on `https://www.linkedin.com/*`. When you paste an image, the script passes the file to LinkedIn’s drop area or file input. If it can’t identify the right file input, it won’t guess.

The extension only reads the image during the paste event. It doesn’t request ongoing clipboard access, store images, or make network requests. LinkedIn may upload the image to its servers as soon as the preview opens.

## Try it without publishing

Start a blank post on LinkedIn and paste a screenshot into the text field. When the preview appears, paste a different screenshot. Check that both thumbnails appear in order. Stop before clicking **Next**.
