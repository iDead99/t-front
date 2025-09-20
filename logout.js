const btnLogout = document.getElementById("btn-logout");
const btnCancel = document.getElementById("btn-cancel");

document.addEventListener("DOMContentLoaded", () => {
  const accessToken = localStorage.getItem("accessToken");
  if (!accessToken) {
    window.location.href = "login.html";
  }
});

btnLogout.onclick = () => {
  localStorage.removeItem("accessToken");
  window.location.href = "login.html";
};

btnCancel.onclick = () => {
  window.location.href = "overview.html";
};
