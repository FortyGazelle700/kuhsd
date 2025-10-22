// Links to DOM elements
const downloadLink = /** @type {HTMLAnchorElement} */ (
  document.getElementById("download-link")
);

const copyButton = /** @type {HTMLButtonElement} */ (
  document.getElementById("copy")
);

const pngButton = /** @type {HTMLButtonElement} */ (
  document.getElementById("png")
);

const pdfButton = /** @type {HTMLButtonElement} */ (
  document.getElementById("pdf")
);

const printButton = /** @type {HTMLButtonElement} */ (
  document.getElementById("print")
);

const takePhotoModal = /** @type {HTMLDivElement} */ (
  document.getElementById("take-photo")
);

const removeBgButton = /** @type {HTMLButtonElement} */ (
  document.getElementById("remove-bg")
);

const captureButton = /** @type {HTMLButtonElement} */ (
  document.getElementById("capture")
);

const video = /** @type {HTMLVideoElement} */ (
  document.getElementById("webcam")
);

const qr = /** @type {HTMLImageElement} */ (document.getElementById("qr"));

const presetOptions = [
  {
    // name
    "name.align": window.align.CENTER,
    "name.font": window.font.ARIZONIA,
    "name.size": window.size.XLARGE,
    "name.color": "#66490a",
    "name.position": "30",
    // location
    "location.align": window.align.CENTER,
    "location.font": window.font.PERALTA,
    "location.size": window.size.REGULAR,
    "location.color": "#66490a",
    "location.position": "80",
    // label
    "label.align": window.align.CENTER,
    "label.font": window.font.RYE,
    "label.size": window.size.XXLARGE,
    "label.color": "#66490a",
    "label.position": "20",
    // label 2
    "label2.align": window.align.CENTER,
    "label2.font": window.font.RYE,
    "label2.size": window.size.LARGE,
    "label2.color": "#66490a",
    "label2.position": "70",
    // photo
    "photo.align": window.align.CENTER,
    "photo.size": window.size.LARGE,
    "photo.position": "40",
  },
  {
    // name
    "name.align": window.align.CENTER,
    "name.font": window.font.PERALTA,
    "name.size": window.size.XLARGE,
    "name.color": "#66490a",
    "name.position": "90",
    // location
    "location.align": window.align.CENTER,
    "location.font": window.font.SMOKUM,
    "location.size": window.size.LARGE,
    "location.color": "#66490a",
    "location.position": "80",
    // label
    "label.align": window.align.CENTER,
    "label.font": window.font.ARBRUTUS,
    "label.size": window.size.XXLARGE,
    "label.color": "#66490a",
    "label.position": "20",
    // label 2
    "label2.align": window.align.CENTER,
    "label2.font": window.font.SKOKUM,
    "label2.size": window.size.LARGE,
    "label2.color": "#66490a",
    "label2.position": "30",
    // photo
    "photo.align": window.align.CENTER,
    "photo.size": window.size.XXLARGE,
    "photo.position": "40",
  },
];

const presetButtons = document.querySelectorAll("[data-preset]");

// Clickable actions
presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const preset = button.getAttribute("data-preset");
    if (preset) {
      const options = presetOptions[Number(preset) - 1];
      window.forceSetOptions(options);
      setTimeout(() => {
        window.forceSetOptions(options);
      }, 1000);
    }
  });
});

copyButton.addEventListener("click", async () => {
  const status = copyButton.querySelector(".status");
  const url = new URL(window.location.href);
  const req = await fetch("/api/options", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(window.options),
  });
  url.searchParams.set("code", await req.text());
  try {
    status.classList.add("active");
    await navigator.clipboard.writeText(url.toString());
    setTimeout(() => {
      status.classList.remove("active");
    }, 2000);
  } catch (err) {
    console.error("Failed to copy: ", err);
  }

  const qrReq = await fetch(`/api/qr?text=${url.toString()}`);

  const result = await qrReq.text();

  qr.src = result;
});

pngButton.addEventListener("click", async () => {
  const canvas = /** @type {HTMLCanvasElement} */ (
    document.getElementById("canvas")
  );
  canvas.toBlob((blob) => {
    console.log("blob");
    if (blob) {
      download(blob, "wanted-poster.png");
    }
  });
});

pdfButton.addEventListener("click", async () => {
  const canvas = /** @type {HTMLCanvasElement} */ (
    document.getElementById("canvas")
  );
  const file = new File([canvas.toDataURL("image/png")], "wanted-poster.png", {
    type: "image/png",
  });

  const req = await fetch("/api/pdf", {
    method: "POST",
    body: file,
  });

  const blob = await req.blob();
  download(blob, "wanted-poster.pdf");
});

printButton.addEventListener("click", async () => {
  window.print();
});

takePhotoModal.addEventListener("beforetoggle", (evt) => {
  if (evt.newState == "open") {
    startCamera();
  } else {
    stopCamera();
  }
});

captureButton.addEventListener("click", () => {
  capture();
});

removeBgButton.addEventListener("click", async () => {
  const status = removeBgButton.querySelector(".status");

  status.classList.add("active");
  removeBgButton.disabled = true;
  try {
    const req = await fetch("/api/remove-bg", {
      method: "POST",
      body: window.options["photo.upload"],
    });
    if (!req.ok) {
      throw new Error(`HTTP error! status: ${req.status}`);
    }
    const res = await req.text();
    if (res) {
      window.setOption("photo.upload", res);
    }
  } catch (err) {
    console.error("Error removing background: ", err);
  } finally {
    status.classList.remove("active");
    removeBgButton.disabled = false;
  }
});

/**
 * @param {Blob} blob
 * @param {string} filename
 */
function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  downloadLink.href = url;
  downloadLink.download = filename;
  downloadLink.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
  } catch (err) {
    console.error("Error accessing webcam: ", err);
  }
}

function stopCamera() {
  const stream = video.srcObject;
  if (stream) {
    const tracks = stream.getTracks();
    tracks.forEach((track) => track.stop());
    video.srcObject = null;
  }
}

function capture() {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext("2d");
  if (context) {
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/png");
    takePhotoModal.hidePopover();
    window.setOption("photo.upload", dataUrl);
  }
  canvas.remove();
}
