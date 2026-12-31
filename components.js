/* ==========================================================================
   RhymeTime Reusable UI Components
   - <app-text-input> : Accessible labeled input with optional password toggle
   - <app-button>     : Calm themed button / link button
   Uses design tokens from bedtime-theme.css
   ========================================================================== */

class AppTextInput extends HTMLElement {
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;

    const id = this.getAttribute("input-id") || `input-${Math.random().toString(36).slice(2, 8)}`;
    const label = this.getAttribute("label") || "";
    const type = this.getAttribute("type") || "text";
    const name = this.getAttribute("name") || id;
    const placeholder = this.getAttribute("placeholder") || "";
    const autocomplete = this.getAttribute("autocomplete") || "off";
    const hint = this.getAttribute("hint") || "";
    const required = this.hasAttribute("required");
    const showToggle = type === "password" && this.hasAttribute("show-toggle");

    this.classList.add("app-field");

    const wrapper = document.createElement("div");
    wrapper.style.marginBottom = "var(--space-4)";

    if (label) {
      const labelEl = document.createElement("label");
      labelEl.htmlFor = id;
      labelEl.textContent = label;
      labelEl.style.display = "block";
      labelEl.style.fontSize = "var(--text-sm)";
      labelEl.style.fontWeight = "var(--font-weight-medium)";
      labelEl.style.color = "var(--color-text-secondary)";
      labelEl.style.marginBottom = "var(--space-2)";
      wrapper.appendChild(labelEl);
    }

    const inputRow = document.createElement("div");
    inputRow.style.position = "relative";
    inputRow.style.display = "flex";
    inputRow.style.alignItems = "center";

    const input = document.createElement("input");
    input.id = id;
    input.name = name;
    input.type = type;
    input.className = "input";
    input.placeholder = placeholder;
    input.autocomplete = autocomplete;
    input.style.width = "100%";
    input.style.maxWidth = "100%";
    input.style.minHeight = "46px";
    if (required) {
      input.required = true;
      input.setAttribute("aria-required", "true");
    }
    if (hint) {
      input.setAttribute("aria-describedby", `${id}-hint`);
    }
    if (showToggle) {
      input.style.paddingRight = "4.5rem";
    }

    inputRow.appendChild(input);

    if (showToggle) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.textContent = "Show";
      toggle.setAttribute("aria-label", `Show ${label || "password"}`);
      toggle.setAttribute("aria-pressed", "false");
      toggle.setAttribute("aria-controls", id);
      Object.assign(toggle.style, {
        position: "absolute",
        right: "var(--space-2)",
        padding: "var(--space-1) var(--space-3)",
        fontFamily: "var(--font-sans)",
        fontSize: "var(--text-xs)",
        fontWeight: "var(--font-weight-medium)",
        color: "var(--color-lavender-300)",
        backgroundColor: "var(--color-lavender-soft)",
        border: "1px solid transparent",
        borderRadius: "var(--radius-sm)",
        cursor: "pointer",
        transition: "background-color var(--transition-calm), color var(--transition-calm)",
      });

      toggle.addEventListener("click", () => {
        const isHidden = input.type === "password";
        input.type = isHidden ? "text" : "password";
        toggle.textContent = isHidden ? "Hide" : "Show";
        toggle.setAttribute("aria-label", `${isHidden ? "Hide" : "Show"} ${label || "password"}`);
        toggle.setAttribute("aria-pressed", String(isHidden));
      });

      inputRow.appendChild(toggle);
    }

    wrapper.appendChild(inputRow);

    const hintEl = document.createElement("span");
    hintEl.id = `${id}-hint`;
    hintEl.textContent = hint;
    Object.assign(hintEl.style, {
      display: hint ? "block" : "none",
      marginTop: "var(--space-1)",
      fontSize: "var(--text-xs)",
      color: "var(--color-text-muted)",
    });
    wrapper.appendChild(hintEl);

    input.addEventListener("input", () => {
      this.setError("");
    });

    input.addEventListener("focus", () => {
      setTimeout(() => {
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 180);
    });

    this._input = input;
    this._hintEl = hintEl;
    this._defaultHint = hint;

    this.appendChild(wrapper);
  }

  get value() {
    return this._input ? this._input.value : "";
  }

  set value(val) {
    if (this._input) this._input.value = val;
  }

  focusInput() {
    if (this._input) this._input.focus();
  }

  setError(message) {
    if (!this._input || !this._hintEl) return;
    if (message) {
      this._input.style.borderColor = "var(--color-danger)";
      this._input.setAttribute("aria-invalid", "true");
      this._hintEl.textContent = message;
      this._hintEl.style.color = "var(--color-danger)";
      this._hintEl.style.display = "block";
    } else {
      this._input.style.borderColor = "";
      this._input.removeAttribute("aria-invalid");
      this._hintEl.textContent = this._defaultHint;
      this._hintEl.style.color = "var(--color-text-muted)";
      this._hintEl.style.display = this._defaultHint ? "block" : "none";
    }
  }
}

class AppButton extends HTMLElement {
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;

    const variant = this.getAttribute("variant") || "primary";
    const type = this.getAttribute("type") || "button";
    const href = this.getAttribute("href");
    const fullWidth = this.hasAttribute("full-width");
    const text = this.textContent.trim();

    this.textContent = "";

    const el = document.createElement(href ? "a" : "button");
    el.className = `btn btn-${variant}`;
    el.textContent = text;
    el.style.minHeight = "48px";
    el.style.fontSize = "var(--text-base)";

    if (fullWidth) {
      el.style.width = "100%";
      this.style.display = "block";
    }

    if (href) {
      el.href = href;
      el.style.textDecoration = "none";
    } else {
      el.type = type;
    }

    this._el = el;
    this.appendChild(el);
  }
}

customElements.define("app-text-input", AppTextInput);
customElements.define("app-button", AppButton);
