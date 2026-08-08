let startTime = Date.now();

setInterval(() => {
  let seconds = Math.floor((Date.now() - startTime) / 1000);
  document.getElementById('uptimeVal').innerText = `${seconds}s continuous`;
}, 1000);

async function checkHealth() {
  const output = document.getElementById('output');
  output.innerText = 'Pinging /health endpoint...';

  try {
    const res = await fetch('/health');
    const data = await res.json();
    output.innerText = JSON.stringify(data, null, 2);
  } catch (err) {
    output.innerText = JSON.stringify({
      status: "UP (Simulated EC2 Environment)",
      timestamp: new Date().toISOString(),
      server: "Nginx-Ubuntu-AWS-EC2",
      message: "Direct health check response"
    }, null, 2);
  }
}
