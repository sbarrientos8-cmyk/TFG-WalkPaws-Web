const fileUploaderTemplate = document.createElement('template');
fileUploaderTemplate.innerHTML = `
  <link rel="stylesheet" href="components/fileUploader/fileUploader.css">

  <div class="uploader-root">

    <input type="file" id="file-input" style="display:none"/>

    <div class="drop-zone" id="drop-zone" tabindex="0" role="button" aria-label="Subir archivo">

      <!-- ── IDLE ─────────────────────────────────────── -->
      <div class="idle-state" id="idle-state">
        <div class="upload-icon-wrap" id="upload-icon-wrap"></div>
        <span class="idle-label" id="idle-label"></span>
        <span class="idle-hint"  id="idle-hint"></span>
      </div>

      <!-- ── PREVIEW IMAGEN ───────────────────────────── -->
      <div class="preview-image" id="preview-image">
        <img id="preview-img" src="" alt="Preview" />
        <div class="preview-image__overlay">
          <div class="preview-image__info">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                 stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span id="preview-img-name"></span>
            <span id="preview-img-size" class="preview-image__size"></span>
          </div>
          <div class="preview-image__actions">
            <button class="btn btn-change" id="btn-change-img">Cambiar</button>
            <button class="btn btn-remove" id="btn-remove-img">Eliminar</button>
          </div>
        </div>
      </div>

      <!-- ── PREVIEW DOCUMENTO ────────────────────────── -->
      <div class="preview-doc" id="preview-doc">
        <div class="preview-doc__icon" id="preview-doc-icon"></div>
        <div class="preview-doc__info">
          <span class="preview-doc__name" id="preview-doc-name"></span>
          <span class="preview-doc__meta" id="preview-doc-meta"></span>
          <div class="preview-doc__check">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                 stroke="#22c55e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>Archivo listo</span>
          </div>
        </div>
        <div class="preview-doc__actions">
          <button class="btn btn-change" id="btn-change-doc">Cambiar</button>
          <button class="btn btn-remove" id="btn-remove-doc">Eliminar</button>
        </div>
      </div>

    </div>

    <div class="error-msg" id="error-msg"></div>

  </div>
`;

// ─── SVG íconos idle ───────────────────────────────────────────────────────────

const IDLE_ICONS = {
  image: `
    <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M29 27a7 7 0 0 0-1.4-13.8 10.5 10.5 0 1 0-17 9.8"
            stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="17,30 22,25 27,30"
                stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="22" y1="25" x2="22" y2="38"
            stroke="#22c55e" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

  pdf: `
    <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="7" y="3" width="22" height="30" rx="3" stroke="#ef4444" stroke-width="2"/>
      <path d="M29 3 L37 11" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
      <rect x="29" y="3" width="8" height="8" rx="1" stroke="#ef4444" stroke-width="2"/>
      <line x1="12" y1="15" x2="24" y2="15" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="12" y1="20" x2="24" y2="20" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="12" y1="25" x2="18" y2="25" stroke="#ef4444" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,

  document: `
    <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="7" y="3" width="22" height="30" rx="3" stroke="#6366f1" stroke-width="2"/>
      <line x1="12" y1="13" x2="24" y2="13" stroke="#6366f1" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="12" y1="18" x2="24" y2="18" stroke="#6366f1" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="12" y1="23" x2="24" y2="23" stroke="#6366f1" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="12" y1="28" x2="18" y2="28" stroke="#6366f1" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,

  generic: `
    <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="7" y="3" width="22" height="30" rx="3" stroke="#8b5cf6" stroke-width="2"/>
      <line x1="12" y1="13" x2="24" y2="13" stroke="#8b5cf6" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="12" y1="18" x2="24" y2="18" stroke="#8b5cf6" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="12" y1="23" x2="18" y2="23" stroke="#8b5cf6" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
};

// ─── SVG íconos para preview de documentos ────────────────────────────────────

