# Image Paste for LinkedIn

**English** · [Русский](README.ru.md)

Paste a screenshot into a LinkedIn post with **⌘V** on macOS or **Ctrl+V** on Windows and Linux. This Chrome extension opens LinkedIn’s image preview so you can review the attachment before adding it to your post.

## Install in Chrome

1. Clone this repository or choose **Code → Download ZIP** on GitHub and extract the archive.
2. Open `chrome://extensions` in the Chrome profile you use for LinkedIn.
3. Turn on **Developer mode**, click **Load unpacked**, and select the [`src` folder](src) that contains `manifest.json`.
4. Open LinkedIn in a new tab. If you already have LinkedIn open, save any unfinished post before refreshing the tab.

Keep the extension folder in place. After updating the files, reload the extension on `chrome://extensions` and refresh LinkedIn. You can disable the extension using the toggle on its card.

## Paste an image

1. Copy a screenshot to your clipboard or right-click an image in your browser and choose **Copy image**.
2. Start a LinkedIn post. Click in the text field and paste. You can also paste into the empty **Media** dialog. If your system’s file picker is open, press **Esc** first.
3. Review the image and click **Next** when you’re ready to attach it.

You decide when to publish or schedule the post. LinkedIn handles pasted text and links as usual. The extension leaves comments and private messages alone.

## Supported images and limits

- Paste one image at a time. Supported formats are PNG, JPEG, GIF, WebP, AVIF, and BMP. If you copy an image address, LinkedIn receives the URL as text.
- Once a preview is open, pasting won’t replace the image or add another one. Use LinkedIn’s **Add** button for more images.
- If LinkedIn changes its editor and pasting stops working, use **Upload from computer**.

## How it works and privacy

The [Manifest V3 configuration](src/manifest.json) loads a [content script](src/content.js) only on `https://www.linkedin.com/*`. When you paste an image, the script passes the file to LinkedIn’s drop area or file input. If it can’t identify the right file input, it won’t guess.

The extension only reads the image during the paste event. It doesn’t request ongoing clipboard access, store images, or make network requests. LinkedIn may upload the image to its servers as soon as the preview opens.

## Try it without publishing

**Locally**, open [`lab/check.html`](lab/check.html) from your downloaded copy in Chrome. Click **Проверить сценарии** (Run checks) or **Открыть пустой пост** (Open a blank post) to try pasting manually. The page runs the extension’s script in a mock editor. No build or dependencies are required.

**On LinkedIn**, start a blank post and paste a screenshot into the text field. Look for a single preview and an enabled **Next** button. Stop before clicking **Next**. Repeat with the empty **Media** dialog already open.
