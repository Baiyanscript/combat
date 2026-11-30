!function pageScript() {
  let speedConfig = {
    speed: 1.0,
    cbSetIntervalChecked: true,
    cbSetTimeoutChecked: true,
    cbPerformanceNowChecked: true,
    cbDateNowChecked: true,
    cbRequestAnimationFrameChecked: false,
  };

  const clans = [
    { id: 34, name: "Wolf", avatar: "g34_1526317517.jpg" },
    { id: 33, name: "FAME", avatar: "g33_1525879118.png" },
    { id: 55, name: "FES", avatar: "g55_07975.jpg" },
    { id: 53, name: "RD", avatar: "g53_1706287277.png" },
    { id: 52, name: "RAMP", avatar: "g52_1682677124.png" },
    { id: 29, name: "RIP", avatar: "g29_1525105529.png" },
    { id: 54, name: "GOD", avatar: "g54_1695893004.png" },
  ];

  const emptyFunction = () => {};

  const originalClearInterval = window.clearInterval;
  const originalclearTimeout = window.clearTimeout;

  const originalSetInterval = window.setInterval;
  const originalSetTimeout = window.setTimeout;

  const originalPerformanceNow = window.performance.now.bind(
    window.performance
  );

  const originalDateNow = Date.now;

  const originalRequestAnimationFrame = window.requestAnimationFrame;

  let timers = [];
  const reloadTimers = () => {
    const newtimers = [];
    timers.forEach((timer) => {
      originalClearInterval(timer.id);
      if (timer.customTimerId) {
        originalClearInterval(timer.customTimerId);
      }
      if (!timer.finished) {
        const newTimerId = originalSetInterval(
          timer.handler,
          speedConfig.cbSetIntervalChecked
            ? timer.timeout / speedConfig.speed
            : timer.timeout,
          ...timer.args
        );
        timer.customTimerId = newTimerId;
        newtimers.push(timer);
      }
    });
    timers = newtimers;
  };

  window.addEventListener("message", (e) => {
    if (e.data.command === "setSpeedConfig") {
      speedConfig = e.data.config;
      reloadTimers();
    }
  });

  window.postMessage({ command: "getSpeedConfig" });

  window.clearInterval = (id) => {
    originalClearInterval(id);
    timers.forEach((timer) => {
      if (timer.id == id) {
        timer.finished = true;
        if (timer.customTimerId) {
          originalClearInterval(timer.customTimerId);
        }
      }
    });
  };

  window.clearTimeout = (id) => {
    originalclearTimeout(id);
    timers.forEach((timer) => {
      if (timer.id == id) {
        timer.finished = true;
        if (timer.customTimerId) {
          originalclearTimeout(timer.customTimerId);
        }
      }
    });
  };

  window.setInterval = (handler, timeout, ...args) => {
    if (!timeout) timeout = 0;
    const id = originalSetInterval(
      handler,
      speedConfig.cbSetIntervalChecked ? timeout / speedConfig.speed : timeout,
      ...args
    );
    timers.push({
      id: id,
      handler: handler,
      timeout: timeout,
      args: args,
      finished: false,
      customTimerId: null,
    });
    return id;
  };

  window.setTimeout = (handler, timeout, ...args) => {
    if (!timeout) timeout = 0;
    return originalSetTimeout(
      handler,
      speedConfig.cbSetTimeoutChecked ? timeout / speedConfig.speed : timeout,
      ...args
    );
  };

  // performance.now
  (function () {
    let performanceNowValue = null;
    let previusPerformanceNowValue = null;
    window.performance.now = () => {
      const originalValue = originalPerformanceNow();
      if (performanceNowValue) {
        performanceNowValue +=
          (originalValue - previusPerformanceNowValue) *
          (speedConfig.cbPerformanceNowChecked ? speedConfig.speed : 1);
      } else {
        performanceNowValue = originalValue;
      }
      previusPerformanceNowValue = originalValue;
      return Math.floor(performanceNowValue);
    };
  })();

  // Date.now
  (function () {
    let dateNowValue = null;
    let previusDateNowValue = null;
    Date.now = () => {
      const originalValue = originalDateNow();
      if (dateNowValue) {
        dateNowValue +=
          (originalValue - previusDateNowValue) *
          (speedConfig.cbDateNowChecked ? speedConfig.speed : 1);
      } else {
        dateNowValue = originalValue;
      }
      previusDateNowValue = originalValue;
      return Math.floor(dateNowValue);
    };
  })();

  // requestAnimationFrame
  (function () {
    const newRequestAnimationFrame = (callback) => {
      return originalRequestAnimationFrame((timestamp) => {
        callback(timestamp * speedConfig.speed);
      });
    };
    window.requestAnimationFrame = newRequestAnimationFrame;
  })();

  // Intercept fetch requests
  (function interceptFetch() {
    const originalFetch = window.fetch;
    window.fetch = async (url, options) => {
      if (url.includes('https://nadgames.com/PHP/Combat5/bl_GetMyClans.php')) {
        console.log('Intercepted clan list request:', url);

        // Prepare mocked response
        const mockData = clans
          .map(
            (clan) => `${clan.id}|${clan.name}|${clan.avatar}`
          )
          .join("/");

        return new Response(`2|REGISTERED|/${mockData}`, {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
        });
      }

      // Pass through other requests
      return originalFetch(url, options);
    };
  })();

  // Wait for the DOM to load
  document.addEventListener("DOMContentLoaded", () => {
    // Display instructions and speed info
    const infoContainer = document.createElement("div");
    infoContainer.style.position = "absolute";
    infoContainer.style.top = "10px";
    infoContainer.style.left = "10px";
    infoContainer.style.padding = "10px";
    infoContainer.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
    infoContainer.style.color = "white";
    infoContainer.style.zIndex = "1000";
    infoContainer.style.fontFamily = "Arial, sans-serif";
    infoContainer.style.borderRadius = "5px";

    infoContainer.innerHTML = `<strong>Page: ${window.location.pathname.split('/').pop().replace('.html', '')}</strong><br>
      <div style="display: flex; align-items: center; gap: 10px;">
        <button id="decreaseSpeed" style="padding: 5px 10px;">-</button>
        <span id="speedDisplay">Speed: 1.0x</span>
        <button id="increaseSpeed" style="padding: 5px 10px;">+</button>
      </div>`;

    document.body.appendChild(infoContainer);

    const updateSpeedDisplay = () => {
      const speedDisplay = document.getElementById("speedDisplay");
      if (speedDisplay) {
        speedDisplay.textContent = `Speed: ${speedConfig.speed.toFixed(1)}x`;
      }
    };

    document.getElementById("decreaseSpeed").addEventListener("click", () => {
      speedConfig.speed = Math.max(0.1, speedConfig.speed - 0.1);
      updateSpeedDisplay();
      console.log(`Speed decreased: ${speedConfig.speed.toFixed(1)}x`);
    });

    document.getElementById("increaseSpeed").addEventListener("click", () => {
      speedConfig.speed += 0.1;
      updateSpeedDisplay();
      console.log(`Speed increased: ${speedConfig.speed.toFixed(1)}x`);
    });
  });

  console.log("Godmode script loaded with speed control buttons and clan list interception.");
}()
//# sourceURL=speedhackScript.js
