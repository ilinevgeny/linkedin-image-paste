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

  function destination(target) {
    if (!(target instanceof Element)) return;
    const composer = document.querySelector('dialog[open]:has(' + editor + ')');
    if (!composer) return;

    // After a click on blank space Chrome can target the body for a paste.
    const dialog = target.closest('dialog[open]');
    const zone = target === document.body
      ? document.querySelector('dialog:modal ' + dropZone)
      : dialog?.querySelector(dropZone);
    if (zone && !target.closest('input, textarea, [contenteditable="true"], [role="textbox"]')) {
      return { composer, zone };
    }
    if (dialog !== composer || !target.closest(editor)) return;
    const button = mediaButton(composer);
    if (button && !button.disabled && button.getAttribute('aria-disabled') !== 'true') {
      return { composer, button };
    }
  }

  function isMediaInput(element) {
    return element instanceof HTMLInputElement && element.type === 'file' && element.multiple &&
      element.accept.includes('image/png') && element.accept.includes('video/') && !element.disabled;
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

  async function attach({ composer, button, zone }, transfer) {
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
          zone = document.querySelector('dialog[open] ' + dropZone);
        } while (!zone && performance.now() < deadline);
      } finally {
        window.removeEventListener('click', interceptPicker, true);
      }
    }

    if (!zone) return showHint(composer);
    const dialog = zone.closest('dialog[open]');
    if (!dialog || !zone.isConnected) return;
    if (picker?.isConnected) {
      selectFile(picker, transfer);
    } else {
      const accepted = drop(zone, transfer);
      // Never send the file a second time after the page accepted the drop.
      if (!accepted) {
        await wait(500);
        if (!zone.isConnected || !dialog.open || zone.querySelector('button:disabled')) return;
        const inputs = [...document.querySelectorAll('input[type="file"]')]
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
      .catch(() => showHint(document.querySelector('dialog[open] ' + dropZone)?.closest('dialog') || target.composer))
      .finally(() => { busy = false; });
  }, true);
})();