const DOC_ICONS = {
  pdf: (_name) => `
    <svg viewBox="0 0 48 60" width="48" height="60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="60" rx="6" fill="#fff0f0"/>
      <rect width="48" height="60" rx="6" stroke="#fca5a5" stroke-width="1.5"/>
      <path d="M30 0 L48 18 L30 18 Z" fill="#ffd6d6"/>
      <text x="24" y="43" text-anchor="middle" font-size="11" font-weight="700"
            fill="#ef4444" font-family="Inter,sans-serif">PDF</text>
    </svg>`,

  document: (name) => {
    const ext = (name.split('.').pop() || 'DOC').toUpperCase().slice(0, 4);
    return `
    <svg viewBox="0 0 48 60" width="48" height="60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="60" rx="6" fill="#eef2ff"/>
      <rect width="48" height="60" rx="6" stroke="#a5b4fc" stroke-width="1.5"/>
      <path d="M30 0 L48 18 L30 18 Z" fill="#c7d2fe"/>
      <text x="24" y="43" text-anchor="middle" font-size="10" font-weight="700"
            fill="#6366f1" font-family="Inter,sans-serif">${ext}</text>
    </svg>`;
  },

  generic: (name) => {
    const ext = (name.split('.').pop() || 'FILE').toUpperCase().slice(0, 4);
    return `
    <svg viewBox="0 0 48 60" width="48" height="60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="60" rx="6" fill="#f5f3ff"/>
      <rect width="48" height="60" rx="6" stroke="#c4b5fd" stroke-width="1.5"/>
      <path d="M30 0 L48 18 L30 18 Z" fill="#ddd6fe"/>
      <text x="24" y="43" text-anchor="middle" font-size="10" font-weight="700"
            fill="#8b5cf6" font-family="Inter,sans-serif">${ext}</text>
    </svg>`;
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

function resolveFileKind(mimeType) {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType.includes('word') || mimeType.includes('document') || mimeType.startsWith('text/'))
    return 'document';
  return 'generic';
}

// ─── Web Component ─────────────────────────────────────────────────────────────

class FileUploader extends HTMLElement {

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(fileUploaderTemplate.content.cloneNode(true));
    this._file = null;
    this._previewUrl = null;
  }

  static get observedAttributes() {
    return ['label', 'hint', 'accept', 'max-size'];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal !== newVal) this._syncAttributes();
  }

  // ── Getters de atributos ──────────────────────────────────────────────────────

  get label() { return this.getAttribute('label') || 'Seleccionar archivo o arrástralo aquí'; }
  get hint() { return this.getAttribute('hint') || ''; }
  get accept() { return this.getAttribute('accept') || '*/*'; }
  get maxSize() { return parseFloat(this.getAttribute('max-size') || '10'); }

  // ── Ciclo de vida ─────────────────────────────────────────────────────────────

  connectedCallback() {
    this._syncAttributes();
    this._bindEvents();
    this._setState('idle');
  }

  disconnectedCallback() { }

  // ── Sincronizar atributos → DOM ───────────────────────────────────────────────

  _syncAttributes() {
    const sr = this.shadowRoot;
    sr.getElementById('file-input').accept = this.accept;
    sr.getElementById('idle-label').textContent = this.label;
    sr.getElementById('idle-hint').textContent = this.hint;

    const kind = this._kindFromAccept(this.accept);
    sr.getElementById('upload-icon-wrap').innerHTML = IDLE_ICONS[kind] || IDLE_ICONS.generic;
  }

  _kindFromAccept(accept) {
    if (!accept || accept === '*/*') return 'generic';
    const types = accept.split(',').map(s => s.trim());
    if (types.some(t => t === 'application/pdf')) return 'pdf';
    if (types.some(t => t.startsWith('image/'))) return 'image';
    if (types.some(t => t.includes('word') || t.includes('document') || t.startsWith('text/')))
      return 'document';
    return 'generic';
  }

  // ── Eventos ───────────────────────────────────────────────────────────────────

  _bindEvents() {
    const sr = this.shadowRoot;
    const dropZone = sr.getElementById('drop-zone');
    const fileInput = sr.getElementById('file-input');

    dropZone.addEventListener('click', (e) => {
      if (e.target.closest('.btn')) return;
      this._ripple(e);
      fileInput.click();
    });

    dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') fileInput.click();
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files[0]) this.handleFile(fileInput.files[0]);
    });

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
    ['dragleave', 'dragend'].forEach(ev =>
      dropZone.addEventListener(ev, () => dropZone.classList.remove('drag-over'))
    );
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      if (e.dataTransfer.files[0]) this.handleFile(e.dataTransfer.files[0]);
    });

    sr.getElementById('btn-change-img').addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
    sr.getElementById('btn-remove-img').addEventListener('click', (e) => { e.stopPropagation(); this.clear(); });
    sr.getElementById('btn-change-doc').addEventListener('click', (e) => { e.stopPropagation(); fileInput.click(); });
    sr.getElementById('btn-remove-doc').addEventListener('click', (e) => { e.stopPropagation(); this.clear(); });
  }

  // ── Ripple ────────────────────────────────────────────────────────────────────

  _ripple(e) {
    const dz = this.shadowRoot.getElementById('drop-zone');
    const rect = dz.getBoundingClientRect();
    const size = Math.max(dz.offsetWidth, dz.offsetHeight) * 1.5;
    const el = document.createElement('span');
    el.className = 'ripple';
    el.style.cssText = `width:${size}px;height:${size}px;`
      + `left:${e.clientX - rect.left - size / 2}px;`
      + `top:${e.clientY - rect.top - size / 2}px`;
    dz.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }

  // ── Manejo de archivos ────────────────────────────────────────────────────────

  handleFile(file) {
    const allowed = this.accept.split(',').map(s => s.trim());
    const typeOk = allowed.some(a => {
      if (a === '*/*') return true;
      if (a.endsWith('/*')) return file.type.startsWith(a.replace('/*', ''));
      return file.type === a;
    });

    if (!typeOk) {
      this._showError(`Formato no permitido. Tipos aceptados: ${this.accept}`);
      return;
    }

    const sizeMB = file.size / 1048576;
    if (sizeMB > this.maxSize) {
      this._showError(`Archivo demasiado grande (${sizeMB.toFixed(1)} MB). Máximo: ${this.maxSize} MB.`);
      return;
    }

    this._clearError();

    const kind = resolveFileKind(file.type);
    kind === 'image' ? this._showImagePreview(file) : this._showDocPreview(file, kind);
  }

  _showImagePreview(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      this._file = file;
      this._previewUrl = ev.target.result;

      const sr = this.shadowRoot;
      sr.getElementById('preview-img').src = this._previewUrl;
      sr.getElementById('preview-img-name').textContent = file.name;
      sr.getElementById('preview-img-size').textContent = formatBytes(file.size);

      this._setState('image');
      this._dispatch('file-selected', { file, dataUrl: this._previewUrl, kind: 'image' });
    };
    reader.readAsDataURL(file);
  }

  _showDocPreview(file, kind) {
    this._file = file;
    this._previewUrl = null;

    const sr = this.shadowRoot;
    const iconFn = DOC_ICONS[kind] || DOC_ICONS.generic;
    sr.getElementById('preview-doc-icon').innerHTML = iconFn(file.name);
    sr.getElementById('preview-doc-name').textContent = file.name;
    sr.getElementById('preview-doc-meta').textContent = formatBytes(file.size);
    sr.querySelector('.preview-doc__actions').style.display = '';

    this._setState('doc');
    this._dispatch('file-selected', { file, dataUrl: null, kind });
  }

  // ── Cambio de estado visual ───────────────────────────────────────────────────

  _setState(state) {
    const sr = this.shadowRoot;
    const idle = sr.getElementById('idle-state');
    const img = sr.getElementById('preview-image');
    const doc = sr.getElementById('preview-doc');
    const dz = sr.getElementById('drop-zone');

    idle.style.display = 'none';
    img.style.display = 'none';
    doc.style.display = 'none';
    dz.classList.remove('has-preview', 'has-preview--doc');

    if (state === 'idle') {
      idle.style.display = 'flex';
    } else if (state === 'image') {
      img.style.display = 'block';
      dz.classList.add('has-preview');
    } else if (state === 'doc') {
      doc.style.display = 'flex';
      dz.classList.add('has-preview', 'has-preview--doc');
    }
  }

  // ── API pública ───────────────────────────────────────────────────────────────

  getFile() { return this._file; }
  getDataUrl() { return this._previewUrl; }

  setDocumentPreview(name, meta = 'Documento subido') {
    if (!name) {
      this.clear();
      return;
    }

    this._file = null;
    this._previewUrl = null;

    const sr = this.shadowRoot;
    const iconFn = DOC_ICONS.pdf;
    sr.getElementById('preview-doc-icon').innerHTML = iconFn(name);
    sr.getElementById('preview-doc-name').textContent = name;
    sr.getElementById('preview-doc-meta').textContent = meta;
    sr.querySelector('.preview-doc__actions').style.display = 'none';
    sr.getElementById('file-input').value = '';
    this._clearError();
    this._setState('doc');
  }

  openFileDialog() {
    this.shadowRoot.getElementById('file-input').click();
  }

  clear() {
    this._file = null;
    this._previewUrl = null;
    this.shadowRoot.getElementById('preview-img').src = '';
    this.shadowRoot.getElementById('file-input').value = '';
    this._clearError();
    this._setState('idle');
    this._dispatch('file-removed', {});
  }

  // ── Errores ───────────────────────────────────────────────────────────────────

  _showError(msg) {
    const el = this.shadowRoot.getElementById('error-msg');
    el.textContent = msg;
    el.classList.remove('visible');
    void el.offsetWidth;
    el.classList.add('visible');
  }

  _clearError() {
    const el = this.shadowRoot.getElementById('error-msg');
    el.classList.remove('visible');
    el.textContent = '';
  }

  _dispatch(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }
}

customElements.define('file-uploader', FileUploader);
