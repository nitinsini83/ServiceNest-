document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".needs-validation").forEach((form) => {
    const fields = form.querySelectorAll("input, select, textarea");

    function validateField(field) {
      const message = field.parentElement.querySelector(".validation-message");
      const isValid = field.checkValidity();

      field.classList.toggle("field-invalid", !isValid);
      field.classList.toggle("field-valid", isValid);
      if (message) message.classList.toggle("visible", !isValid);
      return isValid;
    }

    fields.forEach((field) => {
      ["input", "change"].forEach((eventName) => {
        field.addEventListener(eventName, () => {
          if (form.classList.contains("was-validated")) validateField(field);
        });
      });
    });

    form.addEventListener("submit", (event) => {
      form.classList.add("was-validated");
      const formIsValid = Array.from(fields).every(validateField);

      if (!formIsValid) {
        event.preventDefault();
        form.querySelector(":invalid")?.focus();
      }
    });
  });

  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = button.parentElement.querySelector("[data-password-input], [data-password-confirm]");
      if (!input) return;

      const showPassword = input.type === "password";
      input.type = showPassword ? "text" : "password";
      button.textContent = showPassword ? "Hide" : "Show";
      button.setAttribute("aria-label", `${showPassword ? "Hide" : "Show"} password`);
      button.setAttribute("aria-pressed", String(showPassword));
    });
  });

  const signupForm = document.querySelector("[data-signup-form]");
  if (signupForm) {
    const password = signupForm.querySelector("#password");
    const confirmation = signupForm.querySelector("[data-password-confirm]");
    const error = signupForm.querySelector("[data-confirm-error]");

    const validatePasswordMatch = () => {
      const matches = !confirmation.value || password.value === confirmation.value;
      confirmation.setCustomValidity(matches ? "" : "Passwords must match.");
      if (error) {
        error.hidden = matches;
        error.classList.toggle("visible", !matches && confirmation.value.length > 0);
      }
    };

    password.addEventListener("input", validatePasswordMatch);
    confirmation.addEventListener("input", validatePasswordMatch);
    signupForm.addEventListener("submit", (event) => {
      validatePasswordMatch();
      if (!signupForm.checkValidity()) {
        event.preventDefault();
        signupForm.reportValidity();
      }
    });
  }

  document.querySelectorAll("[data-image-input]").forEach((input) => {
    const preview = document.querySelector(input.dataset.imagePreview || "[data-image-preview]");
    const uploadError = input.parentElement.querySelector("[data-upload-error]");
    const maxFiles = Number(input.dataset.maxFiles);
    const maxSize = Number(input.dataset.maxSize);
    let previewUrls = [];

    input.addEventListener("change", () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls = [];
      if (preview) preview.replaceChildren();

      const files = Array.from(input.files || []);
      let errorMessage = "";
      if (files.length > maxFiles) {
        errorMessage = `Select no more than ${maxFiles} ${maxFiles === 1 ? "image" : "images"}.`;
      } else if (files.some((file) => file.size > maxSize)) {
        errorMessage = "Each image must be 10 MB or smaller.";
      }

      input.setCustomValidity(errorMessage);
      if (uploadError) {
        uploadError.textContent = errorMessage;
        uploadError.hidden = !errorMessage;
      }

      if (preview && !errorMessage) {
        files.forEach((file) => {
          const url = URL.createObjectURL(file);
          previewUrls.push(url);

          const item = document.createElement("div");
          item.className = "image-preview-item";
          const image = document.createElement("img");
          image.src = url;
          image.alt = file.name;
          const caption = document.createElement("span");
          caption.textContent = file.name;
          item.append(image, caption);
          preview.append(item);
        });
      }
    });
  });

  const navToggle = document.querySelector(".nav-toggle");
  const navContent = document.querySelector(".nav-content");
  if (navToggle && navContent) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navContent.classList.toggle("is-open", !expanded);
    });

    navContent.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        navContent.classList.remove("is-open");
      });
    });
  }

  document.querySelectorAll(".flash-close").forEach((button) => {
    button.addEventListener("click", () => button.closest(".custom-flash")?.remove());
  });

  document.querySelectorAll(".custom-flash.alert-success").forEach((alert) => {
    window.setTimeout(() => {
      alert.classList.add("is-dismissing");
      window.setTimeout(() => alert.remove(), 220);
    }, 6000);
  });
});
