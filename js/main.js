
const LEAD_ENDPOINT = "/api/lead"; 
// Add your Formspree endpoint, Make webhook, or backend API URL.
// Example: const LEAD_ENDPOINT = "https://hook.us1.make.com/xxxx";

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!form.matches("[data-lead-form]")) return;

  event.preventDefault();

  const button = form.querySelector("button[type='submit']");
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = "Submitting...";

  const payload = Object.fromEntries(new FormData(form).entries());
  payload.page = window.location.pathname;
  payload.submitted_at = new Date().toISOString();

  try {
    if (LEAD_ENDPOINT) {
      const response = await fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("Lead submission failed");
    } else {
      localStorage.setItem("gph_latest_lead", JSON.stringify(payload));
      console.log("Lead endpoint is empty. Saved test lead locally:", payload);
    }

    // Add tracking after success:
    // gtag('event', 'conversion', {'send_to': 'AW-XXXX/YYYY'});
    // fbq('track', 'Lead');

    window.location.href = "thank-you.html";
  } catch (error) {
    alert("Something went wrong. Please try again or contact us directly.");
    button.disabled = false;
    button.textContent = originalText;
  }
});
