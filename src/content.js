(() => {
  'use strict';

  const editor = '[componentkey="ShareBox_textEditor"][contenteditable="true"]';
  const dropZone = '[data-testid="add-media-drop-zone"]';
  const imageTypes = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif', 'image/bmp']);
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  let busy = false;

  function mediaButton(composer) {
    return composer.querySelector(
      'button[aria-haspopup="dialog"]:has(svg[id^="image-outline-"]), ' +
      'button[aria-haspopup="dialog"][aria-label="Media"]'
    );
  }

  function addPhotoButton(dialog) {
    // The composer has a different "+" that opens a menu of post types.
    // Only the photo preview has a picture and Duplicate / Delete controls.
    if (!dialog.querySelector('figure img') ||
        !dialog.querySelector('button:has(svg[id^="file-copy-outline-"]), button[aria-label="Duplicate"]') ||
        !dialog.querySelector('button:has(svg[id^="trash-outline-"]), button[aria-label="Delete"]')) return;
    return dialog.querySelector(
      'button[aria-haspopup="dialog"]:has(svg[id^="plus-outline-"]), ' +
      'button[aria-haspopup="dialog"][aria-label="Add"]'
    );
  }

  function destination(target) {
    if (!(target instanceof Element)) return;
    const composer = document.querySelector('dialog[open]:has(' + editor + ')');
    if (!composer) return;

    // After adding a photo LinkedIn can leave focus on the document body.
    const dialog = target === document.body
      ? [...document.querySelectorAll('dialog:modal')].at(-1)
      : target.closest('dialog[open]');
    if (!dialog) return;
    let button;
    if (dialog === composer) {
      if (!target.closest(editor)) return;
      button = mediaButton(composer);
    } else {
      if (target.closest('input, textarea, [contenteditable]:not([contenteditable="false"]), [role="textbox"]')) return;
      const zone = dialog.querySelector(dropZone);
      if (zone) return { composer, zone };
      button = addPhotoButton(dialog);
    }
    if (!button || button.matches(':disabled, [aria-disabled="true"]')) return;
    return { composer, button, gallery: dialog === composer ? null : dialog };
  }

  function isMediaInput(element) {
    return element instanceof HTMLInputElement && element.type === 'file' && element.multiple &&
      (element.accept.includes('image/png') || element.accept.includes('image/*')) &&
      element.accept.includes('video/') && !element.disabled;
  }

  function selectFile(input, transfer) {
    input.files = transfer.files;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function drop(zone, transfer) {
    const options = { bubbles: true, cancelable: true, composed: true, dataTransfer: transfer };
    zone.dispatchEvent(new DragEvent('dragenter', options));
    zone.dispatchEvent(new DragEvent('dragover', options));
    return !zone.dispatchEvent(new DragEvent('drop', options));
  }

  function showHint(dialog) {
    if (!dialog?.open) return;
    const hint = document.createElement('div');
    hint.setAttribute('role', 'status');
    hint.textContent = document.documentElement.lang.startsWith('ru')
      ? 'Не удалось вставить изображение. Попробуйте загрузить его вручную.'
      : 'Could not paste this image. Try uploading it manually.';
    hint.style.cssText = 'position:absolute;inset:auto 16px 76px;z-index:10;padding:10px 16px;' +
      'text-align:center;background:#182c3f;color:white;border-radius:8px;pointer-events:none';
    dialog.append(hint);
    setTimeout(() => hint.remove(), 5000);
  }

  async function attach({ composer, button, gallery, zone }, transfer) {
    // LinkedIn can leave old file inputs on the page after the editor closes.
    const previous = new Set(button ? document.querySelectorAll('input[type="file"]') : []);
    let picker;
    function interceptPicker(event) {
      if (event.isTrusted || !isMediaInput(event.target) || previous.has(event.target)) return;
      event.preventDefault();
      picker = event.target;
    }

    if (button) {
      window.addEventListener('click', interceptPicker, true);
      try {
        button.click();
        const deadline = performance.now() + 4000;
        do {
          await wait(50);
          if (!composer.open || !composer.isConnected) return;
          if (gallery && (!gallery.open || !gallery.isConnected)) return;
          zone = gallery ? gallery.querySelector(dropZone) : document.querySelector('dialog[open] ' + dropZone);
        } while (!zone && performance.now() < deadline);
        // Add opens a new drop area and can trigger a picker just after rendering it.
        if (gallery && zone && !picker) await wait(100);
      } finally {
        window.removeEventListener('click', interceptPicker, true);
      }
    }

    if (!zone) return showHint(gallery || composer);
    const dialog = zone.closest('dialog[open]');
    if (!dialog || !zone.isConnected) return;
    if (!gallery && picker?.isConnected) {
      selectFile(picker, transfer);
    } else {
      const accepted = drop(zone, transfer);
      // Never send the file a second time after the page accepted the drop.
      if (!accepted) {
        await wait(500);
        if (!zone.isConnected || !dialog.open || zone.querySelector('button:disabled')) return;
        const inputs = picker?.isConnected ? [picker] : [...document.querySelectorAll('input[type="file"]')]
          .filter(input => isMediaInput(input) && !previous.has(input));
        if (inputs.length !== 1) return showHint(dialog);
        selectFile(inputs[0], transfer);
      }
    }
    for (let i = 0; i < 20; i++) {
      if (!zone.isConnected || !dialog.open) return;
      await wait(100);
    }
    if (zone.isConnected && !zone.querySelector('button:disabled')) showHint(dialog);
  }

  window.addEventListener('paste', event => {
    const target = destination(event.target);
    if (!target) return;
    const files = event.clipboardData?.files;
    if (files?.length !== 1 || !imageTypes.has(files[0].type)) return;

    // The clipboard's FileList is only available during the paste event.
    const transfer = new DataTransfer();
    transfer.items.add(files[0]);
    event.preventDefault();
    event.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    attach(target, transfer)
      .catch(() => showHint(target.gallery || document.querySelector('dialog[open] ' + dropZone)?.closest('dialog') || target.composer))
      .finally(() => { busy = false; });
  }, true);
})();
