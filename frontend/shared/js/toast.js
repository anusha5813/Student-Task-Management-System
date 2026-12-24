
// =============================================
// REUSABLE TOAST NOTIFICATION SYSTEM
// =============================================

function showToast(message, type = "success") {

    let container = document.getElementById("toast-container");

    // CREATE TOAST CONTAINER IF IT DOES NOT EXIST
    if (!container) {

        container = document.createElement("div");

        container.id = "toast-container";

        document.body.appendChild(container);

    }

    // CREATE TOAST ELEMENT
    const toast = document.createElement("div");

    toast.className = `custom-toast toast-${type}`;

    // SELECT ICON
    const icons = {
        success: "bi-check-circle-fill",
        error: "bi-x-circle-fill",
        warning: "bi-exclamation-triangle-fill",
        info: "bi-info-circle-fill"
    };

    const iconClass = icons[type] || icons.info;

    // CREATE ICON
    const icon = document.createElement("i");

    icon.className = `bi ${iconClass} toast-icon`;

    // CREATE MESSAGE
    const text = document.createElement("span");

    text.className = "toast-message";

    text.textContent = message;

    // CREATE CLOSE BUTTON
    const closeButton = document.createElement("button");

    closeButton.type = "button";

    closeButton.className = "toast-close";

    closeButton.innerHTML = "&times;";

    closeButton.setAttribute("aria-label", "Close notification");

    // ADD ELEMENTS
    toast.append(icon, text, closeButton);

    container.appendChild(toast);

    // SHOW TOAST
    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    // REMOVE TOAST
    function removeToast() {

        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 300);

    }

    closeButton.addEventListener("click", removeToast);

    // AUTOMATICALLY DISMISS AFTER 3.5 SECONDS
    setTimeout(removeToast, 3500);

}
