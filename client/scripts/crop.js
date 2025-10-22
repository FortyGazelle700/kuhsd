(async () => {
  await new Promise((res) => setTimeout(res, 100));

  const cropButton = document.querySelector("#crop");

  console.log("load");
  console.log(cropButton.textContent ?? "null");
  cropButton.addEventListener("click", () => {
    console.log("click");
    var video = document.getElementById("webcam");
    var canvas = document.getElementById("test-canvas");
    var cropped = document.getElementById("cropped");
    var context = canvas.getContext("2d");
    var croppedContext = cropped.getContext("2d");

    var tracker = new tracking.ObjectTracker("face");
    tracker.setInitialScale(4);
    tracker.setStepSize(2);
    tracker.setEdgesDensity(0.1);

    tracking.track("#webcam", tracker, { camera: true });

    console.log("webcam");

    tracker.on("track", (event) => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      event.data.forEach(function (rect) {
        context.strokeStyle = "#a64ceb";
        context.strokeRect(rect.x, rect.y, rect.width, rect.height);
        context.font = "11px Helvetica";
        context.fillStyle = "#fff";
        context.fillText(
          "x: " + rect.x + "px",
          rect.x + rect.width + 5,
          rect.y + 11
        );
        context.fillText(
          "y: " + rect.y + "px",
          rect.x + rect.width + 5,
          rect.y + 22
        );
      });
    });

    tracker.once("track", function (event) {
      console.log("track");
      event.data.forEach(function (rect) {
        console.log("data");
        croppedContext.clearRect(0, 0, cropped.width, cropped.height);
        const feather = 100;
        croppedContext.drawImage(
          video,
          (rect.x - feather) * 2,
          (rect.y - feather) * 2,
          rect.width * 2 + +feather,
          rect.height * 2 + +feather,
          0,
          0,
          cropped.width,
          cropped.height
        );

        const dataUrl = cropped.toDataURL();

        console.log("dataUrl");
        console.log(dataUrl);

        window.setOption("photo.upload", dataUrl);
      });
    });
  });
})();
