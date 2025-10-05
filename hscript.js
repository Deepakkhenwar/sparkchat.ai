const form = document.getElementById("feedbackForm");
const formMessage = document.getElementById("formMessage");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  formMessage.style.display = "none";

  const formData = new FormData(form);

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: formData
    });

    if (response.ok) {
      form.reset();
      formMessage.style.display = "block";
      formMessage.style.color = "#4effb9";
      formMessage.textContent = "✅ Feedback submitted successfully! We appreciate you taking the time to give a rating. If you ever need more support, don't hesitate to get in touch!";
    } else {
      throw new Error("Submission failed");
    }
  } catch (error) {
    formMessage.style.display = "block";
    formMessage.style.color = "#ff4e4e";
    formMessage.textContent = "❌ Failed to submit. Please try again. 😔";
  }
});
