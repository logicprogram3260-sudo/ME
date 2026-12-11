const INSTAGRAM_USERNAME = "abu_thahir_mt";
const FALLBACK_FOLLOWERS = "8.9K";

const shareButton = document.querySelector("#share-button");
const toast = document.querySelector("#toast");
const followerCount = document.querySelector("#follower-count");
const deepDiveDialog = document.querySelector("#deep-dive-dialog");
const deepDiveTrigger = document.querySelector("#deep-dive-trigger");
const closeDeepDiveButton = document.querySelector("#close-deep-dive");
const projectsDialog = document.querySelector("#projects-dialog");
const projectsTrigger = document.querySelector("#projects-trigger");
const closeProjectsButton = document.querySelector("#close-projects");
const shareDialog = document.querySelector("#share-dialog");
const closeShareButton = document.querySelector("#close-share");
const shareUrlInput = document.querySelector("#share-url");
const shareQr = document.querySelector("#share-qr");
const shareQrError = document.querySelector("#share-qr-error");
const whatsappShare = document.querySelector("#share-whatsapp");
const xShare = document.querySelector("#share-x");
const linkedInShare = document.querySelector("#share-linkedin");
const nativeShareButton = document.querySelector("#native-share");
const copyShareButton = document.querySelector("#copy-share-url");
const copyShareLabel = document.querySelector("#copy-share-label");
const shareCopyStatus = document.querySelector("#share-copy-status");
const liveTime = document.querySelector("#live-time");
let toastTimer;
let copyResetTimer;
const istTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  hour12: true
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2400);
}

function updateLiveTime() {
  liveTime.textContent = `${istTimeFormatter.format(new Date())} IST`;
}

function markShareUrlCopied() {
  shareCopyStatus.textContent = "";
  copyShareButton.classList.add("copied");
  copyShareLabel.textContent = "Copied!";
  window.clearTimeout(copyResetTimer);
  copyResetTimer = window.setTimeout(() => {
    copyShareButton.classList.remove("copied");
    copyShareLabel.textContent = "Copy";
  }, 2000);
}

async function copyShareUrl() {
  try {
    await navigator.clipboard.writeText(shareUrlInput.value);
    markShareUrlCopied();
  } catch {
    shareCopyStatus.textContent = "Couldn't copy link. Select and copy the URL manually.";
  }
}

async function updateInstagramFollowerCount() {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 4000);

  try {
    const url = `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(INSTAGRAM_USERNAME)}`;
    const response = await fetch(url, { signal: controller.signal, credentials: "omit" });
    if (!response.ok) return;

    const profile = await response.json();
    const user = profile?.data?.user ?? profile?.user;
    const count = Number(user?.follower_count ?? user?.edge_followed_by?.count);
    if (Number.isFinite(count) && count >= 0) {
      followerCount.textContent = `${new Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1
      }).format(count)} followers`;
    }
  } catch {
    followerCount.textContent = `${FALLBACK_FOLLOWERS} followers`;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

followerCount.textContent = `${FALLBACK_FOLLOWERS} followers`;
updateInstagramFollowerCount();
updateLiveTime();
window.setInterval(updateLiveTime, 60_000);

shareButton.addEventListener("click", () => {
  const pageUrl = window.location.href;
  const encodedUrl = encodeURIComponent(pageUrl);
  shareUrlInput.value = pageUrl;
  shareQr.hidden = false;
  shareQrError.hidden = true;
  shareQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodedUrl}`;
  shareQr.onerror = () => {
    shareQr.hidden = true;
    shareQrError.hidden = false;
  };
  shareQr.onload = () => {
    shareQr.hidden = false;
    shareQrError.hidden = true;
  };
  whatsappShare.href = `https://api.whatsapp.com/send?text=Check%20out%20my%20portfolio:%20${encodedUrl}`;
  xShare.href = `https://twitter.com/intent/tweet?url=${encodedUrl}`;
  linkedInShare.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  copyShareButton.classList.remove("copied");
  copyShareLabel.textContent = "Copy";
  shareCopyStatus.textContent = "";
  window.clearTimeout(copyResetTimer);
  if (!shareDialog.open) shareDialog.showModal();
});
copyShareButton.addEventListener("click", copyShareUrl);
nativeShareButton.addEventListener("click", async () => {
  if (typeof navigator.share !== "function") {
    await copyShareUrl();
    return;
  }

  try {
    await navigator.share({
      title: document.title,
      text: "Check out my portfolio:",
      url: shareUrlInput.value
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    await copyShareUrl();
  }
});

deepDiveTrigger.addEventListener("click", (event) => {
  event.preventDefault();
  if (!deepDiveDialog.open) deepDiveDialog.showModal();
});
closeDeepDiveButton.addEventListener("click", () => deepDiveDialog.close());
deepDiveDialog.addEventListener("click", (event) => {
  if (event.target === deepDiveDialog) deepDiveDialog.close();
});
projectsTrigger.addEventListener("click", (event) => {
  event.preventDefault();
  if (!projectsDialog.open) projectsDialog.showModal();
});
closeProjectsButton.addEventListener("click", () => projectsDialog.close());
projectsDialog.addEventListener("click", (event) => {
  if (event.target === projectsDialog) projectsDialog.close();
});
closeShareButton.addEventListener("click", () => shareDialog.close());
shareDialog.addEventListener("click", (event) => {
  if (event.target === shareDialog) shareDialog.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && deepDiveDialog.open) deepDiveDialog.close();
  if (event.key === "Escape" && projectsDialog.open) projectsDialog.close();
  if (event.key === "Escape" && shareDialog.open) shareDialog.close();
});
