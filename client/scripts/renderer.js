/** @enum {string} */
const align = {
  START: "start",
  CENTER: "center",
  END: "end",
};

/** @enum {string} */
const font = {
  ARIAL: "Arial",
  RYE: "Rye",
  ARBUTUS: "Arbutus",
  ARIZONIA: "Arizonia",
  DIPLOMATA: "Diplomata",
  EWERT: "Ewert",
  PERALTA: "Peralta",
  RANCHO: "Rancho",
  SANSCREEK: "Sancreek",
  SMOKUM: "Smokum",
};

/** @enum {string} */
const size = {
  XSMALL: "18px",
  SMALL: "24px",
  MEDIUM: "36px",
  LARGE: "48px",
  XLARGE: "60px",
  XXLARGE: "96px",
};

const imagePreview = /** @type {HTMLImageElement} */ (
  document.querySelector("#current-photo img")
);
const canvas = /** @type {HTMLCanvasElement} */ (
  document.getElementById("canvas")
);
const generateButton = /** @type {HTMLButtonElement} */ (
  document.getElementById("generate")
);

window.align = align;
window.font = font;
window.size = size;

const options = {
  // name
  "name.label": "[name]",
  "name.align": align.CENTER,
  "name.font": font.ARIZONIA,
  "name.size": size.XLARGE,
  "name.color": "#66490a",
  "name.position": "30",
  // location
  "location.label": "[location]",
  "location.align": align.CENTER,
  "location.font": font.PERALTA,
  "location.size": size.LARGE,
  "location.color": "#66490a",
  "location.position": "80",
  // label
  "label.label": "WANTED",
  "label.align": align.CENTER,
  "label.font": font.RYE,
  "label.size": size.XXLARGE,
  "label.color": "#66490a",
  "label.position": "20",
  // label 2
  "label2.label": "",
  "label2.align": align.CENTER,
  "label2.font": font.RYE,
  "label2.size": size.LARGE,
  "label2.color": "#66490a",
  "label2.position": "70",
  // photo
  "photo.upload": "",
  "photo.align": align.CENTER,
  "photo.size": size.LARGE,
  "photo.position": "40",
  // background
  "background.color": "#ecd9a7",
  "background.texture": "/assets/textures/old.png",
  "background.opacity": "0.5",
  // border
  "border.texture": "",
  "border.color": "#66490a",
  "border.opacity": "1.0",
  // data
  "data.autoGen": "true",
};

// on load, check for code in URL params, if there is, check server for saved status
window.addEventListener("load", async () => {
  const code = new URLSearchParams(window.location.search).get("code");
  if (!code) return;

  try {
    const req = await fetch(`/api/options?key=${encodeURIComponent(code)}`);
    if (!req.ok) {
      console.warn(`Failed to fetch options: ${req.status}`);
    }
    const res = await req.json();
    forceSetOptions(res);
  } catch (error) {
    console.error(`Error fetching options: ${error}`);
  }
});

// force set options, and set the input values accordingly
function forceSetOptions(res) {
  for (const key of Object.keys(res)) {
    if (key in options) {
      let value = res[key];
      if (key == "photo.upload" && res[key]) {
        imagePreview.src = res[key];
        imagePreview.classList.add("visible");
        continue;
      }
      if (key == "location.label" && res[key] == "[location]") continue;
      if (key == "name.label" && res[key] == "[name]") continue;
      if (key == "data.autoGen") continue;
      if (key.endsWith(".font")) {
        value = (
          Object.entries(font).find(([, v]) => v == res[key])?.[0] || res[key]
        ).toLowerCase();
      }
      if (key.endsWith(".align")) {
        value = (
          Object.entries(align).find(([, v]) => v == res[key])?.[1] || res[key]
        ).toLowerCase();
      }
      if (key.endsWith(".size")) {
        value = (
          Object.entries(size).find(([, v]) => v == res[key])?.[0] || res[key]
        ).toLowerCase();
      }
      document.getElementById(key).value = value;
      console.log(`Setting option ${key} to ${value}`);
      setOption(/** @type {keyof typeof options} */ (key), value);
    }
  }
}

window.forceSetOptions = forceSetOptions;

// set option (keep ui the same) and re-render if autoGen is true
/**
 * @param {keyof typeof options} key
 * @param {string} value
 */
function setOption(key, value) {
  options[key] = value;
  if (options["data.autoGen"] == "true") {
    render();
  }
  if (key == "photo.upload") {
    if (value) {
      imagePreview.src = value;
      imagePreview.classList.add("visible");
    } else {
      imagePreview.src = value;
      imagePreview.classList.remove("visible");
    }
  }
  window.options = options;
}

