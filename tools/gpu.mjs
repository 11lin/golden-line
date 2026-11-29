// Shared headless-browser launch that insists on the discrete GPU.
// No software-rasteriser flags: if we cannot get the NVIDIA adapter we fail loudly.
import { chromium } from 'playwright';

export const GPU_ARGS = [
  '--use-angle=d3d11',
  '--use-gl=angle',
  '--enable-gpu',
  '--enable-gpu-rasterization',
  '--ignore-gpu-blocklist',
  '--force_high_performance_gpu',
  '--enable-unsafe-webgpu',
  '--autoplay-policy=no-user-gesture-required',
];

export async function launchGPU({ headless = true, extraArgs = [] } = {}) {
  // channel 'chromium' = the full build with new headless mode (the old headless shell has no WebGPU).
  // Playwright adds --enable-unsafe-swiftshader by default; strip it so a software fallback can never
  // happen silently. assertGPU() still checks the adapter itself, since flags prove nothing.
  return chromium.launch({
    headless,
    channel: 'chromium',
    args: [...GPU_ARGS, ...extraArgs],
    ignoreDefaultArgs: ['--enable-unsafe-swiftshader'],
  });
}

const SOFTWARE = /swiftshader|llvmpipe|software|basic render|warp/i;

/** Query both WebGPU and WebGL adapters from inside the page and throw on a CPU fallback. */
export async function assertGPU(page, { log = true } = {}) {
  const info = await page.evaluate(async () => {
    const out = {};
    try {
      const a = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
      const i = a?.info;
      out.webgpu = a ? { vendor: i?.vendor, architecture: i?.architecture, device: i?.device, description: i?.description, fallback: !!(i?.isFallbackAdapter ?? a.isFallbackAdapter) } : null;
    } catch (e) { out.webgpuError = String(e); }
    const gl = document.createElement('canvas').getContext('webgl2');
    const dbg = gl?.getExtension('WEBGL_debug_renderer_info');
    out.webgl = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown';
    return out;
  });
  const w = info.webgpu;
  const desc = w ? `${w.vendor} ${w.architecture} ${w.device} ${w.description}` : 'none';
  if (log) console.log(`[gpu] webgpu: ${desc.trim()}${w?.fallback ? ' (FALLBACK)' : ''} | webgl: ${info.webgl}`);
  if (!w) throw new Error(`No WebGPU adapter (${info.webgpuError || 'requestAdapter returned null'})`);
  if (w.fallback || SOFTWARE.test(desc) || SOFTWARE.test(info.webgl)) throw new Error(`CPU rasteriser: ${desc} | ${info.webgl}`);
  if (!/nvidia/i.test(`${desc} ${info.webgl}`)) throw new Error(`Not on the discrete NVIDIA GPU: ${desc} | ${info.webgl}`);
  return info;
}
