from PIL import Image, ImageDraw

S = 4
size = 256 * S
img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
d.rounded_rectangle([0, 0, size - 1, size - 1], radius=58 * S, fill=(16, 163, 127, 255))
# chat bubble
d.rounded_rectangle([48 * S, 52 * S, 208 * S, 166 * S], radius=32 * S, fill=(255, 255, 255, 255))
d.polygon([(72 * S, 160 * S), (72 * S, 204 * S), (116 * S, 166 * S)], fill=(255, 255, 255, 255))
for x in (92, 128, 164):
    d.ellipse([(x - 10) * S, (109 - 10) * S, (x + 10) * S, (109 + 10) * S], fill=(16, 163, 127, 255))
# streaming cursor under the bubble
d.rounded_rectangle([176 * S, 188 * S, 214 * S, 198 * S], radius=5 * S, fill=(255, 255, 255, 230))
img = img.resize((256, 256), Image.LANCZOS)
img.save("icon.png")
print("icon.png", img.size)