// globally expose options and setOption to other modules
window.options = options;
window.setOption = setOption;

let isRerender = false;

// render
async function render() {
  if (canvas) {
    /* Configuration */
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    // ctx.clearRect(0, 0, width, height);

    /* Background */
    if (options["background.texture"] != "") {
      const bgImage = new Image();
      bgImage.src = options["background.texture"];
      await new Promise((res) => (bgImage.onload = res));
      const imgRatio = bgImage.width / bgImage.height;
      if (imgRatio > 1) {
        ctx.drawImage(bgImage, 0, 0, height * imgRatio, height);
      } else {
        ctx.drawImage(bgImage, 0, 0, width, width / imgRatio);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `${options["background.color"]}${Math.round(
        255 - Number(options["background.opacity"]) * 255
      )
        .toString(16)
        .padStart(2, "0")}`;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = options["background.color"];
      ctx.fillRect(0, 0, width, height);
    }
    {
      /* Border */
      if (options["border.texture"] != "") {
        const borderImage = new Image();
        borderImage.src = options["border.texture"];
        await new Promise((res) => (borderImage.onload = res));

        const offCanvas = document.createElement("canvas");
        offCanvas.width = width;
        offCanvas.height = height;
        const offCtx = offCanvas.getContext("2d");
        if (!offCtx) return;

        offCtx.drawImage(borderImage, 0, 0, width, height);

        const imageData = offCtx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const borderColor = options["border.color"];
        const hex = borderColor.replace("#", "");
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);

        for (let i = 0; i < data.length; i += 4) {
          const tolerance = 100;
          // If pixel is black (allow some tolerance)
          if (
            data[i] < 50 + tolerance &&
            data[i + 1] < 50 + tolerance &&
            data[i + 2] < 50 + tolerance &&
            data[i + 3] > 0
          ) {
            data[i] = r;
            data[i + 1] = g;
            data[i + 2] = b;
          }
        }
        offCtx.putImageData(imageData, 0, 0);

        ctx.globalAlpha = Number(options["border.opacity"]);
        ctx.drawImage(offCanvas, 0, 0, width, height);
        ctx.globalAlpha = 1.0;
      }
    }
    {
      /* Name Rendering */
      const fontSize =
        size[
          /** @type {keyof typeof size} */ (options["name.size"].toUpperCase())
        ] ?? options["name.size"];
      const fontFamily =
        font[
          /** @type {keyof typeof font} */ (options["name.font"].toUpperCase())
        ] ?? options["name.font"];
      let x = 0;

      ctx.font = `${fontSize} ${fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = "black";
      switch (options["name.align"]) {
        default:
        case align.START:
          x = 60;
          ctx.textAlign = "left";
          break;
        case align.CENTER:
          x = width / 2;
          ctx.textAlign = "center";
          break;
        case align.END:
          x = width - 60;
          ctx.textAlign = "right";
          break;
      }
      ctx.fillStyle = /** @type {string} */ (
        options["name.color"] ?? "#000000"
      );
      ctx.fillText(
        options["name.label"],
        x,
        (height * Number(options["name.position"] ?? "0")) / 100
      );
    }
    {
      /* Location Rendering */
      const fontSize =
        size[
          /** @type {keyof typeof size} */ (
            options["location.size"].toUpperCase()
          )
        ] ?? options["location.size"];
      const fontFamily =
        font[
          /** @type {keyof typeof font} */ (
            options["location.font"].toUpperCase()
          )
        ] ?? options["location.font"];
      let x = 0;

      ctx.font = `${fontSize} ${fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = "black";
      switch (options["location.align"]) {
        default:
        case align.START:
          x = 60;
          ctx.textAlign = "left";
          break;
        case align.CENTER:
          x = width / 2;
          ctx.textAlign = "center";
          break;
        case align.END:
          x = width - 60;
          ctx.textAlign = "right";
          break;
      }
      ctx.fillStyle = /** @type {string} */ (
        options["location.color"] ?? "#000000"
      );
      ctx.fillText(
        options["location.label"],
        x,
        (height * Number(options["location.position"] ?? "0")) / 100
      );
    }
    {
      /* Label Rendering */
      const fontSize =
        size[
          /** @type {keyof typeof size} */ (options["label.size"].toUpperCase())
        ] ?? options["label.size"];
      const fontFamily =
        font[
          /** @type {keyof typeof font} */ (options["label.font"].toUpperCase())
        ] ?? options["label.font"];
      let x = 0;

      ctx.font = `${fontSize} ${fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = "black";
      switch (options["label.align"]) {
        default:
        case align.START:
          x = 60;
          ctx.textAlign = "left";
          break;
        case align.CENTER:
          x = width / 2;
          ctx.textAlign = "center";
          break;
        case align.END:
          x = width - 60;
          ctx.textAlign = "right";
          break;
      }
      ctx.fillStyle = /** @type {string} */ (
        options["label.color"] ?? "#000000"
      );
      ctx.fillText(
        options["label.label"],
        x,
        (height * Number(options["label.position"] ?? "0")) / 100
      );
    }
    {
      /* Label 2 Rendering */
      const fontSize =
        size[
          /** @type {keyof typeof size} */ (
            options["label2.size"].toUpperCase()
          )
        ] ?? options["label2.size"];
      const fontFamily =
        font[
          /** @type {keyof typeof font} */ (
            options["label2.font"].toUpperCase()
          )
        ] ?? options["label2.font"];
      let x = 0;

      ctx.font = `${fontSize} ${fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = "black";
      switch (options["label2.align"]) {
        default:
        case align.START:
          x = 60;
          ctx.textAlign = "left";
          break;
        case align.CENTER:
          x = width / 2;
          ctx.textAlign = "center";
          break;
        case align.END:
          x = width - 60;
          ctx.textAlign = "right";
          break;
      }
      ctx.fillStyle = /** @type {string} */ (
        options["label2.color"] ?? "#000000"
      );
      ctx.fillText(
        options["label2.label"],
        x,
        (height * Number(options["label2.position"] ?? "0")) / 100
      );
    }
    {
      /* Photo Rendering */
      const photoData = options["photo.upload"];
      if (photoData) {
        const photoImage = new Image();
        photoImage.src = photoData;
        await new Promise((res) => (photoImage.onload = res));

        let imgWidth = photoImage.width;
        let imgHeight = photoImage.height;
        const ratio = imgWidth / imgHeight;

        let w = 200;
        let h = 200;

        switch (options["photo.size"]) {
          case "xsmall":
            h = 200;
            w = h * ratio;
            break;
          case "small":
            h = 250;
            w = h * ratio;
            break;
          default:
          case "medium":
            h = 300;
            w = h * ratio;
            break;
          case "large":
            h = 350;
            w = h * ratio;
            break;
          case "xlarge":
            h = 400;
            w = h * ratio;
            break;
          case "xxlarge":
            h = 450;
            w = h * ratio;
            break;
        }

        let x = 0;
        switch (options["photo.align"]) {
          default:
          case align.START:
            x = 60;
            break;
          case align.CENTER:
            x = width / 2 - w / 2;
            break;
          case align.END:
            x = width - w - 60;
            break;
        }

        const y = (height * Number(options["photo.position"] ?? "0")) / 100;

        ctx.drawImage(photoImage, x, y, w, h);
      }
    }
  }

  if (!isRerender) {
    isRerender = true;
    setTimeout(() => {
      render();
    }, 100);
    return;
  } else {
    isRerender = false;
  }
}

// first render
render();

// check for ui updates
for (const id of Object.keys(options)) {
  const element = /** @type {HTMLInputElement} */ (document.getElementById(id));
  if (!element) {
    console.warn(`Element with id ${id} not found`);
    continue;
  }
  element.addEventListener("input", (evt) => {
    const target = /** @type {HTMLInputElement} */ (evt.target);
    if (target.type == "checkbox") {
      target.value = target.checked ? "true" : "false";
    }
    if (target.type == "file") {
      const file = target.files ? target.files[0] : null;
      if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
          setOption(
            /** @type {keyof typeof options} */ (id),
            /** @type {string} */ (e.target.result)
          );
        };
        target.value = reader.readAsDataURL(file);
      } else {
        setOption(/** @type {keyof typeof options} */ (id), "");
        target.value = "";
      }
      console.log("file input handled");
    }
    setOption(
      /** @type {keyof typeof options} */ (id),
      /** @type {HTMLInputElement} */ (evt.target).value
    );
  });
}

// update photo presets
document.querySelectorAll("[data-photo-preset]").forEach((btn) => {
  btn.addEventListener("click", (evt) => {
    const target = /** @type {HTMLElement} */ (evt.currentTarget);
    const url = target.querySelector("img")?.src;
    if (url) {
      setOption(/** @type {keyof typeof options} */ ("photo.upload"), url);
    }
  });
});

// clear photo
document.querySelectorAll("[data-clear]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setOption(/** @type {keyof typeof options} */ ("photo.upload"), "");
  });
});

generateButton.addEventListener("click", render);

window.addEventListener("keydown", (evt) => {
  if ((evt.ctrlKey || evt.metaKey) && evt.key == "Enter") {
    render();
  }
});
