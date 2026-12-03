/**
 * ============================================================================
 * ADMIN LOGIN CONTROLLER — SIM-DORM UPI (admin-portal/login.js)
 * ============================================================================
 */
(function () {
  function showAlert(type, message) {
    const box = document.getElementById("loginAlertBox");
    box.className = `login-alert ${type === "error" ? "alert-error" : "alert-success"}`;
    box.textContent = message;
    box.classList.remove("hidden");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const identifierInput = document.getElementById("loginIdentifier");
    const passwordInput = document.getElementById("loginPassword");
    const alertBox = document.getElementById("loginAlertBox");

    document.querySelectorAll(".demo-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        identifierInput.value = chip.dataset.email;
        passwordInput.value = chip.dataset.pass;
        alertBox.classList.add("hidden");
        identifierInput.focus();
      });
    });

    document.getElementById("togglePwdBtn").addEventListener("click", () => {
      passwordInput.type = passwordInput.type === "password" ? "text" : "password";
    });

    document.getElementById("adminLoginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("loginSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Memverifikasi...";

      const res = await MockBackend.authenticateAdmin({
        identifier: identifierInput.value,
        password: passwordInput.value
      });

      if (res.status === 200) {
        const targetScreen = res.data.user.activeModule;
        showAlert("success", res.message);
        setTimeout(() => {
          window.location.href = `index.html#${targetScreen}`;
        }, 300);
      } else {
        submitBtn.disabled = false;
        submitBtn.textContent = "Masuk ke Workspace";
        showAlert("error", res.message);
      }
    });
  });
})();
