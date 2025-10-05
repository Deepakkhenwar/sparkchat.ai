// Simple submit alert
document.querySelector('.donor-form').onsubmit = function(e){
  e.preventDefault();
  alert("Thanks for submitting your donation info! This is a demo and no data is sent.");
}