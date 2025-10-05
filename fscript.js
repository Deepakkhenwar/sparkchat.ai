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
      formMessage.style.color = "#000000ff";
      formMessage.textContent = "✅ Feedback submitted successfully! ";
    } else {
      throw new Error("Submission failed");
    }
  } catch (error) {
    formMessage.style.display = "block";
    formMessage.style.color = "#ff4e4e";
    formMessage.textContent = "❌ Failed to submit. Please try again. 😔";
  }
});
