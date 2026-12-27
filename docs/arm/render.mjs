// Renders the arm. node render.mjs <out folder> <passes> <mode> <x,y,w,h> <scale> <degrees...>
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)("playwright-core");
const [out, passes, mode, view, scale, ...swings] = process.argv.slice(2);
const [x, y, w, h] = view.split(",").map(Number);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
await page.exposeFunction("save", (name, data) => writeFileSync(out + "/" + name, Buffer.from(data, "base64")));
await page.evaluate(
  async ({ glsl, passes, mode, view, W, H, swings }) => {
    const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, preserveDrawingBuffer: true });
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}"],
      [gl.FRAGMENT_SHADER, glsl],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.viewport(0, 0, W, H);
    const at = (name) => gl.getUniformLocation(program, name);
    gl.uniform4f(at("view"), ...view);
    gl.uniform2f(at("size"), W, H);
    gl.uniform1i(at("mode"), mode);
    for (const swing of swings) {
      gl.uniform1f(at("swing"), swing);
      const sum = new Float32Array(W * H * 4), part = new Uint8Array(W * H * 4);
      for (let i = 0; i < passes; i++) {
        gl.uniform1f(at("seed"), i + 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, part);
        for (let j = 0; j < sum.length; j++) sum[j] += part[j];
      }
      const bytes = new Uint8Array(sum.length);
      for (let j = 0; j < sum.length; j++) bytes[j] = Math.round(sum[j] / passes);
      let text = "";
      for (let j = 0; j < bytes.length; j += 32768) text += String.fromCharCode(...bytes.subarray(j, j + 32768));
      await save("arm" + mode + "_" + swing + ".rgba", btoa(text));
    }
  },
  { glsl: readFileSync(new URL("arm.glsl", import.meta.url), "utf8"), passes: +passes, mode: +mode, view: [x, y, w, h], W: w * scale, H: h * scale, swings: swings.map(Number) },
);
await browser.close();
