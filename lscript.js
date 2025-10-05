const tabSocial = document.getElementById("tab-social");
const tabProjects = document.getElementById("tab-projects");
const socialLinks = document.getElementById("social-links");
const projectsSection = document.getElementById("projects-section");

tabSocial.addEventListener("click", () => {
  tabSocial.classList.add("active");
  tabProjects.classList.remove("active");
  socialLinks.classList.add("active");
  projectsSection.classList.remove("active");
});

tabProjects.addEventListener("click", () => {
  tabProjects.classList.add("active");
  tabSocial.classList.remove("active");
  projectsSection.classList.add("active");
  socialLinks.classList.remove("active");
});

document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.transform = 'scale(1.03)';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'scale(1)';
  });
  card.addEventListener('click', () => {
    alert(card.querySelector('.project-info h4').innerText + ' (Demo Project Card Clicked)');
  });
});
