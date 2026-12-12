"""Render a seamless cinemagraph of the existing hero; no replacement scenery.
Temporary tooling: numpy, Pillow, imageio-ffmpeg. Run with --output /tmp/hero.mp4.
This is animated artwork, not filmed footage of current island conditions.
"""
import argparse
import math
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import imageio_ffmpeg

parser = argparse.ArgumentParser()
parser.add_argument('--output', default='/tmp/saintmartin-hero-motion.mp4')
parser.add_argument('--width', type=int, default=1440)
parser.add_argument('--seconds', type=int, default=8)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
source = Image.open(root / 'src/client/src/assets/saint-martin-hero.png').convert('RGB')
w, h = args.width, round(args.width * source.height / source.width / 2) * 2
source = source.resize((w, h), Image.Resampling.LANCZOS)
pixels = np.asarray(source).astype(np.float32)
y, x = np.mgrid[:h, :w].astype(np.float32)
u, v = x / w, y / h
scale = w / 1672

def polygon(points, blur=7):
    mask = Image.new('L', (w, h))
    ImageDraw.Draw(mask).polygon([(int(px * w / 1672), int(py * h / 941)) for px, py in points], fill=255)
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(blur * scale))).astype(np.float32) / 255

water = polygon([(0, 320), (130, 320), (210, 334), (200, 346), (120, 362), (154, 373), (237, 374), (289, 394), (351, 410), (397, 432), (425, 454), (487, 477), (545, 505), (625, 541), (742, 587), (846, 629), (970, 675), (1100, 719), (1200, 750), (1360, 817), (1672, 941), (0, 941)])
rear = polygon([(650, 285), (1672, 283), (1672, 510), (1540, 458), (1440, 431), (1320, 415), (1200, 397), (1100, 378), (976, 355), (880, 337), (800, 314), (650, 309)])
# Keep rocks and boat shapes stable, while their surrounding water flows.
protected = Image.new('L', (w, h))
draw = ImageDraw.Draw(protected)
for box in [(279, 422, 338, 463), (351, 460, 431, 510), (385, 495, 479, 556), (420, 550, 572, 631), (535, 735, 737, 801), (1010, 738, 1672, 941)]:
    draw.ellipse(tuple(int(n * (w / 1672 if i % 2 == 0 else h / 941)) for i, n in enumerate(box)), fill=255)
protection = np.asarray(protected.filter(ImageFilter.GaussianBlur(10 * scale))).astype(np.float32) / 255
water *= 1 - protection
rear *= np.clip((v - .285) / .12, 0, 1)
sea = np.maximum(water, rear * .5)

island = polygon([(215, 299), (490, 286), (617, 308), (805, 327), (1100, 392), (1360, 441), (1672, 489), (1672, 722), (1415, 692), (1165, 635), (910, 574), (715, 517), (521, 451), (393, 401), (235, 355)], 4)
# Restrict wind motion to the green/gold canopy, away from roofs and sand.
canopy_color = np.clip((pixels[:, :, 1] - pixels[:, :, 2] * 1.25 - 8) / 28, 0, 1)
canopy = island * canopy_color
canopy = np.asarray(Image.fromarray((canopy * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(4 * scale))).astype(np.float32) / 255

# Bilinear sampling retains fine palm and wave detail at fractional displacements.
def sample(dx, dy):
    sx, sy = np.clip(x + dx, 0, w - 1.001), np.clip(y + dy, 0, h - 1.001)
    ix, iy = sx.astype(np.int32), sy.astype(np.int32)
    fx, fy = (sx - ix)[..., None], (sy - iy)[..., None]
    return ((pixels[iy, ix] * (1-fx) + pixels[iy, ix+1] * fx) * (1-fy) + (pixels[iy+1, ix] * (1-fx) + pixels[iy+1, ix+1] * fx) * fy)

output = Path(args.output)
output.parent.mkdir(parents=True, exist_ok=True)
fps = 24
encoder = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(output)], stdin=subprocess.PIPE)
try:
    for frame in range(args.seconds * fps):
        phase = 2 * math.pi * frame / (args.seconds * fps)
        depth = np.clip((v - .32) / .68, 0, 1)
        wave = 2 * math.pi * (v * 17 + u * 2) - phase * 3
        dx = sea * scale * (1.2 + depth * 2) * np.sin(wave * 1 + .5 * np.sin(phase))
        dy = sea * scale * (1 + depth * 2.8) * np.sin(wave + 1.2) + sea * .65 * np.sin(v * 190 - phase * 5)
        wind = np.sin(phase + u * 8) + .28 * np.sin(phase * 2 + u * 15)
        dx += canopy * scale * (1 + depth * 4) * wind
        dy += canopy * scale * .75 * np.sin(phase + u * 8 + .8)
        rendered = sample(dx, dy)
        shimmer = sea * (.009 * np.sin(wave) + .004 * np.sin(v * 290 - phase * 5))
        rendered *= 1 + shimmer[..., None]
        encoded = np.clip(rendered, 0, 255).astype('uint8')
        encoder.stdin.write(encoded.tobytes())
        if frame in [0, fps * 2, fps * 4]:
            Image.fromarray(encoded).resize((960, 540)).save(output.with_name(f'hero-preview-{frame}.jpg'))
        if frame % fps == 0:
            print(f'Rendered {frame // fps}/{args.seconds} seconds', flush=True)
finally:
    encoder.stdin.close()
if encoder.wait() != 0:
    raise SystemExit('Video encoding failed')
print(f'{output}: {w}x{h}, {args.seconds}s, {output.stat().st_size} bytes')
